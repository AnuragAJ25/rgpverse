import type {
  AcademicYear,
  Branch,
  ExaminationType,
  QuestionPaper,
  Scheme,
  Semester,
  Subject,
} from '@/types/database';

/**
 * Structured mock data layer for RGPVERSE frontend development.
 * Grounded in RGPVERSE_Final_Corrected_Mapping.docx.
 * Kept strictly separated from UI components so Supabase can replace it seamlessly later.
 */

export const MOCK_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'year-1',
    year_number: 1,
    name: 'First Year',
    slug: '1st-year',
    description: 'First Year Engineering (Semesters 1 & 2)',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'year-2',
    year_number: 2,
    name: 'Second Year',
    slug: '2nd-year',
    description: 'Second Year Engineering (Semesters 3 & 4)',
    display_order: 2,
    is_active: true,
  },
  {
    id: 'year-3',
    year_number: 3,
    name: 'Third Year',
    slug: '3rd-year',
    description: 'Third Year Engineering (Semesters 5 & 6)',
    display_order: 3,
    is_active: true,
  },
  {
    id: 'year-4',
    year_number: 4,
    name: 'Fourth Year',
    slug: '4th-year',
    description: 'Fourth Year Engineering (Semesters 7 & 8)',
    display_order: 4,
    is_active: true,
  },
];

export const MOCK_SEMESTERS: Semester[] = [
  {
    id: 'sem-1',
    academic_year_id: 'year-1',
    semester_number: 1,
    name: 'Semester 1',
    slug: 'semester-1',
    verification_status: 'verified',
    notes: 'Common scheme Sets A & B for mapped branches.',
    is_active: true,
  },
  {
    id: 'sem-2',
    academic_year_id: 'year-1',
    semester_number: 2,
    name: 'Semester 2',
    slug: 'semester-2',
    verification_status: 'verified',
    notes: 'Common scheme Sets A & B for mapped branches.',
    is_active: true,
  },
  {
    id: 'sem-3',
    academic_year_id: 'year-2',
    semester_number: 3,
    name: 'Semester 3',
    slug: 'semester-3',
    verification_status: 'verified',
    notes: 'Verified across all 10 branches.',
    is_active: true,
  },
  {
    id: 'sem-4',
    academic_year_id: 'year-2',
    semester_number: 4,
    name: 'Semester 4',
    slug: 'semester-4',
    verification_status: 'verified',
    notes: 'ECACT & Mechanical schemes pending official RGPV screenshot.',
    is_active: true,
  },
  {
    id: 'sem-5',
    academic_year_id: 'year-3',
    semester_number: 5,
    name: 'Semester 5',
    slug: 'semester-5',
    verification_status: 'verified',
    notes: 'Verified across all 10 branches including electives.',
    is_active: true,
  },
  {
    id: 'sem-6',
    academic_year_id: 'year-3',
    semester_number: 6,
    name: 'Semester 6',
    slug: 'semester-6',
    verification_status: 'pending_verification',
    notes: 'RGPV scheme screenshots for Semester 6 have not been supplied yet.',
    is_active: true,
  },
  {
    id: 'sem-7',
    academic_year_id: 'year-4',
    semester_number: 7,
    name: 'Semester 7',
    slug: 'semester-7',
    verification_status: 'pending_verification',
    notes: 'RGPV scheme screenshots for Semester 7 have not been supplied yet.',
    is_active: true,
  },
  {
    id: 'sem-8',
    academic_year_id: 'year-4',
    semester_number: 8,
    name: 'Semester 8',
    slug: 'semester-8',
    verification_status: 'pending_verification',
    notes: 'RGPV scheme screenshots for Semester 8 have not been supplied yet.',
    is_active: true,
  },
];

export const MOCK_BRANCHES: Branch[] = [
  {
    id: 'br-cse',
    code: 'CSE',
    name: 'Computer Science Engineering',
    slug: 'cse',
    description: 'B.Tech Computer Science & Engineering',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'br-aids',
    code: 'AIDS',
    name: 'Artificial Intelligence & Data Science',
    slug: 'aids',
    description: 'B.Tech Artificial Intelligence & Data Science',
    display_order: 2,
    is_active: true,
  },
  {
    id: 'br-aiml',
    code: 'AIML',
    name: 'Artificial Intelligence & Machine Learning',
    slug: 'aiml',
    description: 'B.Tech Artificial Intelligence & Machine Learning',
    display_order: 3,
    is_active: true,
  },
  {
    id: 'br-ds',
    code: 'DS',
    name: 'Data Science',
    slug: 'data-science',
    description: 'B.Tech Data Science',
    display_order: 4,
    is_active: true,
  },
  {
    id: 'br-cy',
    code: 'CY',
    name: 'Cyber Security',
    slug: 'cyber-security',
    description: 'B.Tech Cyber Security',
    display_order: 5,
    is_active: true,
  },
  {
    id: 'br-ece',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    slug: 'ece',
    description: 'B.Tech Electronics & Communication Engineering',
    display_order: 6,
    is_active: true,
  },
  {
    id: 'br-ee',
    code: 'EE',
    name: 'Electrical Engineering',
    slug: 'electrical-engineering',
    description: 'B.Tech Electrical Engineering',
    display_order: 7,
    is_active: true,
  },
  {
    id: 'br-me',
    code: 'ME',
    name: 'Mechanical Engineering',
    slug: 'mechanical-engineering',
    description: 'B.Tech Mechanical Engineering',
    display_order: 8,
    is_active: true,
  },
  {
    id: 'br-ce',
    code: 'CE',
    name: 'Civil Engineering',
    slug: 'civil-engineering',
    description: 'B.Tech Civil Engineering',
    display_order: 9,
    is_active: true,
  },
  {
    id: 'br-ecact',
    code: 'ECACT',
    name: 'Advanced Communication Technology',
    slug: 'ecact',
    description: 'B.Tech EC – Advanced Communication Technology',
    display_order: 10,
    is_active: true,
  },
];

