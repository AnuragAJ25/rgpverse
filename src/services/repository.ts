import { createPublicClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { sortSubjectsByCode } from '@/lib/subject-sort';
import {
  MOCK_ACADEMIC_YEARS,
  MOCK_BRANCHES,
  MOCK_EXAM_TYPES,
  MOCK_QUESTION_PAPERS,
  MOCK_SCHEMES,
  MOCK_SEMESTERS,
  MOCK_SUBJECTS,
} from '@/lib/mock/data';
import type {
  AcademicYear,
  Branch,
  ExaminationType,
  QuestionPaper,
  Scheme,
  Semester,
  Subject,
} from '@/types/database';

function logSupabaseQueryError(
  context: string,
  table: string,
  error: { code?: string; message?: string; details?: string | null }
) {
  // Safe server-side diagnostic logging: never logs API keys, tokens, cookies, or secrets
  console.error(
    `[RGPVERSE Supabase] ${context} failed on "${table}" | code=${error.code ?? 'unknown'} | message=${error.message ?? 'unknown error'}`
  );
}

export interface YearSummary extends AcademicYear {
  semesters: Semester[];
  subjectCount: number;
  paperCount: number;
}

export interface BranchSummary extends Branch {
  semesters: number[];
  subjectCount: number;
  paperCount: number;
}

export async function isDbReady(): Promise<boolean> {
  return getSupabaseEnv().isConfigured;
}

export interface SelectorBootstrapData {
  configured: boolean;
  years: AcademicYear[];
  branches: Branch[];
  semesters: Semester[];
  examTypes: ExaminationType[];
  subjects: Subject[];
  papers: QuestionPaper[];
  loadError: string | null;
  failedTables: string[];
}

export async function getSelectorBootstrapData(): Promise<SelectorBootstrapData> {
  const supabase = createPublicClient();
  if (!supabase) {
    return {
      configured: true,
      years: MOCK_ACADEMIC_YEARS,
      branches: MOCK_BRANCHES,
      semesters: MOCK_SEMESTERS,
      examTypes: MOCK_EXAM_TYPES,
      subjects: MOCK_SUBJECTS,
      papers: MOCK_QUESTION_PAPERS,
      loadError: null,
      failedTables: [],
    };
  }

  const [
    yearsRes,
    branchesRes,
    semestersRes,
    examTypesRes,
    subjectsRes,
    papersRes,
  ] = await Promise.all([
    supabase
      .from('academic_years')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('branches')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('semesters')
      .select('*')
      .eq('is_active', true)
      .order('semester_number'),
    supabase
      .from('examination_types')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('subjects')
      .select(
        '*, schemes(name, scheme_code, admission_year_label, verification_status)'
      )
      .eq('is_active', true)
      .eq('is_archived', false)
      .eq('verification_status', 'verified')
      .order('subject_code'),
    supabase
      .from('question_papers')
      .select('*')
      .eq('is_visible', true)
      .eq('is_archived', false)
      .order('exam_year', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  const queryResults = [
    { table: 'academic_years', error: yearsRes.error },
    { table: 'branches', error: branchesRes.error },
    { table: 'semesters', error: semestersRes.error },
    { table: 'examination_types', error: examTypesRes.error },
    { table: 'subjects', error: subjectsRes.error },
    { table: 'question_papers', error: papersRes.error },
  ];

  const failedTables: string[] = [];
  let firstErrorMessage: string | null = null;

  for (const { table, error } of queryResults) {
    if (error) {
      logSupabaseQueryError('getSelectorBootstrapData', table, error);
      failedTables.push(table);
      if (!firstErrorMessage) {
        firstErrorMessage = `${error.code ?? 'ERROR'}: ${error.message}`;
      }
    }
  }

  return {
    configured: true,
    years: (yearsRes.data ?? []) as AcademicYear[],
    branches: (branchesRes.data ?? []) as Branch[],
    semesters: (semestersRes.data ?? []) as Semester[],
    examTypes: (examTypesRes.data ?? []) as ExaminationType[],
    subjects: sortSubjectsByCode((subjectsRes.data ?? []) as Subject[]),
    papers: (papersRes.data ?? []) as QuestionPaper[],
    loadError: firstErrorMessage,
    failedTables,
  };
}

export async function getHomeOverviewData() {
  const supabase = createPublicClient();
  if (!supabase) {
    const paperCountBySubject = new Map<string, number>();
    for (const p of MOCK_QUESTION_PAPERS) {
      paperCountBySubject.set(
        p.subject_id,
        (paperCountBySubject.get(p.subject_id) ?? 0) + 1
      );
    }

    const yearSummaries: YearSummary[] = MOCK_ACADEMIC_YEARS.map((yr) => {
      const yrSems = MOCK_SEMESTERS.filter((s) => s.academic_year_id === yr.id);
      const semIds = new Set(yrSems.map((s) => s.id));
      const yrSubjects = MOCK_SUBJECTS.filter((sub) => semIds.has(sub.semester_id));
      const yrPaperCount = yrSubjects.reduce(
        (sum, sub) => sum + (paperCountBySubject.get(sub.id) ?? 0),
        0
      );
      return {
        ...yr,
        semesters: yrSems,
        subjectCount: yrSubjects.length,
        paperCount: yrPaperCount,
      };
    });

    const semMap = new Map(MOCK_SEMESTERS.map((s) => [s.id, s.semester_number]));
    const branchSummaries: BranchSummary[] = MOCK_BRANCHES.map((br) => {
      const brSubjects = MOCK_SUBJECTS.filter((sub) => sub.branch_id === br.id);
      const semNums = Array.from(
        new Set(
          brSubjects
            .map((sub) => semMap.get(sub.semester_id))
            .filter((n): n is number => typeof n === 'number')
        )
      ).sort((a, b) => a - b);
      const brPaperCount = brSubjects.reduce(
        (sum, sub) => sum + (paperCountBySubject.get(sub.id) ?? 0),
        0
      );
      return {
        ...br,
        semesters: semNums,
        subjectCount: brSubjects.length,
        paperCount: brPaperCount,
      };
    });

    return {
      configured: true,
      years: yearSummaries,
      branches: branchSummaries,
      recentPapers: MOCK_QUESTION_PAPERS.slice(0, 6),
      popularSubjects: MOCK_SUBJECTS.slice(0, 6),
      stats: {
        totalPapers: MOCK_QUESTION_PAPERS.length,
        totalSubjects: MOCK_SUBJECTS.length,
        totalBranches: MOCK_BRANCHES.length,
      },
    };
  }

  const [
    { data: years },
    { data: semesters },
    { data: branches },
    { data: subjects },
    { data: papers },
  ] = await Promise.all([
    supabase
      .from('academic_years')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('semesters')
      .select('*')
      .eq('is_active', true)
      .order('semester_number'),
    supabase
      .from('branches')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('subjects')
      .select('id, branch_id, semester_id, subject_code, name, slug, is_elective, verification_status')
      .eq('is_active', true)
      .eq('is_archived', false),
    supabase
      .from('question_papers')
      .select(
        '*, subjects(id, name, subject_code, slug, branch_id, semester_id, branches(code, name, slug), semesters(semester_number, name)), examination_types(code, name, slug)'
      )
      .eq('is_visible', true)
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
      .limit(12),
  ]);

  const allSubjects = subjects ?? [];
  const allSemesters = (semesters ?? []) as Semester[];
  const allPapers = (papers ?? []) as QuestionPaper[];

  const { data: allPaperRows } = await supabase
    .from('question_papers')
    .select('id, subject_id')
    .eq('is_visible', true)
    .eq('is_archived', false);

  const paperCountBySubject = new Map<string, number>();
  for (const p of allPaperRows ?? []) {
    paperCountBySubject.set(
      p.subject_id,
      (paperCountBySubject.get(p.subject_id) ?? 0) + 1
    );
  }

  const yearSummaries: YearSummary[] = (years ?? []).map((yr) => {
    const yrSems = allSemesters.filter((s) => s.academic_year_id === yr.id);
    const semIds = new Set(yrSems.map((s) => s.id));
    const yrSubjects = allSubjects.filter((sub) => semIds.has(sub.semester_id));
    const yrPaperCount = yrSubjects.reduce(
      (sum, sub) => sum + (paperCountBySubject.get(sub.id) ?? 0),
      0
    );

    return {
      ...(yr as AcademicYear),
      semesters: yrSems,
      subjectCount: yrSubjects.length,
      paperCount: yrPaperCount,
    };
  });

  const semMap = new Map(allSemesters.map((s) => [s.id, s.semester_number]));

  const branchSummaries: BranchSummary[] = (branches ?? []).map((br) => {
    const brSubjects = allSubjects.filter((sub) => sub.branch_id === br.id);
    const semNums = Array.from(
      new Set(
        brSubjects
          .map((sub) => semMap.get(sub.semester_id))
          .filter((n): n is number => typeof n === 'number')
      )
    ).sort((a, b) => a - b);
    const brPaperCount = brSubjects.reduce(
      (sum, sub) => sum + (paperCountBySubject.get(sub.id) ?? 0),
      0
    );

    return {
      ...(br as Branch),
      semesters: semNums,
      subjectCount: brSubjects.length,
      paperCount: brPaperCount,
    };
  });

  const popularIds = allSubjects
    .slice()
    .sort(
      (a, b) =>
        (paperCountBySubject.get(b.id) ?? 0) -
        (paperCountBySubject.get(a.id) ?? 0)
    )
    .slice(0, 6)
    .map((s) => s.id);

  let popularSubjects: Subject[] = [];
  if (popularIds.length > 0) {
    const { data: popData } = await supabase
      .from('subjects')
      .select('*, branches(code, name, slug), semesters(semester_number, name)')
      .in('id', popularIds);
    popularSubjects = (popData ?? []) as Subject[];
  }

  return {
    configured: true,
    years: yearSummaries,
    branches: branchSummaries,
    recentPapers: allPapers.slice(0, 6),
    popularSubjects,
    stats: {
      totalPapers: (allPaperRows ?? []).length,
      totalSubjects: allSubjects.length,
      totalBranches: (branches ?? []).length,
    },
  };
}

export async function getYearBySlug(yearSlug: string) {
  const supabase = createPublicClient();
  if (!supabase) {
    const year = MOCK_ACADEMIC_YEARS.find((y) => y.slug === yearSlug);
    if (!year) return null;
    const semesters = MOCK_SEMESTERS.filter(
      (s) => s.academic_year_id === year.id
    );
    const semIds = new Set(semesters.map((s) => s.id));
    return {
      year,
      semesters,
      branches: MOCK_BRANCHES,
      subjects: MOCK_SUBJECTS.filter((s) => semIds.has(s.semester_id)),
      schemes: MOCK_SCHEMES.filter((sch) => semIds.has(sch.semester_id)),
    };
  }

  const { data: year } = await supabase
    .from('academic_years')
    .select('*')
    .eq('slug', yearSlug)
    .eq('is_active', true)
    .single();

  if (!year) return null;

  const [{ data: semesters }, { data: branches }] = await Promise.all([
    supabase
      .from('semesters')
      .select('*')
      .eq('academic_year_id', year.id)
      .eq('is_active', true)
      .order('semester_number'),
    supabase
      .from('branches')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
  ]);

  const semIds = (semesters ?? []).map((s) => s.id);
  const { data: subjects } = semIds.length
    ? await supabase
        .from('subjects')
        .select('id, branch_id, semester_id')
        .in('semester_id', semIds)
        .eq('is_active', true)
        .eq('is_archived', false)
    : { data: [] };

  const { data: schemes } = semIds.length
    ? await supabase
        .from('schemes')
        .select('*')
        .in('semester_id', semIds)
        .eq('is_active', true)
    : { data: [] };

  return {
    year: year as AcademicYear,
    semesters: (semesters ?? []) as Semester[],
    branches: (branches ?? []) as Branch[],
    subjects: subjects ?? [],
    schemes: (schemes ?? []) as Scheme[],
  };
}

export async function getBranchBySlug(branchSlug: string) {
  const supabase = createPublicClient();
  if (!supabase) {
    const branch = MOCK_BRANCHES.find((b) => b.slug === branchSlug);
    if (!branch) return null;
    const yearMap = new Map(MOCK_ACADEMIC_YEARS.map((y) => [y.id, y]));
    return {
      branch,
      semesters: MOCK_SEMESTERS.map((s) => ({
        ...s,
        academic_years: yearMap.get(s.academic_year_id),
      })),
      schemes: MOCK_SCHEMES.filter((sch) => sch.branch_id === branch.id),
      subjects: MOCK_SUBJECTS.filter((s) => s.branch_id === branch.id),
    };
  }

  const { data: branch } = await supabase
    .from('branches')
    .select('*')
    .eq('slug', branchSlug)
    .eq('is_active', true)
    .single();

  if (!branch) return null;

  const [{ data: semesters }, { data: schemes }, { data: subjects }] =
    await Promise.all([
      supabase
        .from('semesters')
        .select('*, academic_years(*)')
        .eq('is_active', true)
        .order('semester_number'),
      supabase
        .from('schemes')
        .select('*')
        .eq('branch_id', branch.id)
        .eq('is_active', true),
      supabase
        .from('subjects')
        .select('id, semester_id, scheme_id')
        .eq('branch_id', branch.id)
        .eq('is_active', true)
        .eq('is_archived', false),
    ]);

  return {
    branch: branch as Branch,
    semesters: (semesters ?? []) as Semester[],
    schemes: (schemes ?? []) as Scheme[],
    subjects: subjects ?? [],
  };
}

export async function getBranchSemesterDetail(
  branchSlug: string,
  semesterSlug: string
) {
  const supabase = createPublicClient();
  if (!supabase) {
    const branch = MOCK_BRANCHES.find((b) => b.slug === branchSlug);
    const sem = MOCK_SEMESTERS.find((s) => s.slug === semesterSlug);
    if (!branch || !sem) return null;
    const year = MOCK_ACADEMIC_YEARS.find((y) => y.id === sem.academic_year_id);
    const subjects = MOCK_SUBJECTS.filter(
      (s) => s.branch_id === branch.id && s.semester_id === sem.id
    );
    const subjectIds = new Set(subjects.map((s) => s.id));
    return {
      branch,
      semester: { ...sem, academic_years: year },
      schemes: MOCK_SCHEMES.filter(
        (sch) => sch.branch_id === branch.id && sch.semester_id === sem.id
      ),
      subjects,
      examTypes: MOCK_EXAM_TYPES,
      papers: MOCK_QUESTION_PAPERS.filter((p) => subjectIds.has(p.subject_id)),
    };
  }

  const [{ data: branch }, { data: semester }] = await Promise.all([
    supabase
      .from('branches')
      .select('*')
      .eq('slug', branchSlug)
      .eq('is_active', true)
      .single(),
    supabase
      .from('semesters')
      .select('*, academic_years(*)')
      .eq('slug', semesterSlug)
      .eq('is_active', true)
      .single(),
  ]);

  if (!branch || !semester) return null;

  const [{ data: schemes }, { data: subjects }, { data: examTypes }] =
    await Promise.all([
      supabase
        .from('schemes')
        .select('*')
        .eq('branch_id', branch.id)
        .eq('semester_id', semester.id)
        .eq('is_active', true)
        .order('scheme_code'),
      supabase
        .from('subjects')
        .select('*')
        .eq('branch_id', branch.id)
        .eq('semester_id', semester.id)
        .eq('is_active', true)
        .eq('is_archived', false)
        .order('subject_code'),
      supabase
        .from('examination_types')
        .select('*')
        .eq('is_active', true)
        .order('display_order'),
    ]);

  const subjectIds = (subjects ?? []).map((s) => s.id);
  const { data: papers } = subjectIds.length
    ? await supabase
        .from('question_papers')
        .select('id, subject_id, examination_type_id')
        .in('subject_id', subjectIds)
        .eq('is_visible', true)
        .eq('is_archived', false)
    : { data: [] };

  return {
    branch: branch as Branch,
    semester: semester as Semester,
    schemes: (schemes ?? []) as Scheme[],
    subjects: (subjects ?? []) as Subject[],
    examTypes: (examTypes ?? []) as ExaminationType[],
    papers: papers ?? [],
  };
}

export async function getSubjectBySlug(subjectSlug: string) {
  const supabase = createPublicClient();
  if (!supabase) {
    const subject = MOCK_SUBJECTS.find((s) => s.slug === subjectSlug);
    if (!subject) return null;
    const sem = MOCK_SEMESTERS.find((s) => s.id === subject.semester_id);
    const year = sem
      ? MOCK_ACADEMIC_YEARS.find((y) => y.id === sem.academic_year_id)
      : undefined;
    return {
      subject: {
        ...subject,
        semesters: sem ? { ...sem, academic_years: year } : undefined,
      },
      examTypes: MOCK_EXAM_TYPES,
      papers: MOCK_QUESTION_PAPERS.filter((p) => p.subject_id === subject.id),
      relatedSubjects: MOCK_SUBJECTS.filter(
        (s) =>
          s.branch_id === subject.branch_id &&
          s.semester_id === subject.semester_id &&
          s.id !== subject.id
      ).map((s) => ({
        id: s.id,
        subject_code: s.subject_code,
        name: s.name,
        slug: s.slug,
      })),
    };
  }

  const { data: subject } = await supabase
    .from('subjects')
    .select(
      '*, branches(*), semesters(*, academic_years(*)), schemes(*)'
    )
    .eq('slug', subjectSlug)
    .eq('is_active', true)
    .eq('is_archived', false)
    .single();

  if (!subject) return null;

  const [{ data: examTypes }, { data: papers }, { data: relatedSubjects }] =
    await Promise.all([
      supabase
        .from('examination_types')
        .select('*')
        .eq('is_active', true)
        .order('display_order'),
      supabase
        .from('question_papers')
        .select('*, examination_types(*)')
        .eq('subject_id', subject.id)
        .eq('is_visible', true)
        .eq('is_archived', false)
        .order('exam_year', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('subjects')
        .select('id, subject_code, name, slug')
        .eq('branch_id', subject.branch_id)
        .eq('semester_id', subject.semester_id)
        .eq('is_active', true)
        .eq('is_archived', false)
        .neq('id', subject.id)
        .order('subject_code')
        .limit(8),
    ]);

  return {
    subject: subject as Subject,
    examTypes: (examTypes ?? []) as ExaminationType[],
    papers: (papers ?? []) as QuestionPaper[],
    relatedSubjects: (relatedSubjects ?? []) as Pick<
      Subject,
      'id' | 'subject_code' | 'name' | 'slug'
    >[],
  };
}
