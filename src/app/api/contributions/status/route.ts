import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rl = checkRateLimit(`status:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many status checks. Please wait a minute.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const ref = (searchParams.get('ref') || '').trim().toUpperCase();

  if (!ref || !/^RGPV-\d{4}-[A-Z0-9]{6,12}$/.test(ref)) {
    return NextResponse.json(
      { error: 'Please enter a valid reference ID (e.g. RGPV-2026-A1B2C3D4).' },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: 'Repository backend is not configured yet.' },
      { status: 503 }
    );
  }

  const { data, error } = await adminClient
    .from('contributions')
    .select(
      'reference_id, status, paper_title, exam_year, exam_session, rejection_reason, created_at, reviewed_at, branches(code, name), semesters(name), subjects(subject_code, name, slug), examination_types(name, slug)'
    )
    .eq('reference_id', ref)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: 'No contribution found with that reference ID.' },
      { status: 404 }
    );
  }

  // Return ONLY safe public fields (never contributor email, IP hash, or internal moderation notes)
  return NextResponse.json({
    referenceId: data.reference_id,
    status: data.status,
    paperTitle: data.paper_title,
    examYear: data.exam_year,
    examSession: data.exam_session,
    rejectionReason: data.status === 'REJECTED' ? data.rejection_reason : null,
    createdAt: data.created_at,
    reviewedAt: data.reviewed_at,
    branch: data.branches,
    semester: data.semesters,
    subject: data.subjects,
    examinationType: data.examination_types,
  });
}
