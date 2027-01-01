'use client';

import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  GraduationCap,
  Cpu,
  Calendar,
  FileText,
  BookOpen,
  Eye,
  Mail,
  AlertTriangle,
  Clock,
  Check,
  RotateCcw,
} from 'lucide-react';
import type {
  AcademicYear,
  Branch,
  ExaminationType,
  QuestionPaper,
  Semester,
  Subject,
} from '@/types/database';
import { formatBytes } from '@/lib/utils';
import { sortSubjectsByCode } from '@/lib/subject-sort';
import {
  resolveFirstYearSubjects,
  type ResolvedFirstYearSubject,
} from '@/lib/first-year';
import { ViewOnlyPaperModal } from '@/components/question-papers/ViewOnlyPaperModal';
import { ContributeEmailModal } from '@/components/contributions/ContributeEmailModal';
import {
  trackEvent,
  trackPaperOpen,
  type PaperAnalyticsContext,
} from '@/lib/analytics/ga4';

type StepNumber = 1 | 2 | 3 | 4 | 5 | 6;

const YEAR_LABELS: Record<number, string> = {
  1: 'First Year',
  2: 'Second Year',
  3: 'Third Year',
  4: 'Fourth Year',
};

interface PaperSelectorFlowProps {
  years: AcademicYear[];
  branches: Branch[];
  semesters: Semester[];
  examTypes: ExaminationType[];
  subjects: Subject[];
  papers: QuestionPaper[];
  loadError?: string | null;
  failedTables?: string[];
}

