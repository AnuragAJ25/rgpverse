'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/admin';
import { slugify } from '@/lib/utils';
import {
  detectFileTypeFromBytes,
  getExtensionForMime,
  MAX_FILE_SIZE_BYTES,
} from '@/lib/validations/contribution';

async function getDb() {
  const admin = await requireAdmin();
  const adminClient = createAdminClient();
  if (!adminClient) {
    throw new Error('Supabase service role client is not configured.');
  }
  return { admin, db: adminClient };
}

export async function togglePaperVisibilityAction(
  paperId: string,
  isVisible: boolean
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('question_papers')
    .update({ is_visible: isVisible })
    .eq('id', paperId);

  if (error) throw new Error('Failed to update visibility');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'TOGGLE_PAPER_VISIBILITY',
    entity_type: 'question_paper',
    entity_id: paperId,
    details: { is_visible: isVisible },
  });

  revalidatePath('/');
  revalidatePath('/admin/question-papers');
}

export async function togglePaperDownloadAction(
  paperId: string,
  allowDownload: boolean
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('question_papers')
    .update({ allow_download: allowDownload })
    .eq('id', paperId);

  if (error) throw new Error('Failed to update download setting');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'TOGGLE_PAPER_DOWNLOAD',
    entity_type: 'question_paper',
    entity_id: paperId,
    details: { allow_download: allowDownload },
  });

  revalidatePath('/');
  revalidatePath('/admin/question-papers');
}

export async function deletePaperAction(paperId: string) {
  const { admin, db } = await getDb();
  const { data: paper } = await db
    .from('question_papers')
    .select('id, file_path, title')
    .eq('id', paperId)
    .single();

  if (!paper) throw new Error('Paper not found');

  await db.storage.from('question-papers-public').remove([paper.file_path]);
  const { error } = await db.from('question_papers').delete().eq('id', paperId);
  if (error) throw new Error('Failed to delete paper');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'DELETE_QUESTION_PAPER',
    entity_type: 'question_paper',
    entity_id: paperId,
    details: { title: paper.title },
  });

  revalidatePath('/');
  revalidatePath('/admin/question-papers');
}