export const MOCK_EXAM_TYPES: ExaminationType[] = [
  {
    id: 'exam-ms1',
    code: 'mid_sem_1',
    name: 'Mid Sem 1',
    slug: 'mid-sem-1',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'exam-ms2',
    code: 'mid_sem_2',
    name: 'Mid Sem 2',
    slug: 'mid-sem-2',
    display_order: 2,
    is_active: true,
  },
];

function makeScheme(
  id: string,
  branchId: string,
  semesterId: string,
  name: string,
  schemeCode: string,
  admissionYearLabel: string | null = 'Standard RGPV Scheme',
  verificationStatus: 'verified' | 'pending_verification' = 'verified',
  notes: string | null = null
): Scheme {
  return {
    id,
    branch_id: branchId,
    semester_id: semesterId,
    name,
    scheme_code: schemeCode,
    admission_year_label: admissionYearLabel,
    verification_status: verificationStatus,
    notes,
    is_active: true,
  };
}

export const MOCK_SCHEMES: Scheme[] = [
  // Year 1 Set A (CSE, EE) & Set B (ECE, ME, CE)
  makeScheme('sch-cse-s1', 'br-cse', 'sem-1', 'RGPV First Year – Set A', 'SEM1-SET-A', 'Set A'),
  makeScheme('sch-ee-s1', 'br-ee', 'sem-1', 'RGPV First Year – Set A', 'SEM1-SET-A', 'Set A'),
  makeScheme('sch-ece-s1', 'br-ece', 'sem-1', 'RGPV First Year – Set B', 'SEM1-SET-B', 'Set B'),
  makeScheme('sch-me-s1', 'br-me', 'sem-1', 'RGPV First Year – Set B', 'SEM1-SET-B', 'Set B'),
  makeScheme('sch-ce-s1', 'br-ce', 'sem-1', 'RGPV First Year – Set B', 'SEM1-SET-B', 'Set B'),

  makeScheme('sch-cse-s2', 'br-cse', 'sem-2', 'RGPV First Year – Set A', 'SEM2-SET-A', 'Set A'),
  makeScheme('sch-ee-s2', 'br-ee', 'sem-2', 'RGPV First Year – Set A', 'SEM2-SET-A', 'Set A'),
  makeScheme('sch-ece-s2', 'br-ece', 'sem-2', 'RGPV First Year – Set B', 'SEM2-SET-B', 'Set B'),
  makeScheme('sch-me-s2', 'br-me', 'sem-2', 'RGPV First Year – Set B', 'SEM2-SET-B', 'Set B'),
  makeScheme('sch-ce-s2', 'br-ce', 'sem-2', 'RGPV First Year – Set B', 'SEM2-SET-B', 'Set B'),

  // Semester 3 (All 10 Branches)
  makeScheme('sch-cse-s3', 'br-cse', 'sem-3', 'RGPV CSE Sem 3 Scheme', 'CSE-SEM3'),
  makeScheme('sch-aiml-s3', 'br-aiml', 'sem-3', 'RGPV AIML Sem 3 Scheme', 'AIML-SEM3'),
  makeScheme('sch-aids-s3', 'br-aids', 'sem-3', 'RGPV AIDS Sem 3 Scheme', 'AIDS-SEM3'),
  makeScheme('sch-ds-s3', 'br-ds', 'sem-3', 'RGPV Data Science Sem 3 Scheme', 'DS-SEM3'),
  makeScheme('sch-cy-s3', 'br-cy', 'sem-3', 'RGPV Cyber Security Sem 3 Scheme', 'CY-SEM3'),
  makeScheme('sch-ece-s3', 'br-ece', 'sem-3', 'RGPV ECE Sem 3 Scheme', 'ECE-SEM3'),
  makeScheme('sch-ecact-s3', 'br-ecact', 'sem-3', 'RGPV ECACT Sem 3 Scheme', 'ECACT-SEM3'),
  makeScheme('sch-ee-s3', 'br-ee', 'sem-3', 'RGPV Electrical Sem 3 Scheme', 'EE-SEM3'),
  makeScheme('sch-me-s3', 'br-me', 'sem-3', 'RGPV Mechanical Sem 3 Scheme', 'ME-SEM3'),
  makeScheme('sch-ce-s3', 'br-ce', 'sem-3', 'RGPV Civil Sem 3 Scheme', 'CE-SEM3'),

  // Semester 4 (AIML keeps AL-coded & 2024 AI-coded separate; ECACT & ME pending)
  makeScheme('sch-cse-s4', 'br-cse', 'sem-4', 'RGPV CSE Sem 4 Scheme', 'CSE-SEM4'),
  makeScheme('sch-aiml-s4-al', 'br-aiml', 'sem-4', 'AIML AL-Coded Scheme', 'AIML-SEM4-AL', 'AL-Coded Scheme'),
  makeScheme('sch-aiml-s4-2024', 'br-aiml', 'sem-4', 'AIML 2024 Scheme', 'AIML-SEM4-2024', '2024 Scheme'),
  makeScheme('sch-aids-s4', 'br-aids', 'sem-4', 'RGPV AIDS Sem 4 Scheme', 'AIDS-SEM4'),
  makeScheme('sch-ds-s4', 'br-ds', 'sem-4', 'RGPV Data Science Sem 4 Scheme', 'DS-SEM4'),
  makeScheme('sch-cy-s4', 'br-cy', 'sem-4', 'RGPV Cyber Security Sem 4 Scheme', 'CY-SEM4'),
  makeScheme('sch-ece-s4', 'br-ece', 'sem-4', 'RGPV ECE Sem 4 Scheme', 'ECE-SEM4'),
  makeScheme('sch-ee-s4', 'br-ee', 'sem-4', 'RGPV Electrical Sem 4 Scheme', 'EE-SEM4'),
  makeScheme('sch-ce-s4', 'br-ce', 'sem-4', 'RGPV Civil Sem 4 Scheme', 'CE-SEM4'),

  // Semester 5 (All 10 Branches)
  makeScheme('sch-cse-s5', 'br-cse', 'sem-5', 'RGPV CSE Sem 5 Scheme', 'CSE-SEM5'),
  makeScheme('sch-aiml-s5', 'br-aiml', 'sem-5', 'RGPV AIML Sem 5 Scheme', 'AIML-SEM5'),
  makeScheme('sch-aids-s5', 'br-aids', 'sem-5', 'RGPV AIDS Sem 5 Scheme', 'AIDS-SEM5'),
  makeScheme('sch-ds-s5', 'br-ds', 'sem-5', 'RGPV Data Science Sem 5 Scheme', 'DS-SEM5'),
  makeScheme('sch-cy-s5', 'br-cy', 'sem-5', 'RGPV Cyber Security Sem 5 Scheme', 'CY-SEM5'),
  makeScheme('sch-ece-s5', 'br-ece', 'sem-5', 'RGPV ECE Sem 5 Scheme', 'ECE-SEM5'),
  makeScheme('sch-ecact-s5', 'br-ecact', 'sem-5', 'RGPV ECACT Sem 5 Scheme', 'ECACT-SEM5'),
  makeScheme('sch-ee-s5', 'br-ee', 'sem-5', 'RGPV Electrical Sem 5 Scheme', 'EE-SEM5'),
  makeScheme('sch-me-s5', 'br-me', 'sem-5', 'RGPV Mechanical Sem 5 Scheme', 'ME-SEM5'),
  makeScheme('sch-ce-s5', 'br-ce', 'sem-5', 'RGPV Civil Sem 5 Scheme', 'CE-SEM5'),
];

