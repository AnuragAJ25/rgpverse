import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, FileText, Upload, BookOpen } from 'lucide-react';
import { getSubjectBySlug } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { SocialBarAd } from '@/components/ads/SocialBarAd';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site-config';

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject } = await params;
  const data = await getSubjectBySlug(subject);
  if (!data) return { title: 'Subject Not Found' };
  return {
    title: `${data.subject.subject_code} ${data.subject.name} RGPV Mid-Sem Papers`,
    description: `Browse RGPV Mid Sem 1 and Mid Sem 2 question papers for ${data.subject.name} (${data.subject.subject_code}) on RGPVERSE.`,
    alternates: {
      canonical: `${SITE_URL}/subjects/${subject}`,
    },
  };
}

export default async function SubjectSelectionPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const data = await getSubjectBySlug(subjectSlug);

  if (!data) {
    notFound();
  }

  const { subject, papers, relatedSubjects } = data;
  const branch = subject.branches;
  const semester = subject.semesters;
  const year = semester?.academic_years;
  const isFourthYear =
    year?.year_number === 4 ||
    semester?.semester_number === 7 ||
    semester?.semester_number === 8;

  const ms1Papers = papers.filter(
    (p) => p.examination_types?.code === 'mid_sem_1'
  );
  const ms2Papers = papers.filter(
    (p) => p.examination_types?.code === 'mid_sem_2'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${SITE_URL}/`,
            },
            ...(branch
              ? [
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: branch.code,
                    item: `${SITE_URL}/branches/${branch.slug}`,
                  },
                ]
              : []),
            {
              '@type': 'ListItem',
              position: branch ? 3 : 2,
              name: `${subject.subject_code} ${subject.name}`,
              item: `${SITE_URL}/subjects/${subject.slug}`,
            },
          ],
        }}
      />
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
          { label: subject.subject_code },
        ]}
        backHref={
          branch && semester
            ? `/branches/${branch.slug}/semesters/${semester.slug}`
            : '/branches'
        }
        backLabel={semester?.name ?? 'Back'}
      />

      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="nb-badge bg-[#FFD43B]">{subject.subject_code}</span>
          {branch && <span className="nb-badge bg-[#B8E0F5]">{branch.code}</span>}
          {semester && (
            <span className="nb-badge bg-white">{semester.name}</span>
          )}
          {subject.schemes?.admission_year_label && (
            <span className="nb-badge bg-[#F7F6F2]">
              {subject.schemes.admission_year_label}
            </span>
          )}
        </div>

        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          {subject.name}
        </h1>

        {subject.description && (
          <p className="text-[#525252] max-w-2xl">{subject.description}</p>
        )}

        {subject.is_elective &&
          Array.isArray(subject.elective_options) &&
          subject.elective_options.length > 0 && (
            <div className="nb-card bg-white p-4 max-w-2xl">
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-[#525252] mb-2">
                Applicable {subject.elective_group ?? 'Elective'} Options
              </p>
              <div className="flex flex-wrap gap-2">
                {subject.elective_options.map((opt) => (
                  <span key={opt} className="nb-badge bg-[#F7F6F2]">
                    {opt}
                  </span>
                ))}
              </div>
            </div>
          )}
      </div>

      {/* Mid-Sem Selection */}
      <div className="mb-12">
        <h2 className="font-heading font-bold text-xl mb-4">
          Select Mid-Semester Examination
        </h2>
        {isFourthYear ? (
          <div className="grid grid-cols-1 gap-6">
            <Link
              href={`/subjects/${subject.slug}/mid-sem-1`}
              className="nb-card nb-card-interactive bg-[#FFD43B] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="nb-badge bg-white">
                    Mid-Sem Examination
                  </span>
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-2xl">Mid Sem</h3>
                <p className="text-sm text-[#171717]/80">
                  Mid-semester examination question papers for{' '}
                  {subject.subject_code}.
                </p>
              </div>
              <div className="pt-4 border-t-2 border-[#171717] flex items-center justify-between font-heading font-bold text-sm">
                <span>{papers.length} Available Papers</span>
                <span className="inline-flex items-center gap-1">
                  View Papers <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subject.has_mid_sem_1 && (
            <Link
              href={`/subjects/${subject.slug}/mid-sem-1`}
              className="nb-card nb-card-interactive bg-[#FFD43B] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="nb-badge bg-white">Mid-Sem Folder 1</span>
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-2xl">Mid Sem 1</h3>
                <p className="text-sm text-[#171717]/80">
                  First mid-semester examination question papers for{' '}
                  {subject.subject_code}.
                </p>
              </div>
              <div className="pt-4 border-t-2 border-[#171717] flex items-center justify-between font-heading font-bold text-sm">
                <span>{ms1Papers.length} Available Papers</span>
                <span className="inline-flex items-center gap-1">
                  View Papers <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          )}

          {subject.has_mid_sem_2 && (
            <Link
              href={`/subjects/${subject.slug}/mid-sem-2`}
              className="nb-card nb-card-interactive bg-[#B8E0F5] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="nb-badge bg-white">Mid-Sem Folder 2</span>
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-2xl">Mid Sem 2</h3>
                <p className="text-sm text-[#171717]/80">
                  Second mid-semester examination question papers for{' '}
                  {subject.subject_code}.
                </p>
              </div>
              <div className="pt-4 border-t-2 border-[#171717] flex items-center justify-between font-heading font-bold text-sm">
                <span>{ms2Papers.length} Available Papers</span>
                <span className="inline-flex items-center gap-1">
                  View Papers <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          )}
          </div>
        )}
      </div>

      {/* Related Subjects */}
      {relatedSubjects.length > 0 && (
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl mb-4">
            Other Subjects in {branch?.code} {semester?.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {relatedSubjects.map((rel) => (
              <Link
                key={rel.id}
                href={`/subjects/${rel.slug}`}
                className="nb-card nb-card-interactive p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-heading font-bold text-[#525252]">
                    {rel.subject_code}
                  </p>
                  <p className="font-heading font-bold text-sm truncate">
                    {rel.name}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Contribution CTA */}
      <div className="nb-card bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 shrink-0" />
          <p className="text-sm font-medium">
            Have a {subject.subject_code} Mid Sem 1 or Mid Sem 2 paper? Upload
            it to help fellow students.
          </p>
        </div>
        <Link href="/contribute" className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs">
          <Upload className="w-4 h-4" /> Contribute Paper
        </Link>
      </div>

      <NativeBannerAd className="mt-10" />
      <SocialBarAd />
    </div>
  );
}
