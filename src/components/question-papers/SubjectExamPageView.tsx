import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Upload } from 'lucide-react';
import { getSubjectBySlug } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { PaperCardList } from '@/components/question-papers/PaperCardList';
import { SocialBarAd } from '@/components/ads/SocialBarAd';

interface SubjectExamPageViewProps {
  subjectSlug: string;
  examCode: 'mid_sem_1' | 'mid_sem_2';
}

export async function SubjectExamPageView({
  subjectSlug,
  examCode,
}: SubjectExamPageViewProps) {
  const data = await getSubjectBySlug(subjectSlug);
  if (!data) {
    notFound();
  }

  const { subject, papers } = data;
  const branch = subject.branches;
  const semester = subject.semesters;
  const year = semester?.academic_years;

  const isFourthYear =
    year?.year_number === 4 ||
    semester?.semester_number === 7 ||
    semester?.semester_number === 8;

  const isEnabled = isFourthYear
    ? subject.has_mid_sem_1 || subject.has_mid_sem_2
    : examCode === 'mid_sem_1'
      ? subject.has_mid_sem_1
      : subject.has_mid_sem_2;
  if (!isEnabled) {
    notFound();
  }

  const examLabel = isFourthYear
    ? 'Mid Sem'
    : examCode === 'mid_sem_1'
      ? 'Mid Sem 1'
      : 'Mid Sem 2';
  const examSlug = examCode === 'mid_sem_1' ? 'mid-sem-1' : 'mid-sem-2';
  const otherSlug = examCode === 'mid_sem_1' ? 'mid-sem-2' : 'mid-sem-1';
  const otherLabel = examCode === 'mid_sem_1' ? 'Mid Sem 2' : 'Mid Sem 1';

  const filteredPapers = isFourthYear
    ? papers
    : papers.filter((p) => p.examination_types?.code === examCode);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          ...(year ? [{ label: year.name, href: `/years/${year.slug}` }] : []),
          ...(branch
            ? [{ label: branch.code, href: `/branches/${branch.slug}` }]
            : []),
          ...(branch && semester
            ? [
                {
                  label: semester.name,
                  href: `/branches/${branch.slug}/semesters/${semester.slug}`,
                },
              ]
            : []),
          { label: subject.subject_code, href: `/subjects/${subject.slug}` },
          { label: examLabel },
        ]}
        backHref={`/subjects/${subject.slug}`}
        backLabel={subject.subject_code}
      />

      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="nb-badge bg-[#FFD43B]">
              {subject.subject_code}
            </span>
            <span className="nb-badge bg-[#B8E0F5]">{examLabel}</span>
            {branch && <span className="nb-badge bg-white">{branch.code}</span>}
            {semester && (
              <span className="nb-badge bg-white">{semester.name}</span>
            )}
          </div>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl">
            {subject.name} — {examLabel}
          </h1>
          <p className="text-[#525252]">
            {filteredPapers.length} verified question{' '}
            {filteredPapers.length === 1 ? 'paper' : 'papers'} available. Click
            any paper to open the preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isFourthYear && (
            <Link
              href={`/subjects/${subject.slug}/${otherSlug}`}
              className="nb-btn bg-white px-4 py-2.5 text-sm"
            >
              Switch to {otherLabel}
            </Link>
          )}
          <Link
            href={`/contribute?subject=${encodeURIComponent(subject.id)}&exam=${examSlug}`}
            className="nb-btn bg-[#FFD43B] px-4 py-2.5 text-sm"
          >
            <Upload className="w-4 h-4" /> Contribute {examLabel} Paper
          </Link>
        </div>
      </div>

      <PaperCardList
        papers={filteredPapers}
        analyticsContext={{
          subjectName: subject.name,
          subjectCode: subject.subject_code,
          branch: branch?.code || branch?.name,
          semester: semester?.name,
          year: year?.name,
          midSem: examLabel,
        }}
        emptyMessage={`No ${examLabel} question papers have been uploaded for ${subject.name} (${subject.subject_code}) yet. Be the first to contribute!`}
      />
      <SocialBarAd />
    </div>
  );
}