const schemeById = new Map(MOCK_SCHEMES.map((s) => [s.id, s]));
const branchById = new Map(MOCK_BRANCHES.map((b) => [b.id, b]));
const semById = new Map(MOCK_SEMESTERS.map((s) => [s.id, s]));

function makeSubject(
  id: string,
  branchId: string,
  semesterId: string,
  schemeId: string,
  code: string,
  name: string,
  isElective = false,
  electiveGroup: string | null = null,
  electiveOptions: string[] = []
): Subject {
  const b = branchById.get(branchId);
  const sem = semById.get(semesterId);
  const slug = `${b?.slug ?? branchId}-sem${sem?.semester_number ?? 0}-${code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`;

  return {
    id,
    branch_id: branchId,
    semester_id: semesterId,
    scheme_id: schemeId,
    subject_code: code,
    name,
    slug,
    description: null,
    is_elective: isElective,
    elective_group: electiveGroup,
    elective_options: electiveOptions,
    has_mid_sem_1: true,
    has_mid_sem_2: true,
    verification_status: 'verified',
    is_active: true,
    is_archived: false,
    branches: b,
    semesters: sem,
    schemes: schemeById.get(schemeId),
  };
}

export const MOCK_SUBJECTS: Subject[] = [
  // Sem 1 Set A (CSE, EE)
  ...['br-cse', 'br-ee'].flatMap((br) => {
    const sch = br === 'br-cse' ? 'sch-cse-s1' : 'sch-ee-s1';
    return [
      makeSubject(`${br}-s1-bt1001`, br, 'sem-1', sch, 'BT-1001', 'Engineering Chemistry'),
      makeSubject(`${br}-s1-bt1002`, br, 'sem-1', sch, 'BT-1002', 'Mathematics-I'),
      makeSubject(`${br}-s1-bt1003`, br, 'sem-1', sch, 'BT-1003', 'English'),
      makeSubject(`${br}-s1-bt1004`, br, 'sem-1', sch, 'BT-1004', 'Basic Electrical and Electronics Engineering'),
      makeSubject(`${br}-s1-bt1005`, br, 'sem-1', sch, 'BT-1005', 'Engineering Graphics'),
    ];
  }),
  // Sem 1 Set B (ECE, ME, CE)
  ...['br-ece', 'br-me', 'br-ce'].flatMap((br) => {
    const sch = br === 'br-ece' ? 'sch-ece-s1' : br === 'br-me' ? 'sch-me-s1' : 'sch-ce-s1';
    return [
      makeSubject(`${br}-s1-bt2001`, br, 'sem-1', sch, 'BT-2001', 'Engineering Physics'),
      makeSubject(`${br}-s1-bt1002`, br, 'sem-1', sch, 'BT-1002', 'Mathematics-I'),
      makeSubject(`${br}-s1-bt2003`, br, 'sem-1', sch, 'BT-2003', 'Basic Mechanical Engineering'),
      makeSubject(`${br}-s1-bt2004`, br, 'sem-1', sch, 'BT-2004', 'Basic Civil Engineering & Engineering Mechanics'),
      makeSubject(`${br}-s1-bt2005`, br, 'sem-1', sch, 'BT-2005', 'Basic Computer Engineering'),
    ];
  }),
  // Sem 2 Set A (CSE, EE)
  ...['br-cse', 'br-ee'].flatMap((br) => {
    const sch = br === 'br-cse' ? 'sch-cse-s2' : 'sch-ee-s2';
    return [
      makeSubject(`${br}-s2-bt2001`, br, 'sem-2', sch, 'BT-2001', 'Engineering Physics'),
      makeSubject(`${br}-s2-bt2002`, br, 'sem-2', sch, 'BT-2002', 'Mathematics-II'),
      makeSubject(`${br}-s2-bt2003`, br, 'sem-2', sch, 'BT-2003', 'Basic Mechanical Engineering'),
      makeSubject(`${br}-s2-bt2004`, br, 'sem-2', sch, 'BT-2004', 'Basic Civil Engineering & Engineering Mechanics'),
      makeSubject(`${br}-s2-bt2005`, br, 'sem-2', sch, 'BT-2005', 'Basic Computer Engineering'),
    ];
  }),
  // Sem 2 Set B (ECE, ME, CE)
  ...['br-ece', 'br-me', 'br-ce'].flatMap((br) => {
    const sch = br === 'br-ece' ? 'sch-ece-s2' : br === 'br-me' ? 'sch-me-s2' : 'sch-ce-s2';
    return [
      makeSubject(`${br}-s2-bt1001`, br, 'sem-2', sch, 'BT-1001', 'Engineering Chemistry'),
      makeSubject(`${br}-s2-bt2002`, br, 'sem-2', sch, 'BT-2002', 'Mathematics-II'),
      makeSubject(`${br}-s2-bt1003`, br, 'sem-2', sch, 'BT-1003', 'English'),
      makeSubject(`${br}-s2-bt1004`, br, 'sem-2', sch, 'BT-1004', 'Basic Electrical and Electronics Engineering'),
      makeSubject(`${br}-s2-bt1005`, br, 'sem-2', sch, 'BT-1005', 'Engineering Graphics'),
    ];
  }),

  // Sem 3
  makeSubject('cse-s3-es301', 'br-cse', 'sem-3', 'sch-cse-s3', 'ES301', 'Energy & Environmental Engineering'),
  makeSubject('cse-s3-cs302', 'br-cse', 'sem-3', 'sch-cse-s3', 'CS302', 'Discrete Structure'),
  makeSubject('cse-s3-cs303', 'br-cse', 'sem-3', 'sch-cse-s3', 'CS303', 'Data Structure'),
  makeSubject('cse-s3-cs304', 'br-cse', 'sem-3', 'sch-cse-s3', 'CS304', 'Digital Systems'),
  makeSubject('cse-s3-cs305', 'br-cse', 'sem-3', 'sch-cse-s3', 'CS305', 'Object Oriented Programming & Methodology'),

  makeSubject('aiml-s3-al301', 'br-aiml', 'sem-3', 'sch-aiml-s3', 'AL301', 'Technical Communication'),
  makeSubject('aiml-s3-al302', 'br-aiml', 'sem-3', 'sch-aiml-s3', 'AL302', 'Introduction to Probability and Statistics'),
  makeSubject('aiml-s3-al303', 'br-aiml', 'sem-3', 'sch-aiml-s3', 'AL303', 'Data Structures'),
  makeSubject('aiml-s3-al304', 'br-aiml', 'sem-3', 'sch-aiml-s3', 'AL304', 'Artificial Intelligence'),
  makeSubject('aiml-s3-al305', 'br-aiml', 'sem-3', 'sch-aiml-s3', 'AL305', 'Object Oriented Programming & Methodology'),

  makeSubject('aids-s3-ad301', 'br-aids', 'sem-3', 'sch-aids-s3', 'AD301', 'Technical Communication'),
  makeSubject('aids-s3-ad302', 'br-aids', 'sem-3', 'sch-aids-s3', 'AD302', 'Probability and Statistics for Data Science'),
  makeSubject('aids-s3-ad303', 'br-aids', 'sem-3', 'sch-aids-s3', 'AD303', 'Data Structures'),
  makeSubject('aids-s3-ad304', 'br-aids', 'sem-3', 'sch-aids-s3', 'AD304', 'Artificial Intelligence'),
  makeSubject('aids-s3-ad305', 'br-aids', 'sem-3', 'sch-aids-s3', 'AD305', 'Object Oriented Programming & Methodology'),

  makeSubject('ds-s3-cd301', 'br-ds', 'sem-3', 'sch-ds-s3', 'CD301', 'Technical Communication'),
  makeSubject('ds-s3-cd302', 'br-ds', 'sem-3', 'sch-ds-s3', 'CD302', 'Introduction to Probability and Statistics'),
  makeSubject('ds-s3-cd303', 'br-ds', 'sem-3', 'sch-ds-s3', 'CD303', 'Data Structures'),
  makeSubject('ds-s3-cd304', 'br-ds', 'sem-3', 'sch-ds-s3', 'CD304', 'Database Management Systems'),
  makeSubject('ds-s3-cd305', 'br-ds', 'sem-3', 'sch-ds-s3', 'CD305', 'Object Oriented Programming & Methodology'),

  makeSubject('cy-s3-cy301', 'br-cy', 'sem-3', 'sch-cy-s3', 'CY301', 'Technical Communication'),
  makeSubject('cy-s3-cy302', 'br-cy', 'sem-3', 'sch-cy-s3', 'CY302', 'Fundamentals of Cryptography'),
  makeSubject('cy-s3-cy303', 'br-cy', 'sem-3', 'sch-cy-s3', 'CY303', 'Data Structures'),
  makeSubject('cy-s3-cy304', 'br-cy', 'sem-3', 'sch-cy-s3', 'CY304', 'Digital Systems'),
  makeSubject('cy-s3-cy305', 'br-cy', 'sem-3', 'sch-cy-s3', 'CY305', 'Object Oriented Programming & Methodology'),

  makeSubject('ece-s3-bt301', 'br-ece', 'sem-3', 'sch-ece-s3', 'BT301', 'Mathematics-III'),
  makeSubject('ece-s3-ec302', 'br-ece', 'sem-3', 'sch-ece-s3', 'EC302', 'Electronic Measurement & Instrumentation'),
  makeSubject('ece-s3-ec303', 'br-ece', 'sem-3', 'sch-ece-s3', 'EC303', 'Digital System Design'),
  makeSubject('ece-s3-ec304', 'br-ece', 'sem-3', 'sch-ece-s3', 'EC304', 'Electronic Devices'),
  makeSubject('ece-s3-ec305', 'br-ece', 'sem-3', 'sch-ece-s3', 'EC305', 'Network Analysis'),

  makeSubject('ecact-s3-bt301', 'br-ecact', 'sem-3', 'sch-ecact-s3', 'BT301', 'Mathematics-III'),
  makeSubject('ecact-s3-ea302', 'br-ecact', 'sem-3', 'sch-ecact-s3', 'EA302', 'Probability Theory'),
  makeSubject('ecact-s3-ea303', 'br-ecact', 'sem-3', 'sch-ecact-s3', 'EA303', 'Digital Electronics'),
  makeSubject('ecact-s3-ea304', 'br-ecact', 'sem-3', 'sch-ecact-s3', 'EA304', 'Electronic Devices'),
  makeSubject('ecact-s3-ea305', 'br-ecact', 'sem-3', 'sch-ecact-s3', 'EA305', 'Circuit Analysis'),

  makeSubject('ee-s3-es301', 'br-ee', 'sem-3', 'sch-ee-s3', 'ES301', 'Energy & Environmental Engineering'),
  makeSubject('ee-s3-ee302', 'br-ee', 'sem-3', 'sch-ee-s3', 'EE302', 'Electromagnetic Field & Materials'),
  makeSubject('ee-s3-ee303', 'br-ee', 'sem-3', 'sch-ee-s3', 'EE303', 'Electrical Measurement & Measuring Instruments'),
  makeSubject('ee-s3-ee304', 'br-ee', 'sem-3', 'sch-ee-s3', 'EE304', 'Analog Electronics'),
  makeSubject('ee-s3-ee305', 'br-ee', 'sem-3', 'sch-ee-s3', 'EE305', 'Network Analysis'),

  makeSubject('me-s3-bt301', 'br-me', 'sem-3', 'sch-me-s3', 'BT301', 'Mathematics-III'),
  makeSubject('me-s3-me302', 'br-me', 'sem-3', 'sch-me-s3', 'ME302', 'Thermodynamics'),
  makeSubject('me-s3-me303', 'br-me', 'sem-3', 'sch-me-s3', 'ME303', 'Materials Technology'),
  makeSubject('me-s3-me304', 'br-me', 'sem-3', 'sch-me-s3', 'ME304', 'Strength of Material'),
  makeSubject('me-s3-me305', 'br-me', 'sem-3', 'sch-me-s3', 'ME305', 'Manufacturing Process'),

  makeSubject('ce-s3-bt301', 'br-ce', 'sem-3', 'sch-ce-s3', 'BT301', 'Mathematics-III'),
  makeSubject('ce-s3-ce302', 'br-ce', 'sem-3', 'sch-ce-s3', 'CE302', 'Construction Materials'),
  makeSubject('ce-s3-ce303', 'br-ce', 'sem-3', 'sch-ce-s3', 'CE303', 'Surveying'),
  makeSubject('ce-s3-ce304', 'br-ce', 'sem-3', 'sch-ce-s3', 'CE304', 'Building Planning & Architecture'),
  makeSubject('ce-s3-ce305', 'br-ce', 'sem-3', 'sch-ce-s3', 'CE305', 'Strength of Materials'),

  // Sem 4
  makeSubject('cse-s4-bt401', 'br-cse', 'sem-4', 'sch-cse-s4', 'BT401', 'Mathematics-III'),
  makeSubject('cse-s4-cs402', 'br-cse', 'sem-4', 'sch-cse-s4', 'CS402', 'Analysis Design of Algorithm'),
  makeSubject('cse-s4-cs403', 'br-cse', 'sem-4', 'sch-cse-s4', 'CS403', 'Software Engineering'),
  makeSubject('cse-s4-cs404', 'br-cse', 'sem-4', 'sch-cse-s4', 'CS404', 'Computer Organization & Architecture'),
  makeSubject('cse-s4-cs405', 'br-cse', 'sem-4', 'sch-cse-s4', 'CS405', 'Operating Systems'),

  makeSubject('aiml-s4-al401', 'br-aiml', 'sem-4', 'sch-aiml-s4-al', 'AL401', 'Introduction to Discrete Structure & Linear Algebra'),
  makeSubject('aiml-s4-al402', 'br-aiml', 'sem-4', 'sch-aiml-s4-al', 'AL402', 'Analysis & Design of Algorithms'),
  makeSubject('aiml-s4-al403', 'br-aiml', 'sem-4', 'sch-aiml-s4-al', 'AL403', 'Software Engineering'),
  makeSubject('aiml-s4-al404', 'br-aiml', 'sem-4', 'sch-aiml-s4-al', 'AL404', 'Computer Organization & Architecture'),
  makeSubject('aiml-s4-al405', 'br-aiml', 'sem-4', 'sch-aiml-s4-al', 'AL405', 'Machine Learning'),

  makeSubject('aiml-s4-ai401', 'br-aiml', 'sem-4', 'sch-aiml-s4-2024', 'AI401', 'Introduction to Discrete Structure & Linear Algebra'),
  makeSubject('aiml-s4-ai402', 'br-aiml', 'sem-4', 'sch-aiml-s4-2024', 'AI402', 'Analysis & Design of Algorithms'),
  makeSubject('aiml-s4-ai403', 'br-aiml', 'sem-4', 'sch-aiml-s4-2024', 'AI403', 'Computer Organization & Architecture'),
  makeSubject('aiml-s4-ai404', 'br-aiml', 'sem-4', 'sch-aiml-s4-2024', 'AI404', 'Digital Circuits and System'),
  makeSubject('aiml-s4-ai405', 'br-aiml', 'sem-4', 'sch-aiml-s4-2024', 'AI405', 'Knowledge Representation and Reasoning'),

  makeSubject('aids-s4-bt401', 'br-aids', 'sem-4', 'sch-aids-s4', 'BT401', 'Mathematics-III'),
  makeSubject('aids-s4-ad402', 'br-aids', 'sem-4', 'sch-aids-s4', 'AD402', 'Database Management Systems'),
  makeSubject('aids-s4-ad403', 'br-aids', 'sem-4', 'sch-aids-s4', 'AD403', 'Software Engineering with Agile Methodology'),
  makeSubject('aids-s4-ad404', 'br-aids', 'sem-4', 'sch-aids-s4', 'AD404', 'Data Science'),
  makeSubject('aids-s4-ad405', 'br-aids', 'sem-4', 'sch-aids-s4', 'AD405', 'Operating Systems'),

  makeSubject('ds-s4-cd401', 'br-ds', 'sem-4', 'sch-ds-s4', 'CD401', 'Introduction to Discrete Structure & Linear Algebra'),
  makeSubject('ds-s4-cd402', 'br-ds', 'sem-4', 'sch-ds-s4', 'CD402', 'Analysis & Design of Algorithms'),
  makeSubject('ds-s4-cd403', 'br-ds', 'sem-4', 'sch-ds-s4', 'CD403', 'Software Engineering'),
  makeSubject('ds-s4-cd404', 'br-ds', 'sem-4', 'sch-ds-s4', 'CD404', 'Introduction to Data Science'),
  makeSubject('ds-s4-cd405', 'br-ds', 'sem-4', 'sch-ds-s4', 'CD405', 'Operating Systems'),

  makeSubject('cy-s4-cy401', 'br-cy', 'sem-4', 'sch-cy-s4', 'CY401', 'Introduction to Linear Algebra'),
  makeSubject('cy-s4-cy402', 'br-cy', 'sem-4', 'sch-cy-s4', 'CY402', 'Fundamental of Cyber Security'),
  makeSubject('cy-s4-cy403', 'br-cy', 'sem-4', 'sch-cy-s4', 'CY403', 'Computer Networks'),
  makeSubject('cy-s4-cy404', 'br-cy', 'sem-4', 'sch-cy-s4', 'CY404', 'Operating Systems'),
  makeSubject('cy-s4-cy405', 'br-cy', 'sem-4', 'sch-cy-s4', 'CY405', 'Data Base Management System'),

  makeSubject('ece-s4-es401', 'br-ece', 'sem-4', 'sch-ece-s4', 'ES401', 'Energy & Environmental Engineering'),
  makeSubject('ece-s4-ec402', 'br-ece', 'sem-4', 'sch-ece-s4', 'EC402', 'Signals & Systems'),
  makeSubject('ece-s4-ec403', 'br-ece', 'sem-4', 'sch-ece-s4', 'EC403', 'Analog Communication'),
  makeSubject('ece-s4-ec404', 'br-ece', 'sem-4', 'sch-ece-s4', 'EC404', 'Control System'),
  makeSubject('ece-s4-ec405', 'br-ece', 'sem-4', 'sch-ece-s4', 'EC405', 'Analog Circuits'),

  makeSubject('ee-s4-bt401', 'br-ee', 'sem-4', 'sch-ee-s4', 'BT401', 'Mathematics-III'),
  makeSubject('ee-s4-ee402', 'br-ee', 'sem-4', 'sch-ee-s4', 'EE402', 'Electrical Machine-I'),
  makeSubject('ee-s4-ee403', 'br-ee', 'sem-4', 'sch-ee-s4', 'EE403', 'Digital Electronics & Logic Design (DELD)'),
  makeSubject('ee-s4-ee404', 'br-ee', 'sem-4', 'sch-ee-s4', 'EE404', 'Power System-I'),
  makeSubject('ee-s4-ee405', 'br-ee', 'sem-4', 'sch-ee-s4', 'EE405', 'Control System'),

  makeSubject('ce-s4-es401', 'br-ce', 'sem-4', 'sch-ce-s4', 'ES401', 'Energy & Environmental Engineering'),
  makeSubject('ce-s4-ce402', 'br-ce', 'sem-4', 'sch-ce-s4', 'CE402', 'Construction Technology'),
  makeSubject('ce-s4-ce403', 'br-ce', 'sem-4', 'sch-ce-s4', 'CE403', 'Structural Analysis-I'),
  makeSubject('ce-s4-ce404', 'br-ce', 'sem-4', 'sch-ce-s4', 'CE404', 'Transportation Engineering-I'),
  makeSubject('ce-s4-ce405', 'br-ce', 'sem-4', 'sch-ce-s4', 'CE405', 'Engineering Geology & Remote Sensing'),

  // Sem 5
  makeSubject('cse-s5-cs501', 'br-cse', 'sem-5', 'sch-cse-s5', 'CS-501', 'Theory of Computation'),
  makeSubject('cse-s5-cs502', 'br-cse', 'sem-5', 'sch-cse-s5', 'CS-502', 'Database Management Systems'),
  makeSubject('cse-s5-cs503', 'br-cse', 'sem-5', 'sch-cse-s5', 'CS-503', 'Departmental Elective', true, 'Departmental Elective'),
  makeSubject('cse-s5-cs504', 'br-cse', 'sem-5', 'sch-cse-s5', 'CS-504', 'Open Elective', true, 'Open Elective'),

  makeSubject('aiml-s5-al501', 'br-aiml', 'sem-5', 'sch-aiml-s5', 'AL-501', 'Operating Systems'),
  makeSubject('aiml-s5-al502', 'br-aiml', 'sem-5', 'sch-aiml-s5', 'AL-502', 'Database Management Systems'),
  makeSubject('aiml-s5-al503', 'br-aiml', 'sem-5', 'sch-aiml-s5', 'AL-503', 'Departmental Elective', true, 'Departmental Elective', ['Information Retrieval', 'Deep Learning', 'Optimization Techniques in Machine Learning']),
  makeSubject('aiml-s5-al504', 'br-aiml', 'sem-5', 'sch-aiml-s5', 'AL-504', 'Open Elective', true, 'Open Elective', ['AI in Health Care', 'Natural Language Processing', 'Computational Intelligence']),

  makeSubject('aids-s5-ad501', 'br-aids', 'sem-5', 'sch-aids-s5', 'AD-501', 'Theory of Computation'),
  makeSubject('aids-s5-ad502', 'br-aids', 'sem-5', 'sch-aids-s5', 'AD-502', 'Machine Learning'),
  makeSubject('aids-s5-ad503', 'br-aids', 'sem-5', 'sch-aids-s5', 'AD-503', 'Departmental Elective', true, 'Departmental Elective'),
  makeSubject('aids-s5-ad504', 'br-aids', 'sem-5', 'sch-aids-s5', 'AD-504', 'Open Elective', true, 'Open Elective'),

  makeSubject('ds-s5-cd501', 'br-ds', 'sem-5', 'sch-ds-s5', 'CD-501', 'Theory of Computation'),
  makeSubject('ds-s5-cd502', 'br-ds', 'sem-5', 'sch-ds-s5', 'CD-502', 'Machine Learning'),
  makeSubject('ds-s5-cd503', 'br-ds', 'sem-5', 'sch-ds-s5', 'CD-503', 'Departmental Elective', true, 'Departmental Elective', ['Internet and Web Technology', 'Computer Graphics & Multimedia', 'Computer Organization & Architecture']),
  makeSubject('ds-s5-cd504', 'br-ds', 'sem-5', 'sch-ds-s5', 'CD-504', 'Open Elective', true, 'Open Elective', ['Management Information System', 'Game Theory with Engineering Applications', 'Operations Research']),

  makeSubject('cy-s5-cy501', 'br-cy', 'sem-5', 'sch-cy-s5', 'CY-501', 'OS Internals for Security Support'),
  makeSubject('cy-s5-cy502', 'br-cy', 'sem-5', 'sch-cy-s5', 'CY-502', 'Design and Analysis of Algorithms'),
  makeSubject('cy-s5-cy503', 'br-cy', 'sem-5', 'sch-cy-s5', 'CY-503', 'Departmental Elective', true, 'Departmental Elective', ['Biometric Techniques for Security', 'Network Security', 'Data Security']),
  makeSubject('cy-s5-cy504', 'br-cy', 'sem-5', 'sch-cy-s5', 'CY-504', 'Open Elective', true, 'Open Elective', ['Cyber Law & Intellectual Property Rights', 'Internet of Things', 'Computer Organization & Architecture']),

  makeSubject('ece-s5-ec501', 'br-ece', 'sem-5', 'sch-ece-s5', 'EC 501', 'Microprocessor & its Application'),
  makeSubject('ece-s5-ec502', 'br-ece', 'sem-5', 'sch-ece-s5', 'EC 502', 'Digital Communication'),
  makeSubject('ece-s5-ec503', 'br-ece', 'sem-5', 'sch-ece-s5', 'EC 503', 'Departmental Elective', true, 'Departmental Elective', ['CNTL', 'Mobile Communication', 'Advanced Control System']),
  makeSubject('ece-s5-ec504', 'br-ece', 'sem-5', 'sch-ece-s5', 'EC 504', 'Open Elective', true, 'Open Elective', ['EMT (Electro Magnetic Theory)', 'Computer System Organisation', 'Process Control Instrumentation']),

  makeSubject('ecact-s5-ea501', 'br-ecact', 'sem-5', 'sch-ecact-s5', 'EA501', 'Digital Signal Processing'),
  makeSubject('ecact-s5-ea502', 'br-ecact', 'sem-5', 'sch-ecact-s5', 'EA502', 'Electromagnetic Theory and Transmission Lines'),
  makeSubject('ecact-s5-ea503', 'br-ecact', 'sem-5', 'sch-ecact-s5', 'EA503', 'Departmental Elective', true, 'Departmental Elective', ['Wireless and Cellular Communications', 'Detection and Estimation Theory', 'Microprocessor and Microcontroller']),
  makeSubject('ecact-s5-ea504', 'br-ecact', 'sem-5', 'sch-ecact-s5', 'EA504', 'Open Elective', true, 'Open Elective', ['Applied Linear Algebra', 'Computer System Organization', 'VLSI Design']),

  makeSubject('ee-s5-ee501', 'br-ee', 'sem-5', 'sch-ee-s5', 'EE 501', 'Electrical Machine-II'),
  makeSubject('ee-s5-ee502', 'br-ee', 'sem-5', 'sch-ee-s5', 'EE 502', 'Power Electronics'),
  makeSubject('ee-s5-ee503', 'br-ee', 'sem-5', 'sch-ee-s5', 'EE 503', 'Departmental Elective-I', true, 'Departmental Elective-I', ['Electrical Power Generation & Economy', 'Applied Instrumentation', 'Electrical Engineering Material']),
  makeSubject('ee-s5-ee504', 'br-ee', 'sem-5', 'sch-ee-s5', 'EE 504', 'Open Elective-I', true, 'Open Elective-I', ['Industrial Electronics', 'Signal and System', 'Digital Control System']),

  makeSubject('me-s5-me501', 'br-me', 'sem-5', 'sch-me-s5', 'ME 501', 'I C Engines'),
  makeSubject('me-s5-me502', 'br-me', 'sem-5', 'sch-me-s5', 'ME 502', 'Mechanical Vibration'),
  makeSubject('me-s5-me503', 'br-me', 'sem-5', 'sch-me-s5', 'ME 503', 'Departmental Elective', true, 'Departmental Elective', ['Mechatronics', 'Dynamics of Machine', 'Alternate Automotive Fuels & Emissions']),
  makeSubject('me-s5-me504', 'br-me', 'sem-5', 'sch-me-s5', 'ME 504', 'Open Elective', true, 'Open Elective', ['Industrial Engineering & Ergonomics', 'TQM and SQC', 'Finite Element Method']),

  makeSubject('ce-s5-ce501', 'br-ce', 'sem-5', 'sch-ce-s5', 'CE-501', 'Fluid Mechanics I'),
  makeSubject('ce-s5-ce502', 'br-ce', 'sem-5', 'sch-ce-s5', 'CE-502', 'Transportation Engg II'),
  makeSubject('ce-s5-ce503', 'br-ce', 'sem-5', 'sch-ce-s5', 'CE-503', 'Departmental Elective', true, 'Departmental Elective', ['Structural Analysis-II', 'Construction Planning and Management', 'Quantity Surveying & Costing', 'Marine Construction']),
  makeSubject('ce-s5-ce504', 'br-ce', 'sem-5', 'sch-ce-s5', 'CE-504', 'Open Elective', true, 'Open Elective', ['Urban and Town Planning', 'Remote Sensing and GIS', 'Renewable Energy Resources', 'Entrepreneurship Development and Management']),
];

