'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronRight,
  GraduationCap,
  Cpu,
  Calendar,
  FileText,
  BookOpen,
  Eye,
  Download,
  Upload,
  X,
  ExternalLink,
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
import { formatBytes, getPublicPaperUrl } from '@/lib/utils';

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
}

export function PaperSelectorFlow({
  years,
  branches,
  semesters,
  examTypes,
  subjects,
  papers,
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
  const [previewPaper, setPreviewPaper] = useState<QuestionPaper | null>(null);

  const selectedYear = years.find((y) => y.id === selectedYearId) ?? null;
  const selectedBranch = branches.find((b) => b.id === selectedBranchId) ?? null;
  const selectedSemester =
    semesters.find((s) => s.id === selectedSemesterId) ?? null;
  const selectedExamType =
    examTypes.find((e) => e.id === selectedExamTypeId) ?? null;
  const selectedSubject =
    subjects.find((s) => s.id === selectedSubjectId) ?? null;

  // Semesters belonging to the selected academic year
  const availableSemesters = useMemo(() => {
    if (!selectedYearId) return [];
    return semesters.filter((s) => s.academic_year_id === selectedYearId);
  }, [semesters, selectedYearId]);

  // Verified subjects for the selected branch & semester (filtered by exam availability)
  const availableSubjects = useMemo(() => {
    if (!selectedBranchId || !selectedSemesterId) return [];
    return subjects.filter((sub) => {
      if (sub.branch_id !== selectedBranchId) return false;
      if (sub.semester_id !== selectedSemesterId) return false;
      if (selectedExamType?.code === 'mid_sem_1' && !sub.has_mid_sem_1)
        return false;
      if (selectedExamType?.code === 'mid_sem_2' && !sub.has_mid_sem_2)
        return false;
      return true;
    });
  }, [subjects, selectedBranchId, selectedSemesterId, selectedExamType]);

  // Detect whether multiple schemes exist in this branch + semester
  const hasMultipleSchemes = useMemo(() => {
    const schemeIds = new Set(availableSubjects.map((s) => s.scheme_id));
    return schemeIds.size > 1;
  }, [availableSubjects]);

  // Approved & published papers for selected subject & examination type
  const availablePapers = useMemo(() => {
    if (!selectedSubjectId || !selectedExamTypeId) return [];
    return papers.filter(
      (p) =>
        p.subject_id === selectedSubjectId &&
        p.examination_type_id === selectedExamTypeId
    );
  }, [papers, selectedSubjectId, selectedExamTypeId]);

  // Real paper count helper for Step 5 subject cards
  const getPaperCountForSubject = (subjectId: string) => {
    if (!selectedExamTypeId) return 0;
    return papers.filter(
      (p) =>
        p.subject_id === subjectId &&
        p.examination_type_id === selectedExamTypeId
    ).length;
  };

  const handleSelectYear = (yearId: string) => {
    if (yearId !== selectedYearId) {
      setSelectedYearId(yearId);
      setSelectedSemesterId(null);
      setSelectedSubjectId(null);
    }
    setStep(2);
  };

  const handleSelectBranch = (branchId: string) => {
    if (branchId !== selectedBranchId) {
      setSelectedBranchId(branchId);
      setSelectedSubjectId(null);
    }
    setStep(3);
  };

  const handleSelectSemester = (semesterId: string) => {
    if (semesterId !== selectedSemesterId) {
      setSelectedSemesterId(semesterId);
      setSelectedSubjectId(null);
    }
    setStep(4);
  };

  const handleSelectExamType = (examTypeId: string) => {
    if (examTypeId !== selectedExamTypeId) {
      setSelectedExamTypeId(examTypeId);
      setSelectedSubjectId(null);
    }
    setStep(5);
  };

  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setStep(6);
  };

  const handleBack = () => {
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
    setStep(1);
  };

  const contributeHref = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedSubject?.id) params.set('subject', selectedSubject.id);
    if (selectedExamType?.slug) params.set('exam', selectedExamType.slug);
    const qs = params.toString();
    return qs ? `/contribute?${qs}` : '/contribute';
  }, [selectedSubject, selectedExamType]);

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
                  {selectedExamType.name}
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
      <section className="nb-card bg-white p-5 sm:p-8 space-y-6">
        {/* Step 1: Select Academic Year */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <span className="nb-badge bg-[#FFD43B]">STEP 01</span>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                <GraduationCap className="w-7 h-7" strokeWidth={2.5} />
                <span>Select Academic Year</span>
              </h1>
              <p className="text-sm text-[#525252]">
                Choose your year to browse verified RGPV Mid-Sem question
                papers.
              </p>
            </div>

            {years.length === 0 ? (
              <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                <p className="font-heading font-bold text-base">
                  No academic years configured in the database yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {years.map((year) => {
                  const isSelected = selectedYearId === year.id;
                  const label = YEAR_LABELS[year.year_number] ?? year.name;
                  return (
                    <button
                      key={year.id}
                      type="button"
                      onClick={() => handleSelectYear(year.id)}
                      className={`nb-card nb-card-interactive p-5 text-left flex flex-col justify-between gap-4 cursor-pointer ${
                        isSelected ? 'bg-[#FFD43B]' : 'bg-[#FFD43B]/25 hover:bg-[#FFD43B]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-heading font-bold text-xs uppercase tracking-wider px-2 py-0.5 bg-white border-2 border-[#171717] rounded">
                          Year {year.year_number}
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4" strokeWidth={3} />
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
          <div className="space-y-6">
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

        {/* Step 4: Select Examination */}
        {step === 4 && selectedBranch && selectedSemester && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <span className="nb-badge bg-[#B8E0F5]">STEP 04</span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
                <FileText className="w-7 h-7" strokeWidth={2.5} />
                <span>Select Examination</span>
              </h2>
              <p className="text-sm text-[#525252]">
                {selectedBranch.code} • {selectedSemester.name}
              </p>
            </div>

            {examTypes.length === 0 ? (
              <div className="border-2 border-[#171717] rounded-md p-8 text-center bg-[#F7F6F2]">
                <p className="font-heading font-bold text-base">
                  No examination types configured.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {examTypes.map((exam, idx) => {
                  const isSelected = selectedExamTypeId === exam.id;
                  const cardColor =
                    idx === 0
                      ? isSelected
                        ? 'bg-[#FFD43B]'
                        : 'bg-[#FFD43B]/55 hover:bg-[#FFD43B]'
                      : isSelected
                        ? 'bg-[#B8E0F5]'
                        : 'bg-[#B8E0F5]/55 hover:bg-[#B8E0F5]';
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => handleSelectExamType(exam.id)}
                      className={`nb-card nb-card-interactive p-7 text-left flex items-center justify-between gap-4 cursor-pointer ${cardColor}`}
                    >
                      <div className="space-y-1.5">
                        <span className="inline-block font-heading font-bold text-xs uppercase px-2 py-0.5 bg-white border-2 border-[#171717] rounded">
                          {exam.code === 'mid_sem_1'
                            ? 'First Internal'
                            : 'Second Internal'}
                        </span>
                        <p className="font-heading font-bold text-2xl sm:text-3xl">
                          {exam.name}
                        </p>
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

        {/* Step 5: Select Subject */}
        {step === 5 &&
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
          selectedBranch &&
          selectedSemester &&
          selectedExamType &&
          selectedSubject && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <span className="nb-badge bg-[#B8E0F5]">STEP 06</span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl">
                  Available Question Papers
                </h2>
                <p className="text-sm text-[#525252]">
                  {selectedSubject.subject_code} — {selectedSubject.name} •{' '}
                  {selectedBranch.code} • {selectedSemester.name} •{' '}
                  {selectedExamType.name}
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
                      No approved {selectedExamType.name} papers are available
                      for {selectedSubject.name} ({selectedSubject.subject_code}
                      ) yet.
                    </p>
                  </div>
                  <Link
                    href={contributeHref}
                    className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm"
                  >
                    <Upload className="w-4 h-4" /> Contribute This Paper
                  </Link>
                </div>
              ) : (
                <div className="divide-y-2 divide-[#171717] border-2 border-[#171717] rounded-md overflow-hidden bg-white">
                  {availablePapers.map((paper) => {
                    const url = getPublicPaperUrl(paper.file_path);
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
                              {selectedSubject.name} • {selectedExamType.name} •{' '}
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
                            onClick={() => setPreviewPaper(paper)}
                            className="nb-btn bg-white px-3.5 py-2 text-xs flex-1 sm:flex-initial"
                          >
                            <Eye className="w-4 h-4" /> Preview
                          </button>
                          {paper.allow_download && url && (
                            <a
                              href={url}
                              download
                              target="_blank"
                              rel="noopener noreferrer"
                              className="nb-btn bg-[#FFD43B] px-3.5 py-2 text-xs flex-1 sm:flex-initial"
                            >
                              <Download className="w-4 h-4" /> Download{' '}
                              {isPdf ? 'PDF' : ''}
                            </a>
                          )}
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
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[#525252]">
          Only approved and published question papers are displayed.
        </p>
        <Link
          href={contributeHref}
          className="nb-btn bg-[#B8E0F5] px-4 py-2 text-xs sm:text-sm"
        >
          <Upload className="w-4 h-4" />
          <span>Contribute a Paper</span>
        </Link>
      </div>

      {/* Preview Lightbox Modal */}
      {previewPaper && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewPaper.title}
          onClick={() => setPreviewPaper(null)}
        >
          <div
            className="nb-card bg-white w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#FFD43B] border-b-2 border-[#171717] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-base truncate">
                  {previewPaper.title}
                </h3>
                <p className="text-xs font-medium text-[#171717]/80">
                  {selectedSubject?.name} • {selectedExamType?.name} •{' '}
                  {previewPaper.exam_year}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewPaper.allow_download && (
                  <a
                    href={getPublicPaperUrl(previewPaper.file_path)}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nb-btn bg-white px-3 py-1.5 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  className="nb-btn bg-white p-1.5"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#F7F6F2] p-4 flex items-center justify-center min-h-[55vh]">
              {previewPaper.file_type === 'application/pdf' ? (
                <div className="w-full h-[70vh] flex flex-col gap-3">
                  <iframe
                    src={`${getPublicPaperUrl(previewPaper.file_path)}#toolbar=${
                      previewPaper.allow_download ? 1 : 0
                    }`}
                    title={previewPaper.title}
                    className="w-full flex-1 border-2 border-[#171717] rounded bg-white"
                  />
                  {previewPaper.allow_download && (
                    <a
                      href={getPublicPaperUrl(previewPaper.file_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-heading font-bold self-end hover:underline"
                    >
                      Open PDF in new tab{' '}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getPublicPaperUrl(previewPaper.file_path)}
                  alt={previewPaper.title}
                  className="max-w-full max-h-[75vh] object-contain border-2 border-[#171717] rounded bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