export async function directUploadPaperAction(formData: FormData) {
  const { admin, db } = await getDb();

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Please attach a valid file under 10 MB.');
  }

  const subjectId = String(formData.get('subjectId') || '');
  const examinationTypeId = String(formData.get('examinationTypeId') || '');
  const title = String(formData.get('title') || '').trim();
  const examYear = Number(formData.get('examYear'));
  const examSession = String(formData.get('examSession') || '').trim() || null;
  const allowDownload = formData.get('allowDownload') === 'true';

  if (!subjectId || !examinationTypeId || !title || !examYear) {
    throw new Error('All required fields must be filled.');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedMime = detectFileTypeFromBytes(buffer);
  if (!detectedMime) {
    throw new Error('Invalid file format. Allowed: JPG, PNG, WebP, PDF.');
  }

  const ext = getExtensionForMime(detectedMime);
  const publicPath = `${examYear}/${subjectId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await db.storage
    .from('question-papers-public')
    .upload(publicPath, buffer, {
      contentType: detectedMime,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) throw new Error('Failed to upload file to public storage.');

  const { data: paper, error: insertError } = await db
    .from('question_papers')
    .insert({
      subject_id: subjectId,
      examination_type_id: examinationTypeId,
      title,
      exam_year: examYear,
      exam_session: examSession,
      file_path: publicPath,
      file_type: detectedMime,
      file_size_bytes: buffer.length,
      allow_download: allowDownload,
      is_visible: true,
      is_archived: false,
      uploaded_by_admin_id: admin.userId,
    })
    .select()
    .single();

  if (insertError || !paper) {
    await db.storage.from('question-papers-public').remove([publicPath]);
    throw new Error('Failed to save question paper record.');
  }

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'DIRECT_UPLOAD_PAPER',
    entity_type: 'question_paper',
    entity_id: paper.id,
    details: { title, examYear },
  });

  revalidatePath('/');
  revalidatePath('/admin/question-papers');
}

export async function createSubjectAction(formData: FormData) {
  const { admin, db } = await getDb();

  const branchId = String(formData.get('branchId') || '');
  const semesterId = String(formData.get('semesterId') || '');
  const schemeId = String(formData.get('schemeId') || '');
  const subjectCode = String(formData.get('subjectCode') || '').trim();
  const name = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim() || null;

  if (!branchId || !semesterId || !schemeId || !subjectCode || !name) {
    throw new Error('Missing required subject fields.');
  }

  const slug = slugify(`${subjectCode}-${name}-${crypto.randomBytes(2).toString('hex')}`);

  const { data, error } = await db
    .from('subjects')
    .insert({
      branch_id: branchId,
      semester_id: semesterId,
      scheme_id: schemeId,
      subject_code: subjectCode,
      name,
      slug,
      description,
      verification_status: 'verified',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'CREATE_SUBJECT',
    entity_type: 'subject',
    entity_id: data.id,
    details: { subjectCode, name },
  });

  revalidatePath('/admin/subjects');
  revalidatePath('/branches');
}

export async function toggleSubjectArchiveAction(
  subjectId: string,
  isArchived: boolean
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('subjects')
    .update({ is_archived: isArchived })
    .eq('id', subjectId);

  if (error) throw new Error('Failed to update subject');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: isArchived ? 'ARCHIVE_SUBJECT' : 'RESTORE_SUBJECT',
    entity_type: 'subject',
    entity_id: subjectId,
  });

  revalidatePath('/admin/subjects');
  revalidatePath('/branches');
}

export async function createBranchAction(formData: FormData) {
  const { admin, db } = await getDb();
  const code = String(formData.get('code') || '').trim().toUpperCase();
  const name = String(formData.get('name') || '').trim();
  const description = String(formData.get('description') || '').trim() || null;

  if (!code || !name) throw new Error('Code and name are required.');

  const { data, error } = await db
    .from('branches')
    .insert({
      code,
      name,
      slug: slugify(name),
      description,
      display_order: 99,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'CREATE_BRANCH',
    entity_type: 'branch',
    entity_id: data.id,
    details: { code, name },
  });

  revalidatePath('/admin/branches');
  revalidatePath('/branches');
}

export async function toggleBranchActiveAction(
  branchId: string,
  isActive: boolean
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('branches')
    .update({ is_active: isActive })
    .eq('id', branchId);
  if (error) throw new Error('Failed to update branch');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'TOGGLE_BRANCH_ACTIVE',
    entity_type: 'branch',
    entity_id: branchId,
    details: { is_active: isActive },
  });

  revalidatePath('/admin/branches');
  revalidatePath('/branches');
}

export async function updateSemesterStatusAction(
  semesterId: string,
  verificationStatus: 'verified' | 'pending_verification'
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('semesters')
    .update({ verification_status: verificationStatus })
    .eq('id', semesterId);
  if (error) throw new Error('Failed to update semester');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'UPDATE_SEMESTER_STATUS',
    entity_type: 'semester',
    entity_id: semesterId,
    details: { verification_status: verificationStatus },
  });

  revalidatePath('/admin/semesters');
  revalidatePath('/years');
}

export async function updateSchemeStatusAction(
  schemeId: string,
  verificationStatus: 'verified' | 'pending_verification'
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('schemes')
    .update({ verification_status: verificationStatus })
    .eq('id', schemeId);
  if (error) throw new Error('Failed to update scheme');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'UPDATE_SCHEME_STATUS',
    entity_type: 'scheme',
    entity_id: schemeId,
    details: { verification_status: verificationStatus },
  });

  revalidatePath('/admin/schemes');
  revalidatePath('/branches');
}

export async function updateSiteSettingAction(
  key: string,
  value: Record<string, unknown>
) {
  const { admin, db } = await getDb();
  const { error } = await db
    .from('site_settings')
    .upsert({
      key,
      value,
      updated_by: admin.userId,
      updated_at: new Date().toISOString(),
    });
  if (error) throw new Error('Failed to update site settings');

  await db.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'UPDATE_SITE_SETTING',
    entity_type: 'site_settings',
    details: { key, value },
  });

  revalidatePath('/admin/settings');
}
