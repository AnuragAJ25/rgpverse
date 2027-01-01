import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { QuestionPaper } from '../src/types/database';

const SAMPLE_PAPER: QuestionPaper = {
  id: 'paper-123',
  subject_id: 'sub-456',
  examination_type_id: 'exam-1',
  title: 'Operating Systems Mid Sem 1 (2025)',
  exam_year: 2025,
  exam_session: 'Nov',
  file_path: 'cse/sem-4/os-midsem1-2025.pdf',
  file_type: 'application/pdf',
  file_size_bytes: 204800,
  allow_download: false,
  is_visible: true,
  is_archived: false,
  uploaded_by_admin_id: null,
  source_contribution_id: null,
  created_at: '2025-11-15T10:00:00Z',
  updated_at: '2025-11-15T10:00:00Z',
  examination_types: {
    id: 'exam-1',
    code: 'mid_sem_1',
    name: 'Mid Sem 1',
    slug: 'mid-sem-1',
    display_order: 1,
    is_active: true,
  },
  subjects: {
    id: 'sub-456',
    branch_id: 'branch-1',
    semester_id: 'sem-4',
    scheme_id: 'scheme-1',
    subject_code: 'CS-402',
    name: 'Operating Systems',
    slug: 'cs-402-operating-systems',
    description: null,
    is_elective: false,
    elective_group: null,
    elective_options: [],
    has_mid_sem_1: true,
    has_mid_sem_2: true,
    verification_status: 'verified',
    is_active: true,
    is_archived: false,
    branches: {
      id: 'branch-1',
      code: 'CSE',
      name: 'Computer Science Engineering',
      slug: 'cse',
      description: null,
      display_order: 1,
      is_active: true,
    },
    semesters: {
      id: 'sem-4',
      academic_year_id: 'year-2',
      semester_number: 4,
      name: 'Semester 4',
      slug: 'semester-4',
      verification_status: 'verified',
      notes: null,
      is_active: true,
      academic_years: {
        id: 'year-2',
        year_number: 2,
        name: 'Second Year',
        slug: 'second-year',
        description: null,
        display_order: 2,
        is_active: true,
      },
    },
  },
};

describe('GA4 Analytics Helpers', () => {
  const originalEnv = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const originalWindow = globalThis.window;

  beforeEach(() => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-2QPRGMEWTJ';
  });

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    } else {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = originalEnv;
    }
    if (originalWindow === undefined) {
      // @ts-expect-error restoring undefined window in node test env
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  });

  it('excludes admin and sub-admin routes from analytics', async () => {
    const { isExcludedAdminPath } = await import('../src/lib/analytics/ga4');

    expect(isExcludedAdminPath('/admin')).toBe(true);
    expect(isExcludedAdminPath('/admin/contributions')).toBe(true);
    expect(isExcludedAdminPath('/sub-admin')).toBe(true);
    expect(isExcludedAdminPath('/sub-admin/login')).toBe(true);

    expect(isExcludedAdminPath('/')).toBe(false);
    expect(isExcludedAdminPath('/years/first-year')).toBe(false);
    expect(isExcludedAdminPath('/branches/cse')).toBe(false);
    expect(isExcludedAdminPath('/subjects/cs-402-operating-systems')).toBe(false);
  });

  it('builds complete paper event parameters from paper relations and context', async () => {
    const { buildPaperEventParams } = await import('../src/lib/analytics/ga4');

    const params = buildPaperEventParams(SAMPLE_PAPER);
    expect(params).toEqual({
      paper_id: 'paper-123',
      paper_name: 'Operating Systems Mid Sem 1 (2025)',
      subject_name: 'Operating Systems',
      subject_code: 'CS-402',
      branch: 'CSE',
      semester: 'Semester 4',
      year: 'Second Year',
      mid_sem: 'Mid Sem 1',
      file_type: 'application/pdf',
      file_name: 'os-midsem1-2025.pdf',
    });

    const contextParams = buildPaperEventParams(
      {
        ...SAMPLE_PAPER,
        subjects: undefined,
        examination_types: undefined,
      },
      {
        subjectName: 'Machine Learning',
        subjectCode: 'AL-405',
        branch: 'AIML',
        semester: 'Semester 4',
        year: 'Second Year',
        midSem: 'Mid Sem 2',
      }
    );
    expect(contextParams).toEqual({
      paper_id: 'paper-123',
      paper_name: 'Operating Systems Mid Sem 1 (2025)',
      subject_name: 'Machine Learning',
      subject_code: 'AL-405',
      branch: 'AIML',
      semester: 'Semester 4',
      year: 'Second Year',
      mid_sem: 'Mid Sem 2',
      file_type: 'application/pdf',
      file_name: 'os-midsem1-2025.pdf',
    });
  });

  it('dispatches page_view, paper_open, paper_view, and paper_download to gtag on public routes', async () => {
    const gtagMock = vi.fn();
    globalThis.window = {
      location: { pathname: '/subjects/cs-402-operating-systems/mid-sem-1' },
      gtag: gtagMock,
    } as unknown as Window & typeof globalThis;

    const {
      trackPageView,
      trackPaperOpen,
      trackPaperView,
      trackPaperDownload,
    } = await import('../src/lib/analytics/ga4');

    trackPageView(
      '/subjects/cs-402-operating-systems/mid-sem-1',
      'Operating Systems — Mid Sem 1 | RGPVERSE',
      'https://www.rgpverse.online/subjects/cs-402-operating-systems/mid-sem-1'
    );
    expect(gtagMock).toHaveBeenCalledWith('event', 'page_view', {
      page_path: '/subjects/cs-402-operating-systems/mid-sem-1',
      page_title: 'Operating Systems — Mid Sem 1 | RGPVERSE',
      page_location:
        'https://www.rgpverse.online/subjects/cs-402-operating-systems/mid-sem-1',
    });

    trackPaperOpen(SAMPLE_PAPER);
    expect(gtagMock).toHaveBeenCalledWith(
      'event',
      'paper_open',
      expect.objectContaining({
        paper_id: 'paper-123',
        subject_code: 'CS-402',
        file_name: 'os-midsem1-2025.pdf',
      })
    );

    trackPaperView(SAMPLE_PAPER);
    expect(gtagMock).toHaveBeenCalledWith(
      'event',
      'paper_view',
      expect.objectContaining({
        paper_id: 'paper-123',
        mid_sem: 'Mid Sem 1',
      })
    );

    trackPaperDownload(SAMPLE_PAPER);
    expect(gtagMock).toHaveBeenCalledWith(
      'event',
      'paper_download',
      expect.objectContaining({
        paper_id: 'paper-123',
        file_type: 'application/pdf',
      })
    );
  });

  it('does not dispatch gtag events when on admin routes or when measurement ID is missing', async () => {
    const gtagMock = vi.fn();
    globalThis.window = {
      location: { pathname: '/admin/contributions' },
      gtag: gtagMock,
    } as unknown as Window & typeof globalThis;

    const { trackPageView, trackPaperOpen } = await import(
      '../src/lib/analytics/ga4'
    );
    trackPageView('/admin/contributions', 'Admin');
    trackPaperOpen(SAMPLE_PAPER);
    expect(gtagMock).not.toHaveBeenCalled();

    vi.resetModules();
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = '';
    globalThis.window = {
      location: { pathname: '/' },
      gtag: gtagMock,
    } as unknown as Window & typeof globalThis;
    const disabledGa = await import('../src/lib/analytics/ga4');
    disabledGa.trackPageView('/', 'Home');
    expect(gtagMock).not.toHaveBeenCalled();
  });
});
