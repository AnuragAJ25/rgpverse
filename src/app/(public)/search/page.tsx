import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, SearchX } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { SearchBar } from '@/components/search/SearchBar';
import { PaperCardList } from '@/components/question-papers/PaperCardList';
import type { QuestionPaper, Subject } from '@/types/database';

export const metadata: Metadata = {
  title: 'Search Question Papers',
  description:
    'Search RGPV subjects, subject codes, branches, and Mid-Sem question papers.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q || '').trim();

  let subjects: Subject[] = [];
  let papers: QuestionPaper[] = [];

  if (query.length >= 1) {
    const supabase = await createClient();
    if (supabase) {
      const safeQ = query.replace(/[%_]/g, '');
      const numericYear = /^\d{4}$/.test(safeQ) ? Number(safeQ) : null;

      const [{ data: subData }, { data: paperData }] = await Promise.all([
        supabase
          .from('subjects')
          .select(
            '*, branches(code, name, slug), semesters(semester_number, name, slug)'
          )
          .eq('is_active', true)
          .eq('is_archived', false)
          .or(`name.ilike.%${safeQ}%,subject_code.ilike.%${safeQ}%`)
          .order('subject_code')
          .limit(30),
        supabase
          .from('question_papers')
          .select(
            '*, subjects(id, subject_code, name, slug, branches(code, name), semesters(semester_number, name)), examination_types(code, name, slug)'
          )
          .eq('is_visible', true)
          .eq('is_archived', false)
          .or(
            numericYear
              ? `title.ilike.%${safeQ}%,exam_session.ilike.%${safeQ}%,exam_year.eq.${numericYear}`
              : `title.ilike.%${safeQ}%,exam_session.ilike.%${safeQ}%`
          )
          .order('created_at', { ascending: false })
          .limit(24),
      ]);

      subjects = (subData ?? []) as Subject[];
      papers = (paperData ?? []) as QuestionPaper[];
    }
  }

  const hasResults = subjects.length > 0 || papers.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: 'Search' }]} backHref="/" backLabel="Home" />

      <div className="mb-8 space-y-4 max-w-3xl">
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          Search Question Papers & Subjects
        </h1>
        <SearchBar initialQuery={query} size="lg" />
        {query && (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-[#525252]">
              Showing results for <strong>&ldquo;{query}&rdquo;</strong>
            </span>
            <Link
              href="/search"
              className="font-heading font-bold underline hover:text-[#525252]"
            >
              Clear search
            </Link>
          </div>
        )}
      </div>

      {!query ? (
        <div className="nb-card bg-white p-8 text-center space-y-2">
          <BookOpen className="w-10 h-10 mx-auto text-[#525252]" />
          <h2 className="font-heading font-bold text-xl">
            Enter a subject name, code, or exam year
          </h2>
          <p className="text-sm text-[#525252] max-w-lg mx-auto">
            Try searching for &ldquo;Operating Systems&rdquo;, &ldquo;CS405&rdquo;,
            &ldquo;Machine Learning&rdquo;, &ldquo;BT-1002&rdquo;, or &ldquo;2024&rdquo;.
          </p>
        </div>
      ) : !hasResults ? (
        <div className="nb-card bg-white p-10 text-center space-y-3">
          <SearchX className="w-10 h-10 mx-auto text-[#525252]" />
          <h2 className="font-heading font-bold text-xl">
            No matching subjects or papers found
          </h2>
          <p className="text-sm text-[#525252] max-w-md mx-auto">
            We couldn&apos;t find anything matching &ldquo;{query}&rdquo;. Try a
            broader subject code or browse by academic year or branch.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/years" className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs">
              Browse Years
            </Link>
            <Link href="/branches" className="nb-btn bg-white px-4 py-2 text-xs">
              Browse Branches
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {subjects.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <h2 className="font-heading font-bold text-2xl">
                  Matching Subjects ({subjects.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/subjects/${sub.slug}`}
                    className="nb-card nb-card-interactive p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="nb-badge bg-[#FFD43B]">
                          {sub.subject_code}
                        </span>
                        {sub.branches && (
                          <span className="nb-badge bg-[#B8E0F5]">
                            {sub.branches.code}
                          </span>
                        )}
                        {sub.semesters && (
                          <span className="nb-badge bg-[#F7F6F2]">
                            Sem {sub.semesters.semester_number}
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading font-bold text-base">
                        {sub.name}
                      </h3>
                    </div>

                    <div className="pt-2 border-t-2 border-[#171717] flex items-center justify-between text-xs font-heading font-bold">
                      <span>Select Mid Sem 1 / 2</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {papers.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                <h2 className="font-heading font-bold text-2xl">
                  Matching Question Papers ({papers.length})
                </h2>
              </div>
              <PaperCardList papers={papers} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
