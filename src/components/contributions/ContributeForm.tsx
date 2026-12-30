'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Upload,
  CheckCircle2,
  Copy,
  FileText,
  AlertCircle,
  Loader2,
  ArrowRight,
  X,
} from 'lucide-react';
import type {
  AcademicYear,
  Branch,
  ExaminationType,
  Semester,
  Subject,
} from '@/types/database';
import { formatBytes } from '@/lib/utils';

interface ContributeFormProps {
  years: AcademicYear[];
  branches: Branch[];
  semesters: Semester[];
  subjects: Subject[];
  examTypes: ExaminationType[];
  initialSubjectId?: string;
  initialExamSlug?: string;
  mockMode?: boolean;
}

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

function generateMockReferenceId(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEF0123456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RGPV-${year}-${suffix}`;
}

export function ContributeForm({
  years,
  branches,
  semesters,
  subjects,
  examTypes,
  initialSubjectId,
  initialExamSlug,
  mockMode = false,
}: ContributeFormProps) {
  const preselectedSubject = subjects.find((s) => s.id === initialSubjectId);
  const preselectedSemester = semesters.find(
    (sem) => sem.id === preselectedSubject?.semester_id
  );
  const preselectedExam = examTypes.find((e) => e.slug === initialExamSlug);

  const [contributorName, setContributorName] = useState('');
  const [contributorEmail, setContributorEmail] = useState('');
  const [academicYearId, setAcademicYearId] = useState(
    preselectedSemester?.academic_year_id || ''
  );
  const [branchId, setBranchId] = useState(preselectedSubject?.branch_id || '');
  const [semesterId, setSemesterId] = useState(
    preselectedSubject?.semester_id || ''
  );
  const [subjectId, setSubjectId] = useState(preselectedSubject?.id || '');
  const [examinationTypeId, setExaminationTypeId] = useState(
    preselectedExam?.id || examTypes[0]?.id || ''
  );
  const [examYear, setExamYear] = useState(String(new Date().getFullYear()));
  const [examSession, setExamSession] = useState('');
  const [paperTitle, setPaperTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  const filePreviewUrl = useMemo(() => {
    if (!file) return null;
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const filteredSemesters = useMemo(() => {
    if (!academicYearId) return semesters;
    return semesters.filter((s) => s.academic_year_id === academicYearId);
  }, [academicYearId, semesters]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter((sub) => {
      if (branchId && sub.branch_id !== branchId) return false;
      if (semesterId && sub.semester_id !== semesterId) return false;
      return true;
    });
  }, [subjects, branchId, semesterId]);

  const handleYearChange = (val: string) => {
    setAcademicYearId(val);
    setSemesterId('');
    setSubjectId('');
  };

  const handleBranchChange = (val: string) => {
    setBranchId(val);
    setSubjectId('');
  };

  const handleSemesterChange = (val: string) => {
    setSemesterId(val);
    setSubjectId('');
  };

  const handleFileChange = (selected: File | null) => {
    setErrorMsg(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setErrorMsg(
        'Unsupported file type. Please upload JPG, PNG, WebP, or PDF.'
      );
      return;
    }
    if (selected.size > MAX_SIZE_BYTES) {
      setErrorMsg('File exceeds the 10 MB size limit.');
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!academicYearId || !branchId || !semesterId || !subjectId) {
      setErrorMsg('Please select Year, Branch, Semester, and Subject.');
      return;
    }

    if (!file) {
      setErrorMsg('Please attach a question paper file (JPG, PNG, WebP, or PDF).');
      return;
    }
    if (!confirmed) {
      setErrorMsg(
        'Please confirm that this submission is relevant and you have the right to share it.'
      );
      return;
    }

    setSubmitting(true);
    setUploadProgress(25);

    try {
      // Clean mock submission service for frontend development before backend integration
      if (mockMode) {
        await new Promise((r) => setTimeout(r, 350));
        setUploadProgress(70);
        await new Promise((r) => setTimeout(r, 350));
        setUploadProgress(100);
        const refId = generateMockReferenceId();
        setSubmittedRefId(refId);
        toast.success('Contribution submitted for review!');
        return;
      }

      const formData = new FormData();
      formData.append('contributorName', contributorName);
      formData.append('contributorEmail', contributorEmail);
      formData.append('academicYearId', academicYearId);
      formData.append('branchId', branchId);
      formData.append('semesterId', semesterId);
      formData.append('subjectId', subjectId);
      formData.append('examinationTypeId', examinationTypeId);
      formData.append('examYear', examYear);
      formData.append('examSession', examSession);
      formData.append('paperTitle', paperTitle);
      formData.append('notes', notes);
      formData.append('confirmed', String(confirmed));
      formData.append('file', file);

      setUploadProgress(55);

      const res = await fetch('/api/contributions', {
        method: 'POST',
        body: formData,
      });

      setUploadProgress(90);
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Submission failed. Please review your inputs.');
        toast.error(data.error || 'Submission failed');
        setSubmitting(false);
        setUploadProgress(0);
        return;
      }

      setUploadProgress(100);
      setSubmittedRefId(data.referenceId);
      toast.success('Question paper submitted for review!');
    } catch {
      setErrorMsg('Network error while uploading. Please try again.');
      toast.error('Network error while uploading');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRefId) {
    return (
      <div className="nb-card bg-[#A7E8BD] p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white border-2 border-[#171717] rounded-md shadow-[3px_3px_0px_0px_#171717] flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-[#171717]" />
          </div>
          <div>
            <span className="nb-badge bg-white mb-1">Queued for Review</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl">
              Thank You for Contributing!
            </h2>
          </div>
        </div>

        <p className="text-sm sm:text-base font-medium leading-relaxed">
          Your question paper has been received and queued for{' '}
          <strong>Admin Approval</strong>. It will be published once verified.
        </p>

        <div className="nb-card bg-white p-5 space-y-3">
          <p className="text-xs font-heading font-bold uppercase tracking-wider text-[#525252]">
            Your Contribution Reference ID
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <code className="font-heading font-bold text-2xl tracking-wider">
              {submittedRefId}
            </code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(submittedRefId);
                toast.success('Reference ID copied!');
              }}
              className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs"
            >
              <Copy className="w-4 h-4" /> Copy Reference ID
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/" className="nb-btn bg-white px-5 py-2.5 text-sm">
            Back to Library <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmittedRefId(null);
              setFile(null);
              setPaperTitle('');
              setNotes('');
              setConfirmed(false);
              setUploadProgress(0);
            }}
            className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm"
          >
            Submit Another Paper
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="nb-card bg-white p-6 sm:p-8 space-y-6">
      {errorMsg && (
        <div className="nb-card bg-[#FF9B9B] p-4 flex items-start gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Contributor Details (Optional) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Contributor Name{' '}
            <span className="text-[#525252] font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            value={contributorName}
            onChange={(e) => setContributorName(e.target.value)}
            placeholder="e.g. Aarav Sharma"
            className="nb-input"
            maxLength={100}
          />
        </div>

        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Contributor Email{' '}
            <span className="text-[#525252] font-normal">(Optional)</span>
          </label>
          <input
            type="email"
            value={contributorEmail}
            onChange={(e) => setContributorEmail(e.target.value)}
            placeholder="you@example.com"
            className="nb-input"
            maxLength={150}
          />
        </div>
      </div>

      {/* Academic Hierarchy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Academic Year <span className="text-red-600">*</span>
          </label>
          <select
            required
            value={academicYearId}
            onChange={(e) => handleYearChange(e.target.value)}
            className="nb-input"
          >
            <option value="">Select Academic Year</option>
            {years.map((y) => (
              <option key={y.id} value={y.id}>
                {y.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Branch <span className="text-red-600">*</span>
          </label>
          <select
            required
            value={branchId}
            onChange={(e) => handleBranchChange(e.target.value)}
            className="nb-input"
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
          <label className="block font-heading font-bold text-sm mb-1.5">
            Semester <span className="text-red-600">*</span>
          </label>
          <select
            required
            value={semesterId}
            onChange={(e) => handleSemesterChange(e.target.value)}
            className="nb-input"
          >
            <option value="">Select Semester</option>
            {filteredSemesters.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.verification_status === 'pending_verification'
                  ? ' (Pending Verification)'
                  : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Subject <span className="text-red-600">*</span>
          </label>
          <select
            required
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="nb-input"
          >
            <option value="">
              {filteredSubjects.length === 0
                ? 'No verified subjects for selection'
                : 'Select Subject'}
            </option>
            {filteredSubjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.subject_code} — {sub.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Exam Details */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Examination Type <span className="text-red-600">*</span>
          </label>
          <select
            required
            value={examinationTypeId}
            onChange={(e) => setExaminationTypeId(e.target.value)}
            className="nb-input"
          >
            {examTypes.map((et) => (
              <option key={et.id} value={et.id}>
                {et.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Exam Year <span className="text-red-600">*</span>
          </label>
          <input
            type="number"
            required
            min={2005}
            max={new Date().getFullYear() + 1}
            value={examYear}
            onChange={(e) => setExamYear(e.target.value)}
            className="nb-input"
          />
        </div>

        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Exam Session{' '}
            <span className="text-[#525252] font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            value={examSession}
            onChange={(e) => setExamSession(e.target.value)}
            placeholder="e.g. Nov-Dec / May-June"
            className="nb-input"
            maxLength={60}
          />
        </div>
      </div>

      <div>
        <label className="block font-heading font-bold text-sm mb-1.5">
          Paper Title{' '}
          <span className="text-[#525252] font-normal">(Optional)</span>
        </label>
        <input
          type="text"
          value={paperTitle}
          onChange={(e) => setPaperTitle(e.target.value)}
          placeholder="e.g. CS405 Operating Systems Mid Sem 1 (2025)"
          className="nb-input"
          maxLength={160}
        />
      </div>

      {/* File Upload + Live Preview */}
      <div className="space-y-3">
        <label className="block font-heading font-bold text-sm">
          Upload Question Paper (JPG, PNG, WebP, or PDF — Max 10 MB){' '}
          <span className="text-red-600">*</span>
        </label>
        <div className="border-2 border-dashed border-[#171717] rounded-md p-5 bg-[#F7F6F2] text-center space-y-3">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-2 file:border-[#171717] file:font-heading file:font-bold file:bg-[#FFD43B] file:text-[#171717] hover:file:bg-[#FFD43B]/80 cursor-pointer"
          />

          {file && (
            <div className="nb-card bg-white p-3 space-y-3 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {filePreviewUrl && file.type.startsWith('image/') ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={filePreviewUrl}
                      alt="Selected paper preview"
                      className="w-20 h-20 object-cover border-2 border-[#171717] rounded shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-[#FFD43B] border-2 border-[#171717] rounded flex flex-col items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                      <span className="text-[9px] font-heading font-bold">
                        PDF
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-sm truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-[#525252]">
                      {file.type || 'document'} • {formatBytes(file.size)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="nb-btn bg-[#FF9B9B] px-3 py-1.5 text-xs shrink-0 self-start sm:self-center"
                  aria-label="Remove selected file"
                >
                  <X className="w-3.5 h-3.5" /> Remove
                </button>
              </div>

              {filePreviewUrl && file.type === 'application/pdf' && (
                <iframe
                  src={filePreviewUrl}
                  title="Selected PDF preview"
                  className="w-full h-64 border-2 border-[#171717] rounded bg-white"
                />
              )}
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block font-heading font-bold text-sm mb-1.5">
          Additional Notes{' '}
          <span className="text-[#525252] font-normal">(Optional)</span>
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any helpful context (e.g. scheme version, elective name, missing page note)"
          className="nb-input"
          maxLength={500}
        />
      </div>

      {/* Confirmation Checkbox */}
      <label className="flex items-start gap-3 p-4 bg-[#F7F6F2] border-2 border-[#171717] rounded-md cursor-pointer">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-1 w-4 h-4 accent-[#171717]"
          required
        />
        <span className="text-sm font-medium leading-snug">
          I confirm that this submission is relevant to the selected subject and
          that I have the right to share it.
        </span>
      </label>

      {submitting && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-heading font-bold">
            <span>Uploading securely...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-3 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
            <div
              className="h-full bg-[#FFD43B] transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="nb-btn bg-[#FFD43B] px-6 py-3.5 text-base w-full sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" /> Submitting Paper...
          </>
        ) : (
          <>
            <Upload className="w-5 h-5" /> Submit Question Paper
          </>
        )}
      </button>
    </form>
  );
}
