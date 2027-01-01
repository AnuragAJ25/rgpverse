import type { QuestionPaper } from '@/types/database';

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || '';

export interface PaperAnalyticsContext {
  subjectName?: string;
  subjectCode?: string;
  branch?: string;
  semester?: string;
  year?: string | number;
  midSem?: string;
}

type GtagParamValue = string | number | boolean | undefined;
type GtagParams = Record<string, GtagParamValue>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function isGaEnabled(): boolean {
  return Boolean(GA_MEASUREMENT_ID);
}

export function isExcludedAdminPath(pathname: string): boolean {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/sub-admin' ||
    pathname.startsWith('/sub-admin/')
  );
}

function cleanParams(params: GtagParams): Record<string, string | number | boolean> {
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export function extractFileName(filePath?: string | null): string | undefined {
  if (!filePath) return undefined;
  const parts = filePath.split('/');
  const last = parts[parts.length - 1]?.trim();
  return last || undefined;
}

export function buildPaperEventParams(
  paper: QuestionPaper,
  context?: PaperAnalyticsContext
): Record<string, string | number | boolean> {
  const subject = paper.subjects;
  const branch = subject?.branches;
  const semester = subject?.semesters;
  const examType = paper.examination_types;

  const branchValue =
    context?.branch || branch?.code || branch?.name || undefined;
  const semesterValue =
    context?.semester ||
    semester?.name ||
    (semester?.semester_number
      ? `Semester ${semester.semester_number}`
      : undefined);
  const yearValue =
    context?.year ??
    semester?.academic_years?.name ??
    paper.exam_year;
  const midSemValue = context?.midSem || examType?.name || undefined;

  return cleanParams({
    paper_id: paper.id,
    paper_name: paper.title,
    subject_name: context?.subjectName || subject?.name,
    subject_code: context?.subjectCode || subject?.subject_code,
    branch: branchValue,
    semester: semesterValue,
    year: yearValue,
    mid_sem: midSemValue,
    file_type: paper.file_type,
    file_name: extractFileName(paper.file_path),
  });
}

export function trackEvent(eventName: string, params?: GtagParams): void {
  if (!isGaEnabled()) return;
  if (typeof window === 'undefined') return;
  if (isExcludedAdminPath(window.location.pathname)) return;
  if (typeof window.gtag !== 'function') return;

  try {
    const cleaned = params ? cleanParams(params) : undefined;
    if (cleaned && Object.keys(cleaned).length > 0) {
      window.gtag('event', eventName, cleaned);
    } else {
      window.gtag('event', eventName);
    }
  } catch {
    // Analytics must never interrupt user navigation or document viewing
  }
}

export function trackPageView(
  pagePath: string,
  pageTitle?: string,
  pageLocation?: string
): void {
  if (isExcludedAdminPath(pagePath)) return;
  trackEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: pageLocation,
  });
}

export function trackPaperOpen(
  paper: QuestionPaper,
  context?: PaperAnalyticsContext
): void {
  trackEvent('paper_open', buildPaperEventParams(paper, context));
}

export function trackPaperView(
  paper: QuestionPaper,
  context?: PaperAnalyticsContext
): void {
  trackEvent('paper_view', buildPaperEventParams(paper, context));
}

export function trackPaperDownload(
  paper: QuestionPaper,
  context?: PaperAnalyticsContext
): void {
  trackEvent('paper_download', buildPaperEventParams(paper, context));
}
