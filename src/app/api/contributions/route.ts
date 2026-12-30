import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  contributionMetadataSchema,
  detectFileTypeFromBytes,
  generateReferenceId,
  getExtensionForMime,
  hashIp,
  MAX_FILE_SIZE_BYTES,
} from '@/lib/validations/contribution';

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    // Turnstile not configured in environment; skip external verification
    return true;
  }
  if (!token) return false;

  try {
    const res = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret,
          response: token,
          remoteip: ip,
        }),
      }
    );
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  // Rate limit: 10 contribution submissions per 15 minutes per IP
  const rl = checkRateLimit(`contrib:${ip}`, 10, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error:
          'Too many submissions from your network. Please try again later.',
      },
      { status: 429 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: 'Repository backend is not configured yet.' },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please attach a question paper image or PDF file.' },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File size must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const rawMetadata = {
      contributorName: String(formData.get('contributorName') ?? ''),
      contributorEmail: String(formData.get('contributorEmail') ?? ''),
      academicYearId: String(formData.get('academicYearId') ?? ''),
      branchId: String(formData.get('branchId') ?? ''),
      semesterId: String(formData.get('semesterId') ?? ''),
      subjectId: String(formData.get('subjectId') ?? ''),
      examinationTypeId: String(formData.get('examinationTypeId') ?? ''),
      examYear: formData.get('examYear'),
      examSession: String(formData.get('examSession') ?? ''),
      paperTitle: String(formData.get('paperTitle') ?? ''),
      notes: String(formData.get('notes') ?? ''),
      confirmed: formData.get('confirmed') === 'true',
      turnstileToken: String(formData.get('turnstileToken') ?? ''),
    };

    const parsed = contributionMetadataSchema.safeParse(rawMetadata);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || 'Invalid submission metadata.',
        },
        { status: 400 }
      );
    }

    const captchaOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
    if (!captchaOk) {
      return NextResponse.json(
        { error: 'Bot verification failed. Please complete the CAPTCHA.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Server-side magic byte verification
    const detectedMime = detectFileTypeFromBytes(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        {
          error:
            'Unsupported or invalid file format. Allowed formats: JPG, PNG, WebP, PDF.',
        },
        { status: 400 }
      );
    }

    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    // Duplicate detection for same subject + exam + file hash
    const { data: existingDup } = await adminClient
      .from('contributions')
      .select('reference_id, status')
      .eq('file_sha256', sha256)
      .eq('subject_id', parsed.data.subjectId)
      .eq('examination_type_id', parsed.data.examinationTypeId)
      .in('status', ['PENDING', 'APPROVED'])
      .limit(1)
      .maybeSingle();

    if (existingDup) {
      return NextResponse.json(
        {
          error: `This exact file has already been submitted for this subject (Ref: ${existingDup.reference_id}).`,
        },
        { status: 409 }
      );
    }

    // Verify subject exists and is active
    const { data: subjectRow } = await adminClient
      .from('subjects')
      .select('id, name, subject_code')
      .eq('id', parsed.data.subjectId)
      .eq('is_active', true)
      .single();

    if (!subjectRow) {
      return NextResponse.json(
        { error: 'Selected subject is invalid or inactive.' },
        { status: 400 }
      );
    }

    const referenceId = generateReferenceId();
    const ext = getExtensionForMime(detectedMime);
    const objectPath = `${new Date().getFullYear()}/${referenceId}-${crypto.randomUUID()}.${ext}`;

    // Upload to private bucket ONLY
    const { error: uploadError } = await adminClient.storage
      .from('contributions-private')
      .upload(objectPath, buffer, {
        contentType: detectedMime,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: 'Failed to store uploaded file securely. Please retry.' },
        { status: 500 }
      );
    }

    const defaultTitle =
      parsed.data.paperTitle ||
      `${subjectRow.subject_code} ${subjectRow.name} (${parsed.data.examYear})`;

    const { error: insertError } = await adminClient
      .from('contributions')
      .insert({
        reference_id: referenceId,
        contributor_name: parsed.data.contributorName || null,
        contributor_email: parsed.data.contributorEmail || null,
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
        file_type: detectedMime,
        file_size_bytes: buffer.length,
        file_sha256: sha256,
        status: 'PENDING',
        ip_hash: hashIp(ip),
      });

    if (insertError) {
      // Clean up orphaned file
      await adminClient.storage
        .from('contributions-private')
        .remove([objectPath]);
      return NextResponse.json(
        { error: 'Failed to save contribution record. Please retry.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        referenceId,
        status: 'PENDING',
        message: 'Contribution submitted and queued for administrator review.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error processing your submission.' },
      { status: 500 }
    );
  }
}
