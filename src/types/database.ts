export type VerificationStatus = 'verified' | 'pending_verification';
export type ContributionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type AdminRole = 'super_admin' | 'moderator' | 'sub_admin';

export interface AcademicYear {
  id: string;
  year_number: number;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Semester {
  id: string;
  academic_year_id: string;
  semester_number: number;
  name: string;
  slug: string;
  verification_status: VerificationStatus;
  notes: string | null;
  is_active: boolean;
  academic_years?: AcademicYear;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Scheme {
  id: string;
  branch_id: string;
  semester_id: string;
  name: string;
  scheme_code: string;
  admission_year_label: string | null;
  verification_status: VerificationStatus;
  notes: string | null;
  is_active: boolean;
  branches?: Branch;
  semesters?: Semester;
}

export interface Subject {
  id: string;
  branch_id: string;
  semester_id: string;
  scheme_id: string;
  subject_code: string;
  name: string;
  slug: string;
  description: string | null;
  is_elective: boolean;
  elective_group: string | null;
  elective_options: string[];
  first_year_group?: 'group_a' | 'group_b' | null;
  category_code?: string | null;
  has_mid_sem_1: boolean;
  has_mid_sem_2: boolean;
  verification_status: VerificationStatus;
  is_active: boolean;
  is_archived: boolean;
  branches?: Branch;
  semesters?: Semester;
  schemes?: Scheme;
}

export interface ExaminationType {
  id: string;
  code: 'mid_sem_1' | 'mid_sem_2';
  name: string;
  slug: string;
  display_order: number;
  is_active: boolean;
}

export interface QuestionPaper {
  id: string;
  subject_id: string;
  examination_type_id: string;
  title: string;
  exam_year: number;
  exam_session: string | null;
  file_path: string;
  file_type: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  file_size_bytes: number;
  allow_download: boolean;
  is_visible: boolean;
  is_archived: boolean;
  uploaded_by_admin_id: string | null;
  source_contribution_id: string | null;
  created_at: string;
  updated_at: string;
  subjects?: Subject;
  examination_types?: ExaminationType;
}

export interface Contribution {
  id: string;
  reference_id: string;
  contributor_name: string | null;
  contributor_email: string | null;
  academic_year_id: string | null;
  branch_id: string | null;
  semester_id: string | null;
  subject_id: string | null;
  examination_type_id: string | null;
  exam_year: number;
  exam_session: string | null;
  paper_title: string | null;
  notes: string | null;
  file_path: string;
  file_type: string;
  file_size_bytes: number;
  file_sha256: string | null;
  status: ContributionStatus;
  moderation_notes: string | null;
  rejection_reason: string | null;
  reviewed_by_admin_id: string | null;
  reviewed_at: string | null;
  published_paper_id: string | null;
  uploaded_by_user_id?: string | null;
  created_at: string;
  updated_at: string;
  academic_years?: AcademicYear;
  branches?: Branch;
  semesters?: Semester;
  subjects?: Subject;
  examination_types?: ExaminationType;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
}
