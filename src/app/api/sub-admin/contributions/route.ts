import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedSubAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import {
  generateReferenceId,
  MAX_FILE_SIZE_BYTES,
  validateSubAdminUploadFile,
} from '@/lib/validations/contribution';

const subAdminUploadSchema = z.object({
  academicYearId: z.string().uuid('Please select an academic year'),
  branchId: z.string().uuid('Please select a branch'),
  semesterId: z.string().uuid('Please select a semester'),
  subjectId: z.string().uuid('Please select a subject'),
  examinationTypeId: z.string().uuid('Please select an examination type'),
  examYear: z.coerce
    .number()
    .int()
    .min(2005, 'Exam year must be 2005 or later')
    .max(new Date().getFullYear() + 1, 'Invalid exam year'),
  examSession: z.string().trim().max(60).optional().or(z.literal('')),
  paperTitle: z.string().trim().max(160).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export async function GET() {
  const subAdmin = await getAuthenticatedSubAdmin();
  if (!subAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('contributions')
    .select(
      'id, reference_id, paper_title, exam_year, exam_session, status, rejection_reason, file_size_bytes, created_at, branches(code, name), semesters(name), subjects(subject_code, name), examination_types(name)'
    )
    .eq('uploaded_by_user_id', subAdmin.userId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json(
      { error: 'Failed to load your submissions.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ submissions: data ?? [] });
}

export async function POST(request: NextRequest) {
  const subAdmin = await getAuthenticatedSubAdmin();
  if (!subAdmin) {
    return NextResponse.json(
      { error: 'Unauthorized. Active Sub-Admin account required.' },
      { status: 401 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please attach a PDF or image file (PDF, JPG, JPEG, PNG).' },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File size must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const parsed = subAdminUploadSchema.safeParse({
      academicYearId: String(formData.get('academicYearId') ?? ''),
      branchId: String(formData.get('branchId') ?? ''),
      semesterId: String(formData.get('semesterId') ?? ''),
      subjectId: String(formData.get('subjectId') ?? ''),
      examinationTypeId: String(formData.get('examinationTypeId') ?? ''),
      examYear: formData.get('examYear'),
      examSession: String(formData.get('examSession') ?? ''),
      paperTitle: String(formData.get('paperTitle') ?? ''),
      notes: String(formData.get('notes') ?? ''),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || 'Invalid submission metadata.',
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const validatedFile = validateSubAdminUploadFile(
      file.name,
      file.type,
      buffer
    );

    if (!validatedFile.ok) {
      return NextResponse.json(
        { error: validatedFile.error },
        { status: 400 }
      );
    }

    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    // Verify subject exists and is active
    const { data: subjectRow } = await supabase
      .from('subjects')
      .select('id, name, subject_code')
      .eq('id', parsed.data.subjectId)
      .eq('is_active', true)
      .maybeSingle();

    if (!subjectRow) {
      return NextResponse.json(
        { error: 'Selected subject is invalid or inactive.' },
        { status: 400 }
      );
    }

    const referenceId = generateReferenceId();
    // Folder MUST start with uploader's auth UID to satisfy storage RLS policy
    const objectPath = `${subAdmin.userId}/${referenceId}-${crypto.randomUUID()}.${validatedFile.extension}`;

    const { error: uploadError } = await supabase.storage
      .from('contributions-private')
      .upload(objectPath, buffer, {
        contentType: validatedFile.mime,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: 'Failed to store uploaded file securely.' },
        { status: 500 }
      );
    }

    const defaultTitle =
      parsed.data.paperTitle ||
      `${subjectRow.subject_code} ${subjectRow.name} (${parsed.data.examYear})`;

    // Force uploaded_by_user_id and status='PENDING' server-side
    const { data: created, error: insertError } = await supabase
      .from('contributions')
      .insert({
        reference_id: referenceId,
        contributor_name: subAdmin.profile.full_name,
        contributor_email: subAdmin.profile.email,
        uploaded_by_user_id: subAdmin.userId,
        academic_year_id: parsed.data.academicYearId,
        branch_id: parsed.data.branchId,
        semester_id: parsed.data.semesterId,
        subject_id: parsed.data.subjectId,
        examination_type_id: parsed.data.examinationTypeId,
        exam_year: parsed.data.examYear,
        exam_session: parsed.data.examSession || null,
        paper_title: defaultTitle,
        notes: parsed.data.notes || null,
        file_path: objectPath,
        file_type: validatedFile.mime,
        file_size_bytes: buffer.length,
        file_sha256: sha256,
        status: 'PENDING',
      })
      .select(
        'id, reference_id, paper_title, exam_year, exam_session, status, file_size_bytes, created_at'
      )
      .single();

    if (insertError || !created) {
      await supabase.storage
        .from('contributions-private')
        .remove([objectPath]);
      return NextResponse.json(
        { error: 'Failed to save submission record.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        submission: created,
        message: 'Question paper uploaded and submitted for Admin approval.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error processing your upload.' },
      { status: 500 }
    );
  }
}
