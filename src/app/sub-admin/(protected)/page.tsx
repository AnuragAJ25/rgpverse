import { requireSubAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import {
  SubAdminDashboardClient,
  type SubAdminSubmissionRow,
} from '@/components/sub-admin/SubAdminDashboardClient';
import type {
  AcademicYear,
  Branch,
  ExaminationType,
  Semester,
  Subject,
} from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function SubAdminDashboardPage() {
  const { userId } = await requireSubAdmin();
  const db = await createClient();

  if (!db) {
    return (
      <div className="nb-card bg-[#FFD43B] p-6">
        Supabase backend is not configured.
      </div>
    );
  }

  const [yRes, bRes, sRes, subRes, eRes, ownRes] = await Promise.all([
    db
      .from('academic_years')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    db
      .from('branches')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    db
      .from('semesters')
      .select('*')
      .eq('is_active', true)
      .order('semester_number'),
    db
      .from('subjects')
      .select('*')
      .eq('is_active', true)
      .eq('is_archived', false)
      .eq('verification_status', 'verified')
      .order('subject_code'),
    db
      .from('examination_types')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    db
      .from('contributions')
      .select(
        'id, reference_id, paper_title, exam_year, exam_session, status, rejection_reason, file_size_bytes, created_at, branches(code, name), semesters(name), subjects(subject_code, name), examination_types(name)'
      )
      .eq('uploaded_by_user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  return (
    <SubAdminDashboardClient
      years={(yRes.data ?? []) as AcademicYear[]}
      branches={(bRes.data ?? []) as Branch[]}
      semesters={(sRes.data ?? []) as Semester[]}
      subjects={(subRes.data ?? []) as Subject[]}
      examTypes={(eRes.data ?? []) as ExaminationType[]}
      initialSubmissions={(ownRes.data ?? []) as unknown as SubAdminSubmissionRow[]}
    />
  );
}
