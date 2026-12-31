import type { Subject } from '@/types/database';

export interface FirstYearSubjectSlot {
  group: 'group_a' | 'group_b';
  code: string;
  legacyCode: string;
  categoryCode: string;
  name: string;
}

export const FIRST_YEAR_SLOTS: FirstYearSubjectSlot[] = [
  // Group A
  {
    group: 'group_a',
    code: 'BT101',
    legacyCode: 'BT-1001',
    categoryCode: 'BSC-1',
    name: 'Engineering Chemistry',
  },
  {
    group: 'group_a',
    code: 'BT102',
    legacyCode: 'BT-1002',
    categoryCode: 'BSC-2',
    name: 'Mathematics-I',
  },
  {
    group: 'group_a',
    code: 'BT103',
    legacyCode: 'BT-1003',
    categoryCode: 'HSMC-1',
    name: 'English for Communication',
  },
  {
    group: 'group_a',
    code: 'BT104',
    legacyCode: 'BT-1004',
    categoryCode: 'ESC-1',
    name: 'Basic Electrical & Electronics Engineering',
  },
  {
    group: 'group_a',
    code: 'BT105',
    legacyCode: 'BT-1005',
    categoryCode: 'ESC-2',
    name: 'Engineering Graphics',
  },
  // Group B
  {
    group: 'group_b',
    code: 'BT201',
    legacyCode: 'BT-2001',
    categoryCode: 'BSC-3',
    name: 'Engineering Physics',
  },
  {
    group: 'group_b',
    code: 'BT202',
    legacyCode: 'BT-2002',
    categoryCode: 'BSC-4',
    name: 'Mathematics-II',
  },
  {
    group: 'group_b',
    code: 'BT203',
    legacyCode: 'BT-2003',
    categoryCode: 'ESC-4',
    name: 'Basic Mechanical Engineering',
  },
  {
    group: 'group_b',
    code: 'BT204',
    legacyCode: 'BT-2004',
    categoryCode: 'ESC-5',
    name: 'Basic Civil Engineering & Mechanics',
  },
  {
    group: 'group_b',
    code: 'BT205',
    legacyCode: 'BT-2005',
    categoryCode: 'ESC-6',
    name: 'Basic Computer Engineering',
  },
];

export interface ResolvedFirstYearSubject {
  slot: FirstYearSubjectSlot;
  /** Primary canonical Subject record from DB */
  subject: Subject;
  /** All matching DB subject IDs (handles both canonicalized and legacy duplicate rows) */
  allSubjectIds: string[];
}

/**
 * Resolves the 10 First Year Group A & Group B subjects from the database subject list
 * without creating duplicates and while preserving paper links across legacy rows.
 */
export function resolveFirstYearSubjects(
  subjects: Subject[],
  firstYearSemesterIds: Set<string>
): ResolvedFirstYearSubject[] {
  const firstYearRows = subjects.filter(
    (s) =>
      firstYearSemesterIds.has(s.semester_id) ||
      s.first_year_group === 'group_a' ||
      s.first_year_group === 'group_b'
  );

  const resolved: ResolvedFirstYearSubject[] = [];

  for (const slot of FIRST_YEAR_SLOTS) {
    const matches = firstYearRows.filter(
      (s) =>
        s.subject_code === slot.code || s.subject_code === slot.legacyCode
    );

    if (matches.length === 0) continue;

    // Prefer a row already tagged with first_year_group / new code
    const primary =
      matches.find((m) => m.first_year_group === slot.group) ??
      matches.find((m) => m.subject_code === slot.code) ??
      matches[0];

    resolved.push({
      slot,
      subject: {
        ...primary,
        subject_code: slot.code,
        category_code: primary.category_code || slot.categoryCode,
        name: slot.name,
        first_year_group: slot.group,
      },
      allSubjectIds: matches.map((m) => m.id),
    });
  }

  return resolved;
}
