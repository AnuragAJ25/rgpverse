'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Upload,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type {
  AcademicYear,
  Branch,
  ExaminationType,
  Semester,
  Subject,
} from '@/types/database';
import { formatBytes } from '@/lib/utils';
import { sortSubjectsByCode } from '@/lib/subject-sort';
import { resolveFirstYearSubjects } from '@/lib/first-year';

export interface SubAdminSubmissionRow {
  id: string;
  reference_id: string;
  paper_title: string | null;
  exam_year: number;
  exam_session: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejection_reason: string | null;
  file_size_bytes: number;
  created_at: string;
  branches: { code?: string; name?: string } | null;
  semesters: { name?: string } | null;
  subjects: { subject_code?: string; name?: string } | null;
  examination_types: { name?: string } | null;
}

interface SubAdminDashboardClientProps {
  years: AcademicYear[];
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  examTypes: ExaminationType[];
  initialSubmissions: SubAdminSubmissionRow[];
}

export function SubAdminDashboardClient({
  years,
  branches,
  semesters,
  subjects,
  examTypes,
  initialSubmissions,
}: SubAdminDashboardClientProps) {
  const router = useRouter();
  const [submissions, setSubmissions] =
    useState<SubAdminSubmissionRow[]>(initialSubmissions);

  const [academicYearId, setAcademicYearId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examinationTypeId, setExaminationTypeId] = useState(
    examTypes[0]?.id || ''
  );
  const [examYear, setExamYear] = useState(String(new Date().getFullYear()));
  const [examSession, setExamSession] = useState('');
  const [paperTitle, setPaperTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedYear = years.find((y) => y.id === academicYearId);
  const isFirstYear = selectedYear?.year_number === 1;

  const firstYearSemesterIds = useMemo(() => {
    const y1 = years.find((y) => y.year_number === 1);
    if (!y1) return new Set<string>();
    return new Set(
      semesters.filter((s) => s.academic_year_id === y1.id).map((s) => s.id)
    );
  }, [years, semesters]);

  const firstYearSubjects = useMemo(
    () => resolveFirstYearSubjects(subjects, firstYearSemesterIds),
    [subjects, firstYearSemesterIds]
  );

  const filteredSemesters = useMemo(() => {
    if (!academicYearId) return semesters;
    return semesters.filter((s) => s.academic_year_id === academicYearId);
  }, [academicYearId, semesters]);

  const filteredSubjects = useMemo(() => {
    if (isFirstYear) {
      return firstYearSubjects.map((item) => item.subject);
    }
    const filtered = subjects.filter((sub) => {
      if (branchId && sub.branch_id !== branchId) return false;
      if (semesterId && sub.semester_id !== semesterId) return false;
      return true;
    });
    return sortSubjectsByCode(filtered);
  }, [isFirstYear, firstYearSubjects, subjects, branchId, semesterId]);

  const refreshSubmissions = async () => {
    const res = await fetch('/api/sub-admin/contributions');
    if (res.ok) {
      const data = await res.json();
      setSubmissions(data.submissions ?? []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!file) {
      setErrorMsg('Please attach a PDF or image file (PDF, JPG, JPEG, PNG).');
      return;
    }

    const allowedExts = ['pdf', 'jpg', 'jpeg', 'png'];
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (!allowedExts.includes(ext) || (file.type && !allowedMimes.includes(file.type))) {
      setErrorMsg('Only PDF, JPG, JPEG, and PNG files are accepted.');
      return;
    }
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setErrorMsg('File size must be between 1 byte and 10 MB.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('academicYearId', academicYearId);
      formData.append('branchId', branchId);
      formData.append('semesterId', semesterId);
      formData.append('subjectId', subjectId);
      formData.append('examinationTypeId', examinationTypeId);
      formData.append('examYear', examYear);
      formData.append('examSession', examSession);
      formData.append('paperTitle', paperTitle);
      formData.append('notes', notes);
      formData.append('file', file);

      const res = await fetch('/api/sub-admin/contributions', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Upload failed.');
        toast.error(data.error || 'Upload failed');
        return;
      }

      toast.success('Question paper uploaded and submitted for Admin approval!');
      setPaperTitle('');
      setNotes('');
      setExamSession('');
      setFile(null);
      await refreshSubmissions();
      router.refresh();
    } catch {
      setErrorMsg('Network error while uploading file.');
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = submissions.filter((s) => s.status === 'PENDING').length;
  const approvedCount = submissions.filter(
    (s) => s.status === 'APPROVED'
  ).length;
  const rejectedCount = submissions.filter(
    (s) => s.status === 'REJECTED'
  ).length;

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-heading font-bold text-3xl">Sub-Admin Dashboard</h1>
        <p className="text-sm text-[#525252]">
          Upload question papers (PDF, JPG, JPEG, PNG) for Admin review. You
          can only view your own submissions and cannot approve or publish
          papers.
        </p>
      </div>

      {/* Own Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="nb-card bg-[#FFD43B]/45 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-heading font-bold uppercase">Pending</p>
            <p className="font-heading font-bold text-2xl">{pendingCount}</p>
          </div>
          <Clock className="w-6 h-6" />
        </div>
        <div className="nb-card bg-[#A7E8BD]/55 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-heading font-bold uppercase">Approved</p>
            <p className="font-heading font-bold text-2xl">{approvedCount}</p>
          </div>
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="nb-card bg-[#FF9B9B]/55 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-heading font-bold uppercase">Rejected</p>
            <p className="font-heading font-bold text-2xl">{rejectedCount}</p>
          </div>
          <XCircle className="w-6 h-6" />
        </div>
      </div>

      {/* Upload PDF Form */}
      <form
        onSubmit={handleSubmit}
        className="nb-card bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2 border-b-2 border-[#171717] pb-3">
          <Upload className="w-5 h-5" />
          <h2 className="font-heading font-bold text-lg">
            Upload Question Paper (PDF, JPG, JPEG, PNG)
          </h2>
        </div>

        {errorMsg && (
          <div className="nb-card bg-[#FF9B9B] p-3 flex items-start gap-2.5 text-sm font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Academic Year *
            </label>
            <select
              required
              value={academicYearId}
              onChange={(e) => {
                setAcademicYearId(e.target.value);
                setSemesterId('');
                setSubjectId('');
              }}
              className="nb-input py-2 text-sm"
            >
              <option value="">Select Year</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name}
                </option>
              ))}
            </select>
          </div>

          {!isFirstYear && (
            <>
              <div>
                <label className="block text-xs font-heading font-bold mb-1">
                  Branch *
                </label>
                <select
                  required
                  value={branchId}
                  onChange={(e) => {
                    setBranchId(e.target.value);
                    setSubjectId('');
                  }}
                  className="nb-input py-2 text-sm"
                >
                  <option value="">Select Branch</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} — {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-heading font-bold mb-1">
                  Semester *
                </label>
                <select
                  required
                  value={semesterId}
                  onChange={(e) => {
                    setSemesterId(e.target.value);
                    setSubjectId('');
                  }}
                  className="nb-input py-2 text-sm"
                >
                  <option value="">Select Semester</option>
                  {filteredSemesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="block text-xs font-heading font-bold mb-1">
              {isFirstYear ? 'First Year Subject (Group A / B) *' : 'Subject *'}
            </label>
            <select
              required
              value={subjectId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSubjectId(nextId);
                if (isFirstYear) {
                  const chosen = filteredSubjects.find((s) => s.id === nextId);
                  if (chosen) {
                    setBranchId(chosen.branch_id);
                    setSemesterId(chosen.semester_id);
                  }
                }
              }}
              className="nb-input py-2 text-sm"
            >
              <option value="">
                {filteredSubjects.length === 0
                  ? isFirstYear
                    ? 'No First Year subjects found'
                    : 'Select Branch & Semester first'
                  : 'Select Subject'}
              </option>
              {filteredSubjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.first_year_group === 'group_a'
                    ? '[Group A] '
                    : sub.first_year_group === 'group_b'
                      ? '[Group B] '
                      : ''}
                  {sub.subject_code}
                  {sub.category_code ? ` (${sub.category_code})` : ''} —{' '}
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Exam Type *
            </label>
            <select
              required
              value={examinationTypeId}
              onChange={(e) => setExaminationTypeId(e.target.value)}
              className="nb-input py-2 text-sm"
            >
              {examTypes.map((et) => (
                <option key={et.id} value={et.id}>
                  {et.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Exam Year *
            </label>
            <input
              type="number"
              required
              min={2005}
              max={new Date().getFullYear() + 1}
              value={examYear}
              onChange={(e) => setExamYear(e.target.value)}
              className="nb-input py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Exam Session
            </label>
            <input
              type="text"
              value={examSession}
              onChange={(e) => setExamSession(e.target.value)}
              placeholder="e.g. Oct-Nov"
              className="nb-input py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Paper Title
            </label>
            <input
              type="text"
              value={paperTitle}
              onChange={(e) => setPaperTitle(e.target.value)}
              placeholder="Optional custom title"
              className="nb-input py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Question Paper File (PDF, JPG, JPEG, PNG — Max 10 MB) *
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="nb-input py-1.5 text-xs"
            />
            {file && (
              <p className="text-xs text-[#525252] mt-1 inline-flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> {file.name} (
                {formatBytes(file.size)})
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note for reviewer"
              className="nb-input py-2 text-sm"
              maxLength={500}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Uploading File...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" /> Submit for Admin Approval
            </>
          )}
        </button>
      </form>

      {/* Own Submissions Table */}
      <div className="nb-card bg-white overflow-x-auto">
        <div className="px-4 py-3 border-b-2 border-[#171717] bg-[#F7F6F2]">
          <h2 className="font-heading font-bold text-base">
            My Submissions ({submissions.length})
          </h2>
        </div>

        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-[#171717] bg-[#F7F6F2]/50">
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Ref ID
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Title / Subject
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Branch / Sem
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Exam
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Status
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Submitted
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {submissions.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[#525252]"
                >
                  You haven&apos;t uploaded any question papers yet.
                </td>
              </tr>
            ) : (
              submissions.map((sub) => {
                const badgeCls =
                  sub.status === 'APPROVED'
                    ? 'bg-[#A7E8BD]'
                    : sub.status === 'REJECTED'
                      ? 'bg-[#FF9B9B]'
                      : 'bg-[#FFD43B]';
                return (
                  <tr key={sub.id} className="hover:bg-[#F7F6F2]/60">
                    <td className="px-4 py-3 font-heading font-bold text-xs whitespace-nowrap">
                      {sub.reference_id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-heading font-bold text-sm">
                        {sub.paper_title || sub.subjects?.name || '—'}
                      </p>
                      <p className="text-xs text-[#525252]">
                        {sub.subjects?.subject_code} •{' '}
                        {formatBytes(sub.file_size_bytes)}
                      </p>
                      {sub.status === 'REJECTED' && sub.rejection_reason && (
                        <p className="text-xs text-red-700 mt-1">
                          Reason: {sub.rejection_reason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      {sub.branches?.code} • {sub.semesters?.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      {sub.examination_types?.name} ({sub.exam_year})
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`nb-badge ${badgeCls}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-[#525252]">
                      {new Date(sub.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
