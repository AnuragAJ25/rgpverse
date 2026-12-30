import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rl = checkRateLimit(`search:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many search requests. Please wait a moment.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get('q') || '').trim();
  const mode = searchParams.get('mode') || 'full';

  if (rawQuery.length < 1) {
    return NextResponse.json({ suggestions: [], subjects: [], papers: [] });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ suggestions: [], subjects: [], papers: [] });
  }

  // Sanitize ilike wildcards
  const safeQ = rawQuery.replace(/[%_]/g, '');

  const { data: subjectRows } = await supabase
    .from('subjects')
    .select(
      'id, subject_code, name, slug, is_elective, branches(code, name, slug), semesters(semester_number, name, slug)'
    )
    .eq('is_active', true)
    .eq('is_archived', false)
    .or(`name.ilike.%${safeQ}%,subject_code.ilike.%${safeQ}%`)
    .order('subject_code')
    .limit(mode === 'suggest' ? 6 : 30);

  const suggestions = (subjectRows ?? []).map((s: Record<string, unknown>) => {
    const br = s.branches as { code?: string } | null;
    const sem = s.semesters as { semester_number?: number } | null;
    return {
      id: s.id,
      subject_code: s.subject_code,
      name: s.name,
      slug: s.slug,
      branch_code: br?.code ?? '',
      semester_number: sem?.semester_number ?? 0,
    };
  });

  if (mode === 'suggest') {
    return NextResponse.json({ suggestions });
  }

  const numericYear = /^\d{4}$/.test(safeQ) ? Number(safeQ) : null;
  let paperQuery = supabase
    .from('question_papers')
    .select(
      '*, subjects(id, subject_code, name, slug, branches(code, name), semesters(semester_number, name)), examination_types(code, name, slug)'
    )
    .eq('is_visible', true)
    .eq('is_archived', false)
    .order('created_at', { ascending: false })
    .limit(24);

  if (numericYear) {
    paperQuery = paperQuery.or(
      `title.ilike.%${safeQ}%,exam_session.ilike.%${safeQ}%,exam_year.eq.${numericYear}`
    );
  } else {
    paperQuery = paperQuery.or(
      `title.ilike.%${safeQ}%,exam_session.ilike.%${safeQ}%`
    );
  }

  const { data: papers } = await paperQuery;

  return NextResponse.json({
    suggestions,
    subjects: subjectRows ?? [],
    papers: papers ?? [],
  });
}
