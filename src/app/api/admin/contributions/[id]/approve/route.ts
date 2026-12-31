import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getExtensionForMime } from '@/lib/validations/contribution';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized: Active Admin session required.' },
      { status: 401 }
    );
  }

  const { id } = await params;
  const adminClient = await createClient();
  if (!adminClient) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }
  const storageClient = createAdminClient() ?? adminClient;

  const body = await request.json().catch(() => ({}));
  const allowDownload = Boolean(body.allowDownload);
  const moderationNotes =
    typeof body.moderationNotes === 'string' ? body.moderationNotes.trim() : null;

  // Fetch contribution
  const { data: contrib, error: fetchError } = await adminClient
    .from('contributions')
    .select('*, subjects(id, slug, subject_code, name)')
    .eq('id', id)
    .single();

  if (fetchError || !contrib) {
    return NextResponse.json(
      { error: 'Contribution not found.' },
      { status: 404 }
    );
  }

  // Idempotency guard: prevent duplicate publication
  if (contrib.status === 'APPROVED') {
    return NextResponse.json(
      {
        error: 'This contribution has already been approved and published.',
        publishedPaperId: contrib.published_paper_id,
      },
      { status: 409 }
    );
  }

  if (contrib.status !== 'PENDING') {
    return NextResponse.json(
      { error: `Cannot approve contribution with status ${contrib.status}.` },
      { status: 400 }
    );
  }

  if (!contrib.subject_id || !contrib.examination_type_id) {
    return NextResponse.json(
      { error: 'Subject and examination type must be assigned before approval.' },
      { status: 400 }
    );
  }

  // Download from private bucket
  const { data: fileBlob, error: downloadError } = await storageClient.storage
    .from('contributions-private')
    .download(contrib.file_path);

  if (downloadError || !fileBlob) {
    console.error(
      `[RGPVERSE Approve] private download failed for ${id}: ${downloadError?.message ?? 'empty blob'}`
    );
    return NextResponse.json(
      { error: 'Failed to retrieve file from private storage.' },
      { status: 500 }
    );
  }

  const rawExt = contrib.file_path.split('.').pop()?.toLowerCase() || '';
  const ext = ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(rawExt)
    ? rawExt
    : getExtensionForMime(contrib.file_type);
  const publicPath = `${contrib.exam_year}/${contrib.subject_id}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await fileBlob.arrayBuffer());

  // Upload to public bucket
  const { error: uploadError } = await storageClient.storage
    .from('question-papers-public')
    .upload(publicPath, buffer, {
      contentType: contrib.file_type,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    console.error(
      `[RGPVERSE Approve] public upload failed for ${id}: ${uploadError.message}`
    );
    return NextResponse.json(
      { error: 'Failed to publish file to public storage.' },
      { status: 500 }
    );
  }

  const subjectInfo = contrib.subjects as {
    slug?: string;
    subject_code?: string;
    name?: string;
  } | null;

  const title =
    contrib.paper_title ||
    `${subjectInfo?.subject_code ?? 'RGPV'} ${subjectInfo?.name ?? 'Question Paper'} (${contrib.exam_year})`;

  // Create question paper record
  const { data: paper, error: paperError } = await adminClient
    .from('question_papers')
    .insert({
      subject_id: contrib.subject_id,
      examination_type_id: contrib.examination_type_id,
      title,
      exam_year: contrib.exam_year,
      exam_session: contrib.exam_session,
      file_path: publicPath,
      file_type: contrib.file_type,
      file_size_bytes: contrib.file_size_bytes,
      allow_download: allowDownload,
      is_visible: true,
      is_archived: false,
      uploaded_by_admin_id: admin.userId,
      source_contribution_id: contrib.id,
    })
    .select()
    .single();

  if (paperError || !paper) {
    await adminClient.storage
      .from('question-papers-public')
      .remove([publicPath]);
    return NextResponse.json(
      { error: 'Failed to create public question paper record.' },
      { status: 500 }
    );
  }

  // Atomic conditional update on contribution (prevents race-condition double approval)
  const { data: updatedRows, error: updateError } = await adminClient
    .from('contributions')
    .update({
      status: 'APPROVED',
      moderation_notes: moderationNotes ?? contrib.moderation_notes,
      reviewed_by_admin_id: admin.userId,
      reviewed_at: new Date().toISOString(),
      published_paper_id: paper.id,
    })
    .eq('id', contrib.id)
    .eq('status', 'PENDING')
    .select('id');

  if (updateError || !updatedRows || updatedRows.length === 0) {
    // Rollback created paper & public file
    await adminClient.from('question_papers').delete().eq('id', paper.id);
    await adminClient.storage
      .from('question-papers-public')
      .remove([publicPath]);
    return NextResponse.json(
      { error: 'Contribution was already processed by another moderator.' },
      { status: 409 }
    );
  }

  // Log admin audit event
  await adminClient.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'APPROVE_CONTRIBUTION',
    entity_type: 'contribution',
    entity_id: contrib.id,
    details: {
      reference_id: contrib.reference_id,
      published_paper_id: paper.id,
      allow_download: allowDownload,
    },
  });

  // Revalidate public pages
  revalidatePath('/');
  revalidatePath('/years');
  revalidatePath('/branches');
  if (subjectInfo?.slug) {
    revalidatePath(`/subjects/${subjectInfo.slug}`);
    revalidatePath(`/subjects/${subjectInfo.slug}/mid-sem-1`);
    revalidatePath(`/subjects/${subjectInfo.slug}/mid-sem-2`);
  }

  return NextResponse.json({
    success: true,
    publishedPaperId: paper.id,
  });
}