export function PaperSelectorFlow({
  years,
  branches,
  semesters,
  examTypes,
  subjects,
  papers,
  loadError = null,
  failedTables = [],
}: PaperSelectorFlowProps) {
  const [step, setStep] = useState<StepNumber>(1);
  const [selectedYearId, setSelectedYearId] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [selectedSemesterId, setSelectedSemesterId] = useState<string | null>(
    null
  );
  const [selectedExamTypeId, setSelectedExamTypeId] = useState<string | null>(
    null
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(
    null
  );
  const [firstYearGroupFilter, setFirstYearGroupFilter] = useState<
    'all' | 'group_a' | 'group_b'
  >('all');
  const [previewPaper, setPreviewPaper] = useState<QuestionPaper | null>(null);
  const [showContributeModal, setShowContributeModal] = useState(false);

  const selectedYear = years.find((y) => y.id === selectedYearId) ?? null;
  const isFirstYear = selectedYear?.year_number === 1;
  const selectedBranch = branches.find((b) => b.id === selectedBranchId) ?? null;
  const selectedSemester =
    semesters.find((s) => s.id === selectedSemesterId) ?? null;
  const selectedExamType =
    examTypes.find((e) => e.id === selectedExamTypeId) ?? null;
  const isFourthYear =
    selectedYear?.year_number === 4 ||
    selectedSemester?.semester_number === 7 ||
    selectedSemester?.semester_number === 8;
  const displayedExamLabel = isFourthYear
    ? 'Mid Sem'
    : (selectedExamType?.name ?? '');

  // First Year resolved Group A / Group B subjects
  const firstYearSemesterIds = useMemo(() => {
    const y1 = years.find((y) => y.year_number === 1);
    if (!y1) return new Set<string>();
    return new Set(
      semesters
        .filter((s) => s.academic_year_id === y1.id)
        .map((s) => s.id)
    );
  }, [years, semesters]);

  const firstYearSubjects = useMemo(
    () => resolveFirstYearSubjects(subjects, firstYearSemesterIds),
    [subjects, firstYearSemesterIds]
  );

  const selectedFirstYearEntry: ResolvedFirstYearSubject | null = useMemo(() => {
    if (!isFirstYear || !selectedSubjectId) return null;
    return (
      firstYearSubjects.find((item) => item.subject.id === selectedSubjectId) ??
      null
    );
  }, [isFirstYear, selectedSubjectId, firstYearSubjects]);

  const selectedSubject =
    selectedFirstYearEntry?.subject ??
    subjects.find((s) => s.id === selectedSubjectId) ??
    null;

  // Semesters belonging to the selected academic year
  const availableSemesters = useMemo(() => {
    if (!selectedYearId) return [];
    return semesters.filter((s) => s.academic_year_id === selectedYearId);
  }, [semesters, selectedYearId]);

  // Verified subjects for the selected branch & semester (filtered by exam availability & sorted numerically by code)
  const availableSubjects = useMemo(() => {
    if (!selectedBranchId || !selectedSemesterId) return [];
    const filtered = subjects.filter((sub) => {
      if (sub.branch_id !== selectedBranchId) return false;
      if (sub.semester_id !== selectedSemesterId) return false;
      if (isFourthYear) return sub.has_mid_sem_1 || sub.has_mid_sem_2;
      if (selectedExamType?.code === 'mid_sem_1' && !sub.has_mid_sem_1)
        return false;
      if (selectedExamType?.code === 'mid_sem_2' && !sub.has_mid_sem_2)
        return false;
      return true;
    });
    return sortSubjectsByCode(filtered);
  }, [subjects, selectedBranchId, selectedSemesterId, selectedExamType, isFourthYear]);

  // Detect whether multiple schemes exist in this branch + semester
  const hasMultipleSchemes = useMemo(() => {
    const schemeIds = new Set(availableSubjects.map((s) => s.scheme_id));
    return schemeIds.size > 1;
  }, [availableSubjects]);

  // Approved & published papers for selected subject & examination type
  const availablePapers = useMemo(() => {
    if (!selectedSubjectId || !selectedExamTypeId) return [];
    const targetSubjectIds = selectedFirstYearEntry
      ? new Set(selectedFirstYearEntry.allSubjectIds)
      : new Set([selectedSubjectId]);

    if (isFourthYear) {
      return papers.filter((p) => targetSubjectIds.has(p.subject_id));
    }

    return papers.filter(
      (p) =>
        targetSubjectIds.has(p.subject_id) &&
        p.examination_type_id === selectedExamTypeId
    );
  }, [papers, selectedSubjectId, selectedExamTypeId, selectedFirstYearEntry, isFourthYear]);

  // Real paper count helper for Step 5 subject cards
  const getPaperCountForSubject = (subjectId: string) => {
    if (!selectedExamTypeId) return 0;
    if (isFourthYear) {
      return papers.filter((p) => p.subject_id === subjectId).length;
    }
    return papers.filter(
      (p) =>
        p.subject_id === subjectId &&
        p.examination_type_id === selectedExamTypeId
    ).length;
  };

  const getFirstYearTotalPaperCount = (entry: ResolvedFirstYearSubject) => {
    const idSet = new Set(entry.allSubjectIds);
    return papers.filter((p) => idSet.has(p.subject_id)).length;
  };

  const getFirstYearExamPaperCount = (
    entry: ResolvedFirstYearSubject,
    examTypeId: string
  ) => {
    const idSet = new Set(entry.allSubjectIds);
    return papers.filter(
      (p) => idSet.has(p.subject_id) && p.examination_type_id === examTypeId
    ).length;
  };

  const handleSelectYear = (yearId: string) => {
    const targetYear = years.find((y) => y.id === yearId);
    trackEvent('academic_navigation', {
      step: 'year',
      year: targetYear?.name,
    });
    if (yearId !== selectedYearId) {
      setSelectedYearId(yearId);
      setSelectedBranchId(null);
      setSelectedSemesterId(null);
      setSelectedExamTypeId(null);
      setSelectedSubjectId(null);
      setFirstYearGroupFilter('all');
    }
    if (targetYear?.year_number === 1) {
      // First Year skips Branch & Semester and goes directly to Group A / Group B Subjects
      setStep(5);
    } else {
      setStep(2);
    }
  };

  const handleSelectBranch = (branchId: string) => {
    const targetBranch = branches.find((b) => b.id === branchId);
    trackEvent('academic_navigation', {
      step: 'branch',
      year: selectedYear?.name,
      branch: targetBranch?.code || targetBranch?.name,
    });
    if (branchId !== selectedBranchId) {
      setSelectedBranchId(branchId);
      setSelectedSubjectId(null);
    }
    setStep(3);
  };

  const handleSelectSemester = (semesterId: string) => {
    const targetSemester = semesters.find((s) => s.id === semesterId);
    trackEvent('academic_navigation', {
      step: 'semester',
      year: selectedYear?.name,
      branch: selectedBranch?.code || selectedBranch?.name,
      semester: targetSemester?.name,
    });
    if (semesterId !== selectedSemesterId) {
      setSelectedSemesterId(semesterId);
      setSelectedSubjectId(null);
    }
    setStep(4);
  };

  const handleSelectExamType = (examTypeId: string) => {
    const targetExamType = examTypes.find((e) => e.id === examTypeId);
    trackEvent('academic_navigation', {
      step: 'exam_type',
      year: selectedYear?.name,
      branch: selectedBranch?.code || selectedBranch?.name,
      semester: selectedSemester?.name,
      mid_sem: targetExamType?.name,
      subject_code: selectedSubject?.subject_code,
      subject_name: selectedSubject?.name,
    });
    if (isFirstYear) {
      setSelectedExamTypeId(examTypeId);
      setStep(6);
      return;
    }
    if (examTypeId !== selectedExamTypeId) {
      setSelectedExamTypeId(examTypeId);
      setSelectedSubjectId(null);
    }
    setStep(5);
  };

  const handleSelectSubject = (subjectId: string) => {
    const targetSubject =
      firstYearSubjects.find((item) => item.subject.id === subjectId)?.subject ??
      subjects.find((s) => s.id === subjectId);
    trackEvent('academic_navigation', {
      step: 'subject',
      year: selectedYear?.name,
      branch: selectedBranch?.code || selectedBranch?.name,
      semester: selectedSemester?.name,
      mid_sem: selectedExamType?.name,
      subject_code: targetSubject?.subject_code,
      subject_name: targetSubject?.name,
    });
    setSelectedSubjectId(subjectId);
    if (isFirstYear) {
      // First Year flow: Subject -> Mid Sem 1 / Mid Sem 2
      setStep(4);
    } else {
      setStep(6);
    }
  };

  const handleBack = () => {
    if (isFirstYear) {
      if (step === 6) {
        setStep(4);
      } else if (step === 4) {
        setStep(5);
      } else if (step === 5) {
        setStep(1);
      }
      return;
    }
    if (step > 1) {
      setStep((step - 1) as StepNumber);
    }
  };

  const handleReset = () => {
    setSelectedYearId(null);
    setSelectedBranchId(null);
    setSelectedSemesterId(null);
    setSelectedExamTypeId(null);
    setSelectedSubjectId(null);
    setFirstYearGroupFilter('all');
    setStep(1);
  };

  return (
    <div className="space-y-6">
      {/* Progress & Breadcrumb Bar */}
      {(step > 1 || selectedYear) && (
        <div className="nb-card bg-white p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Selection breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm"
          >
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                step === 1
                  ? 'bg-[#FFD43B]'
                  : 'bg-[#F7F6F2] hover:bg-[#FFD43B]/60'
              }`}
            >
              {selectedYear
                ? YEAR_LABELS[selectedYear.year_number] ?? selectedYear.name
                : 'Year'}
            </button>

            {isFirstYear ? (
              <>
                <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                    step === 5
                      ? 'bg-[#FFD43B]'
                      : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                  }`}
                >
                  Group A / Group B
                </button>

                {selectedSubject && (
                  <>
                    <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                        step === 4
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                      }`}
                    >
                      {selectedSubject.subject_code}
                    </button>
                  </>
                )}

                {selectedExamType && (
                  <>
                    <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setStep(6)}
                      className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                        step === 6
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                      }`}
                    >
                      {displayedExamLabel}
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                {selectedBranch && (
                  <>
                    <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                        step === 2
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                      }`}
                    >
                      {selectedBranch.code}
                    </button>
                  </>
                )}

                {selectedSemester && (
                  <>
                    <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                        step === 3
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                      }`}
                    >
                      {selectedSemester.name}
                    </button>
                  </>
                )}

                {selectedExamType && (
                  <>
                    <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                        step === 4
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                      }`}
                    >
                      {displayedExamLabel}
                    </button>
                  </>
                )}

                {selectedSubject && (
                  <>
                    <ChevronRight className="w-4 h-4 text-[#525252] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className={`px-2.5 py-1 border-2 border-[#171717] rounded font-heading font-bold transition-colors cursor-pointer ${
                        step === 5 || step === 6
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]'
                      }`}
                    >
                      {selectedSubject.subject_code}
                    </button>
                  </>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="nb-btn bg-white px-3 py-1.5 text-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="nb-btn bg-[#F7F6F2] px-3 py-1.5 text-xs"
              aria-label="Reset selections"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      )}

      {/* Main Step Card */}
      <section className="nb-card bg-white p-5 sm:p-8 space-y-6 nb-animate-fade-up">
        {/* Step 1: Select Academic Year */}
        {step === 1 && (
          <div key="step-1" className="space-y-6 nb-animate-step">
            <div className="space-y-1.5">
              <span
                className="nb-badge bg-[#FFD43B] nb-stagger-card"
                style={{ animationDelay: '40ms' }}
              >
                STEP 01
              </span>
              <h2
                className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5 nb-stagger-card"
                style={{ animationDelay: '90ms' }}
              >
                <GraduationCap className="w-7 h-7" strokeWidth={2.5} />
                <span>Select Academic Year</span>
              </h2>
              <p
                className="text-sm text-[#525252] nb-stagger-card"
                style={{ animationDelay: '130ms' }}
              >
                Choose your year to browse verified RGPV Mid-Sem question
                papers.
              </p>
            </div>

            {loadError ? (
              <div className="nb-card bg-[#FF9B9B] p-6 space-y-2.5 text-left">
                <div className="flex items-center gap-2 font-heading font-bold text-lg">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>Unable to Load Repository Data from Supabase</span>
                </div>
                <p className="text-sm font-medium">
                  The database returned an error while fetching public data:
                </p>
                <code className="block bg-white border-2 border-[#171717] rounded p-2.5 text-xs font-mono break-all">
                  {loadError}
                </code>
                {failedTables.length > 0 && (
                  <p className="text-xs font-medium">
                    Affected tables: <strong>{failedTables.join(', ')}</strong>
                  </p>
                )}
                {loadError.includes('42501') && (
                  <p className="text-xs leading-relaxed">
                    <strong>Hint (PostgreSQL 42501):</strong> RLS SELECT policies
                    are present, but the <code>anon</code> role may be missing
                    table-level <code>GRANT SELECT</code> privileges on these
                    tables.
                  </p>
                )}
              </div>
            ) : years.length === 0 ? (
              <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                <p className="font-heading font-bold text-base">
                  No academic years configured in the database yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {years.map((year, idx) => {
                  const isSelected = selectedYearId === year.id;
                  const label = YEAR_LABELS[year.year_number] ?? year.name;
                  return (
                    <button
                      key={year.id}
                      type="button"
                      onClick={() => handleSelectYear(year.id)}
                      style={{ animationDelay: `${160 + idx * 65}ms` }}
                      className={`group nb-card nb-card-interactive nb-stagger-card p-5 text-left flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] focus-visible:ring-offset-2 ${
                        isSelected
                          ? 'bg-[#FFD43B] ring-2 ring-[#171717]'
                          : 'bg-[#FFD43B]/25 hover:bg-[#FFD43B]/75'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-heading font-bold text-xs uppercase tracking-wider px-2 py-0.5 bg-white border-2 border-[#171717] rounded transition-transform duration-200 group-hover:-rotate-1">
                          Year {year.year_number}
                        </span>
                        {isSelected ? (
                          <Check className="w-4 h-4" strokeWidth={3} />
                        ) : (
                          <ChevronRight
                            className="w-4 h-4 text-[#171717]/70 transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:text-[#171717]"
                            strokeWidth={2.5}
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-heading font-bold text-xl">{label}</p>
                        <p className="text-xs font-medium text-[#171717]/75 mt-1">
                          Sem {year.year_number * 2 - 1} &amp; Sem{' '}
                          {year.year_number * 2}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Branch */}
        {step === 2 && selectedYear && (
          <div key="step-2" className="space-y-6 nb-animate-step">
            <div className="space-y-1.5">
              <span className="nb-badge bg-[#B8E0F5]">STEP 02</span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                <Cpu className="w-7 h-7" strokeWidth={2.5} />
                <span>Select Branch</span>
              </h2>
              <p className="text-sm text-[#525252]">
                {YEAR_LABELS[selectedYear.year_number] ?? selectedYear.name} —
                Choose your engineering branch.
              </p>
            </div>

            {branches.length === 0 ? (
              <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                <p className="font-heading font-bold text-base">
                  No active branches found.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {branches.map((branch) => {
                  const isSelected = selectedBranchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => handleSelectBranch(branch.id)}
                      className={`nb-card nb-card-interactive p-4 text-left flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#B8E0F5]'
                          : 'bg-[#F7F6F2] hover:bg-[#B8E0F5]/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="inline-block font-heading font-bold text-xs px-2 py-0.5 bg-white border-2 border-[#171717] rounded mb-1.5">
                          {branch.code}
                        </span>
                        <p className="font-heading font-bold text-sm leading-snug">
                          {branch.name}
                        </p>
                      </div>
                      {isSelected ? (
                        <Check className="w-5 h-5 shrink-0" strokeWidth={3} />
                      ) : (
                        <ChevronRight className="w-5 h-5 shrink-0 text-[#525252]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Select Semester */}
        {step === 3 && selectedYear && selectedBranch && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <span className="nb-badge bg-[#FFD43B]">STEP 03</span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                <Calendar className="w-7 h-7" strokeWidth={2.5} />
                <span>Select Semester</span>
              </h2>
              <p className="text-sm text-[#525252]">
                {YEAR_LABELS[selectedYear.year_number] ?? selectedYear.name} •{' '}
                {selectedBranch.code}
              </p>
            </div>

            {availableSemesters.length === 0 ? (
              <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                <p className="font-heading font-bold text-base">
                  No semesters available for this year.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {availableSemesters.map((semester) => {
                  const isSelected = selectedSemesterId === semester.id;
                  const isPending =
                    semester.verification_status === 'pending_verification';
                  return (
                    <button
                      key={semester.id}
                      type="button"
                      onClick={() => handleSelectSemester(semester.id)}
                      className={`nb-card nb-card-interactive p-6 text-left flex items-center justify-between gap-4 cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFD43B]'
                          : 'bg-[#F7F6F2] hover:bg-[#FFD43B]/60'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <p className="font-heading font-bold text-2xl">
                          {semester.name}
                        </p>
                        {isPending ? (
                          <span className="nb-badge bg-white">
                            <Clock className="w-3 h-3" /> Pending Verification
                          </span>
                        ) : (
                          <p className="text-xs font-medium text-[#525252]">
                            View Mid Sem 1 &amp; Mid Sem 2 papers
                          </p>
                        )}
                      </div>
                      {isSelected ? (
                        <Check className="w-6 h-6 shrink-0" strokeWidth={3} />
                      ) : (
                        <ChevronRight className="w-6 h-6 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Select Examination (First Year: after Subject | Years 2-4: after Semester) */}
        {step === 4 &&
          ((isFirstYear && selectedSubject) ||
            (!isFirstYear && selectedBranch && selectedSemester)) && (
            <div key="step-4" className="space-y-6 nb-animate-step">
              <div className="space-y-1.5">
                <span className="nb-badge bg-[#B8E0F5]">
                  {isFirstYear ? 'STEP 03' : 'STEP 04'}
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                  <FileText className="w-7 h-7" strokeWidth={2.5} />
                  <span>Select Examination</span>
                </h2>
                <p className="text-sm text-[#525252]">
                  {isFirstYear && selectedSubject
                    ? `First Year • ${selectedSubject.subject_code} — ${selectedSubject.name}`
                    : `${selectedBranch?.code} • ${selectedSemester?.name}`}
                </p>
              </div>

              {examTypes.length === 0 ? (
                <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                  <p className="font-heading font-bold text-base">
                    No examination types configured.
                  </p>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 ${
                    isFourthYear ? '' : 'sm:grid-cols-2'
                  } gap-4`}
                >
                  {(isFourthYear ? examTypes.slice(0, 1) : examTypes).map(
                    (exam, idx) => {
                      const isSelected = selectedExamTypeId === exam.id;
                      const cardColor =
                        idx === 0
                          ? isSelected
                            ? 'bg-[#FFD43B]'
                            : 'bg-[#FFD43B]/55 hover:bg-[#FFD43B]'
                          : isSelected
                            ? 'bg-[#B8E0F5]'
                            : 'bg-[#B8E0F5]/55 hover:bg-[#B8E0F5]';
                      const examCount =
                        isFirstYear && selectedFirstYearEntry
                          ? getFirstYearExamPaperCount(
                              selectedFirstYearEntry,
                              exam.id
                            )
                          : null;
                      return (
                        <button
                          key={exam.id}
                          type="button"
                          onClick={() => handleSelectExamType(exam.id)}
                          className={`nb-card nb-card-interactive p-7 text-left flex items-center justify-between gap-4 cursor-pointer ${cardColor}`}
                        >
                          <div className="space-y-1.5">
                            <span className="inline-block font-heading font-bold text-xs uppercase px-2 py-0.5 bg-white border-2 border-[#171717] rounded">
                              {isFourthYear
                                ? 'Mid-Sem Examination'
                                : exam.code === 'mid_sem_1'
                                  ? 'First Internal'
                                  : 'Second Internal'}
                            </span>
                            <p className="font-heading font-bold text-2xl sm:text-3xl">
                              {isFourthYear ? 'Mid Sem' : exam.name}
                            </p>
                            {examCount !== null && (
                              <p className="text-xs font-heading font-bold text-[#171717]/80">
                                {examCount}{' '}
                                {examCount === 1 ? 'Paper' : 'Papers'} Available
                              </p>
                            )}
                          </div>
                          {isSelected ? (
                            <Check className="w-6 h-6 shrink-0" strokeWidth={3} />
                          ) : (
                            <ChevronRight className="w-6 h-6 shrink-0" />
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              )}
            </div>
          )}

        {/* Step 5 (First Year): Group A / Group B Subjects */}
        {step === 5 && isFirstYear && (
          <div key="step-5-fy" className="space-y-6 nb-animate-step">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="nb-badge bg-[#FFD43B]">STEP 02</span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                  <BookOpen className="w-7 h-7" strokeWidth={2.5} />
                  <span>Select First Year Subject</span>
                </h2>
                <p className="text-sm text-[#525252]">
                  First Year subjects are organized into Group A and Group B
                  common schemes.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['all', 'All (10)'],
                    ['group_a', 'Group A (5)'],
                    ['group_b', 'Group B (5)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFirstYearGroupFilter(key)}
                    className={`nb-btn px-3 py-1.5 text-xs ${
                      firstYearGroupFilter === key
                        ? 'bg-[#FFD43B]'
                        : 'bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {firstYearSubjects.length === 0 ? (
              <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                <p className="font-heading font-bold text-base">
                  No First Year subjects configured yet.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {(['group_a', 'group_b'] as const)
                  .filter(
                    (grp) =>
                      firstYearGroupFilter === 'all' ||
                      firstYearGroupFilter === grp
                  )
                  .map((grp) => {
                    const groupItems = firstYearSubjects.filter(
                      (item) => item.slot.group === grp
                    );
                    const isGroupA = grp === 'group_a';
                    return (
                      <div key={grp} className="space-y-3.5">
                        <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`nb-badge ${
                                isGroupA ? 'bg-[#FFD43B]' : 'bg-[#B8E0F5]'
                              }`}
                            >
                              {isGroupA ? 'Group A' : 'Group B'}
                            </span>
                            <h3 className="font-heading font-bold text-lg">
                              {isGroupA
                                ? 'Group A Subjects'
                                : 'Group B Subjects'}
                            </h3>
                          </div>
                          <span className="text-xs font-heading font-bold text-[#525252]">
                            {groupItems.length} Subjects
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {groupItems.map((entry, idx) => {
                            const { subject, slot } = entry;
                            const count = getFirstYearTotalPaperCount(entry);
                            const isSelected = selectedSubjectId === subject.id;
                            return (
                              <button
                                key={subject.id}
                                type="button"
                                onClick={() => handleSelectSubject(subject.id)}
                                style={{ animationDelay: `${idx * 45}ms` }}
                                className={`group nb-card nb-card-interactive nb-stagger-card p-5 text-left flex flex-col justify-between gap-4 cursor-pointer ${
                                  isSelected
                                    ? isGroupA
                                      ? 'bg-[#FFD43B]'
                                      : 'bg-[#B8E0F5]'
                                    : 'bg-[#F7F6F2] hover:bg-white'
                                }`}
                              >
                                <div className="space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span
                                      className={`nb-badge ${
                                        isGroupA
                                          ? 'bg-[#FFD43B]'
                                          : 'bg-[#B8E0F5]'
                                      }`}
                                    >
                                      {slot.code}
                                    </span>
                                    <span className="nb-badge bg-white">
                                      {slot.categoryCode}
                                    </span>
                                  </div>
                                  <h4 className="font-heading font-bold text-base leading-snug">
                                    {slot.name}
                                  </h4>
                                </div>

                                <div className="pt-3 border-t-2 border-[#171717] flex items-center justify-between text-xs font-heading font-bold">
                                  <span>
                                    {count}{' '}
                                    {count === 1 ? 'Paper' : 'Papers'} Available
                                  </span>
                                  <ChevronRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* Step 5 (Years 2–4): Select Subject */}
        {step === 5 &&
          !isFirstYear &&
          selectedBranch &&
          selectedSemester &&
          selectedExamType && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <span className="nb-badge bg-[#FFD43B]">STEP 05</span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                  <BookOpen className="w-7 h-7" strokeWidth={2.5} />
                  <span>Select Subject</span>
                </h2>
                <p className="text-sm text-[#525252]">
                  {selectedBranch.code} • {selectedSemester.name} •{' '}
                  {selectedExamType.name}
                </p>
              </div>

              {selectedSemester.verification_status === 'pending_verification' ||
              availableSubjects.length === 0 ? (
                <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2] space-y-3">
                  <Clock className="w-10 h-10 mx-auto text-[#525252]" />
                  <h3 className="font-heading font-bold text-lg">
                    No Verified Subjects Available Yet
                  </h3>
                  <p className="text-sm text-[#525252] max-w-md mx-auto">
                    {selectedSemester.notes ||
                      `The RGPV scheme mapping for ${selectedBranch.code} ${selectedSemester.name} is pending verification by the administrator.`}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableSubjects.map((subject) => {
                    const count = getPaperCountForSubject(subject.id);
                    const isSelected = selectedSubjectId === subject.id;
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => handleSelectSubject(subject.id)}
                        className={`nb-card nb-card-interactive p-5 text-left flex flex-col justify-between gap-4 cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFD43B]'
                            : 'bg-[#F7F6F2] hover:bg-white'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="nb-badge bg-[#FFD43B]">
                              {subject.subject_code}
                            </span>
                            {hasMultipleSchemes &&
                              subject.schemes?.admission_year_label && (
                                <span className="nb-badge bg-[#B8E0F5]">
                                  {subject.schemes.admission_year_label}
                                </span>
                              )}
                          </div>
                          <h3 className="font-heading font-bold text-base leading-snug">
                            {subject.name}
                          </h3>
                        </div>

                        <div className="pt-3 border-t-2 border-[#171717] flex items-center justify-between text-xs font-heading font-bold">
                          <span>
                            {count} {count === 1 ? 'Paper' : 'Papers'} Available
                          </span>
                          <ChevronRight className="w-4 h-4 shrink-0" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        {/* Step 6: Available Question Papers */}
        {step === 6 &&
          selectedExamType &&
          selectedSubject &&
          (isFirstYear || (selectedBranch && selectedSemester)) && (
            <div key="step-6" className="space-y-6 nb-animate-step">
              <div className="space-y-1.5">
                <span className="nb-badge bg-[#B8E0F5]">
                  {isFirstYear ? 'STEP 04' : 'STEP 06'}
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl">
                  Available Question Papers
                </h2>
                <p className="text-sm text-[#525252]">
                  {selectedSubject.subject_code} — {selectedSubject.name} •{' '}
                  {isFirstYear
                    ? 'First Year'
                    : `${selectedBranch?.code} • ${selectedSemester?.name}`}{' '}
                  • {displayedExamLabel}
                </p>
              </div>

              {availablePapers.length === 0 ? (
                <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2] space-y-4">
                  <FileText className="w-10 h-10 mx-auto text-[#525252]" />
                  <div className="space-y-1">
                    <h3 className="font-heading font-bold text-lg">
                      No Question Papers Uploaded Yet
                    </h3>
                    <p className="text-sm text-[#525252] max-w-md mx-auto">
                      No approved {displayedExamLabel} papers are available
                      for {selectedSubject.name} ({selectedSubject.subject_code}
                      ) yet.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowContributeModal(true)}
                    className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm"
                  >
                    <Mail className="w-4 h-4" /> Contribute This Paper
                  </button>
                </div>
              ) : (
                <div className="divide-y-2 divide-[#171717] border-2 border-[#171717] rounded-md overflow-hidden bg-white">
                  {availablePapers.map((paper) => {
                    const isPdf = paper.file_type === 'application/pdf';
                    return (
                      <div
                        key={paper.id}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F6F2]/60 transition-colors"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-12 h-12 shrink-0 bg-[#FFD43B] border-2 border-[#171717] rounded flex items-center justify-center font-heading font-bold text-xs">
                            {isPdf ? 'PDF' : 'IMG'}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h3 className="font-heading font-bold text-base leading-snug">
                              {paper.title}
                            </h3>
                            <p className="text-xs text-[#525252] font-medium">
                              {selectedSubject.name} • {displayedExamLabel} •{' '}
                              {paper.exam_session
                                ? `${paper.exam_session} `
                                : ''}
                              {paper.exam_year} •{' '}
                              {formatBytes(paper.file_size_bytes)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const paperContext: PaperAnalyticsContext = {
                                subjectName: selectedSubject.name,
                                subjectCode: selectedSubject.subject_code,
                                branch:
                                  selectedBranch?.code ||
                                  selectedBranch?.name ||
                                  (isFirstYear ? 'First Year' : undefined),
                                semester:
                                  selectedSemester?.name ||
                                  selectedSubject.semesters?.name,
                                year: selectedYear?.name ?? paper.exam_year,
                                midSem: displayedExamLabel,
                              };
                              trackPaperOpen(paper, paperContext);
                              setPreviewPaper(paper);
                            }}
                            className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs flex-1 sm:flex-initial"
                          >
                            <Eye className="w-4 h-4" /> View Paper
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
      </section>

      {/* Minimal Contribute a Paper Button */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 pt-1 nb-animate-fade-up"
        style={{ animationDelay: '220ms' }}
      >
        <p className="text-xs text-[#525252]">
          Only approved and published question papers are displayed.
        </p>
        <button
          type="button"
          onClick={() => {
            trackEvent('contribution_modal_open', {
              subject_code: selectedSubject?.subject_code,
              subject_name: selectedSubject?.name,
              mid_sem: displayedExamLabel || undefined,
            });
            setShowContributeModal(true);
          }}
          className="group nb-btn bg-[#B8E0F5] hover:bg-[#FFD43B] px-4 py-2 text-xs sm:text-sm"
        >
          <Mail className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-y-0.5" />
          <span>Contribute a Paper</span>
        </button>
      </div>

      {/* Email Contribution Modal */}
      {showContributeModal && (
        <ContributeEmailModal
          contextSubject={
            selectedSubject
              ? `${selectedSubject.subject_code} ${selectedSubject.name}`
              : undefined
          }
          contextExam={displayedExamLabel || undefined}
          onClose={() => setShowContributeModal(false)}
        />
      )}

      {/* View-Only Preview Modal */}
      {previewPaper && (
        <ViewOnlyPaperModal
          paper={previewPaper}
          subtitle={
            selectedSubject && selectedExamType
              ? `${selectedSubject.name} • ${displayedExamLabel}`
              : undefined
          }
          analyticsContext={{
            subjectName: selectedSubject?.name,
            subjectCode: selectedSubject?.subject_code,
            branch:
              selectedBranch?.code ||
              selectedBranch?.name ||
              (isFirstYear ? 'First Year' : undefined),
            semester:
              selectedSemester?.name || selectedSubject?.semesters?.name,
            year: selectedYear?.name ?? previewPaper.exam_year,
            midSem: displayedExamLabel || undefined,
          }}
          onClose={() => setPreviewPaper(null)}
        />
      )}
    </div>
  );
}