const subjectById = new Map(MOCK_SUBJECTS.map((s) => [s.id, s]));
const examById = new Map(MOCK_EXAM_TYPES.map((e) => [e.id, e]));

function makePaper(
  id: string,
  subjectId: string,
  examTypeId: string,
  title: string,
  examYear: number,
  examSession: string,
  fileSizeBytes: number,
  createdAt: string
): QuestionPaper {
  return {
    id,
    subject_id: subjectId,
    examination_type_id: examTypeId,
    title,
    exam_year: examYear,
    exam_session: examSession,
    file_path: '/sample-paper.pdf',
    file_type: 'application/pdf',
    file_size_bytes: fileSizeBytes,
    allow_download: true,
    is_visible: true,
    is_archived: false,
    uploaded_by_admin_id: null,
    source_contribution_id: null,
    created_at: createdAt,
    updated_at: createdAt,
    subjects: subjectById.get(subjectId),
    examination_types: examById.get(examTypeId),
  };
}

export const MOCK_QUESTION_PAPERS: QuestionPaper[] = [
  // Year 1 CSE Sem 1
  makePaper('qp-1', 'br-cse-s1-bt1002', 'exam-ms1', 'BT-1002 Mathematics-I — Mid Sem 1', 2025, 'Oct-Nov', 248320, '2025-11-12T10:00:00Z'),
  makePaper('qp-2', 'br-cse-s1-bt1002', 'exam-ms1', 'BT-1002 Mathematics-I — Mid Sem 1', 2024, 'Oct-Nov', 214016, '2024-11-18T10:00:00Z'),
  makePaper('qp-3', 'br-cse-s1-bt1002', 'exam-ms2', 'BT-1002 Mathematics-I — Mid Sem 2', 2025, 'Dec', 260096, '2025-12-08T10:00:00Z'),
  makePaper('qp-4', 'br-cse-s1-bt1001', 'exam-ms1', 'BT-1001 Engineering Chemistry — Mid Sem 1', 2025, 'Oct-Nov', 198656, '2025-11-15T10:00:00Z'),
  makePaper('qp-5', 'br-cse-s1-bt1004', 'exam-ms1', 'BT-1004 Basic Electrical & Electronics — Mid Sem 1', 2024, 'Nov', 312320, '2024-11-22T10:00:00Z'),

  // Year 2 CSE Sem 3
  makePaper('qp-6', 'cse-s3-cs303', 'exam-ms1', 'CS303 Data Structure — Mid Sem 1', 2026, 'Sep-Oct', 274432, '2026-10-05T10:00:00Z'),
  makePaper('qp-7', 'cse-s3-cs303', 'exam-ms1', 'CS303 Data Structure — Mid Sem 1', 2025, 'Sep-Oct', 238592, '2025-10-12T10:00:00Z'),
  makePaper('qp-8', 'cse-s3-cs303', 'exam-ms2', 'CS303 Data Structure — Mid Sem 2', 2025, 'Nov', 252928, '2025-11-24T10:00:00Z'),
  makePaper('qp-9', 'cse-s3-cs302', 'exam-ms1', 'CS302 Discrete Structure — Mid Sem 1', 2026, 'Oct', 221184, '2026-10-08T10:00:00Z'),
  makePaper('qp-10', 'cse-s3-cs305', 'exam-ms1', 'CS305 OOP & Methodology — Mid Sem 1', 2025, 'Oct', 291840, '2025-10-20T10:00:00Z'),
  makePaper('qp-11', 'cse-s3-cs304', 'exam-ms2', 'CS304 Digital Systems — Mid Sem 2', 2025, 'Nov', 265216, '2025-11-28T10:00:00Z'),

  // Year 2 CSE Sem 4
  makePaper('qp-12', 'cse-s4-cs405', 'exam-ms1', 'CS405 Operating Systems — Mid Sem 1', 2026, 'Mar', 284672, '2026-03-14T10:00:00Z'),
  makePaper('qp-13', 'cse-s4-cs405', 'exam-ms2', 'CS405 Operating Systems — Mid Sem 2', 2025, 'Apr', 241664, '2025-04-21T10:00:00Z'),
  makePaper('qp-14', 'cse-s4-cs402', 'exam-ms1', 'CS402 Analysis Design of Algorithm — Mid Sem 1', 2025, 'Mar', 309248, '2025-03-18T10:00:00Z'),

  // Year 2 AIML Sem 4 (AL-coded & 2024 AI-coded)
  makePaper('qp-15', 'aiml-s4-al405', 'exam-ms1', 'AL405 Machine Learning — Mid Sem 1', 2025, 'Mar', 296960, '2025-03-16T10:00:00Z'),
  makePaper('qp-16', 'aiml-s4-ai402', 'exam-ms1', 'AI402 Analysis & Design of Algorithms — Mid Sem 1', 2026, 'Mar', 262144, '2026-03-20T10:00:00Z'),

  // Year 3 CSE Sem 5
  makePaper('qp-17', 'cse-s5-cs501', 'exam-ms1', 'CS-501 Theory of Computation — Mid Sem 1', 2025, 'Oct', 278528, '2025-10-10T10:00:00Z'),
  makePaper('qp-18', 'cse-s5-cs502', 'exam-ms1', 'CS-502 Database Management Systems — Mid Sem 1', 2026, 'Oct', 258048, '2026-10-02T10:00:00Z'),
  makePaper('qp-19', 'cse-s5-cs502', 'exam-ms2', 'CS-502 Database Management Systems — Mid Sem 2', 2025, 'Nov', 246784, '2025-11-26T10:00:00Z'),

  // Year 2 AIDS Sem 3
  makePaper('qp-20', 'aids-s3-ad303', 'exam-ms1', 'AD303 Data Structures — Mid Sem 1', 2025, 'Oct', 235520, '2025-10-11T10:00:00Z'),
  makePaper('qp-21', 'aids-s3-ad304', 'exam-ms1', 'AD304 Artificial Intelligence — Mid Sem 1', 2026, 'Oct', 269312, '2026-10-06T10:00:00Z'),

  // Year 2 ECE Sem 3
  makePaper('qp-22', 'ece-s3-ec303', 'exam-ms1', 'EC303 Digital System Design — Mid Sem 1', 2025, 'Oct', 245760, '2025-10-14T10:00:00Z'),
  makePaper('qp-23', 'ece-s3-ec305', 'exam-ms2', 'EC305 Network Analysis — Mid Sem 2', 2025, 'Nov', 228352, '2025-11-29T10:00:00Z'),

  // Year 2 ME & CE Sem 3
  makePaper('qp-24', 'me-s3-me302', 'exam-ms1', 'ME302 Thermodynamics — Mid Sem 1', 2025, 'Oct', 280576, '2025-10-19T10:00:00Z'),
  makePaper('qp-25', 'ce-s3-ce303', 'exam-ms1', 'CE303 Surveying — Mid Sem 1', 2025, 'Oct', 253952, '2025-10-21T10:00:00Z'),
];
