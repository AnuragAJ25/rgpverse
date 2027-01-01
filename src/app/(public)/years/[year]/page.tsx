import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { getYearBySlug } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { SITE_URL } from '@/lib/site-config';

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const { year: yearSlug } = await params;
  const data = await getYearBySlug(yearSlug);
  if (!data) return { title: 'Year Not Found' };
  return {
    title: `${data.year.name} RGPV & LNCT Question Papers`,
    description: `Browse RGPV ${data.year.name} branches, semesters, and Mid-Sem 1 & Mid-Sem 2 question papers.`,
    alternates: {
      canonical: `${SITE_URL}/years/${yearSlug}`,
    },
  };
}

export default async function YearDetailPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year: yearSlug } = await params;
  const data = await getYearBySlug(yearSlug);

  if (!data) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Years', href: '/years' },
          { label: data.year.name },
        ]}
        backHref="/years"
        backLabel="All Years"
      />

      <div className="mb-8 space-y-2">
        <span className="nb-badge bg-[#B8E0F5]">Step 2: Select Branch & Semester</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          {data.year.name}
        </h1>
        <p className="text-[#525252]">{data.year.description}</p>
      </div>

      <div className="space-y-10">
        {data.semesters.map((semester) => (
          <section key={semester.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#171717]">
              <div className="flex items-center gap-3">
                <h2 className="font-heading font-bold text-2xl">
                  {semester.name}
                </h2>
                {semester.verification_status === 'verified' ? (
                  <span className="nb-badge bg-[#A7E8BD]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Mapping
                  </span>
                ) : (
                  <span className="nb-badge bg-[#FFD43B]">
                    <Clock className="w-3.5 h-3.5" /> Pending Verification
                  </span>
                )}
              </div>
              {semester.notes && (
                <p className="text-xs text-[#525252]">{semester.notes}</p>
              )}
            </div>

            {semester.verification_status === 'pending_verification' ? (
              <div className="nb-card bg-[#FFD43B]/25 p-6">
                <h3 className="font-heading font-bold text-lg mb-1">
                  {semester.name} Scheme Pending Verification
                </h3>
                <p className="text-sm text-[#525252]">
                  Subject mappings for {semester.name} are not yet verified in
                  the RGPV syllabus dataset. An administrator can add and verify
                  subjects once official scheme documents are supplied.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.branches.map((branch) => {
                  const subCount = data.subjects.filter(
                    (s) =>
                      s.branch_id === branch.id &&
                      s.semester_id === semester.id
                  ).length;

                  const branchSchemes = data.schemes.filter(
                    (sch) =>
                      sch.branch_id === branch.id &&
                      sch.semester_id === semester.id
                  );

                  const isPending =
                    subCount === 0 ||
                    (branchSchemes.length > 0 &&
                      branchSchemes.every(
                        (sch) => sch.verification_status === 'pending_verification'
                      ));

                  return (
                    <Link
                      key={branch.id}
                      href={`/branches/${branch.slug}/semesters/${semester.slug}`}
                      className="nb-card nb-card-interactive p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="nb-badge bg-[#F7F6F2]">
                            {branch.code}
                          </span>
                          {isPending ? (
                            <span className="nb-badge bg-[#FFD43B]">
                              Pending
                            </span>
                          ) : (
                            <span className="nb-badge bg-[#A7E8BD]">
                              {subCount} Subjects
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading font-bold text-base">
                          {branch.name}
                        </h3>
                      </div>

                      <div className="pt-2 border-t-2 border-[#171717] flex items-center justify-between text-xs font-heading font-bold">
                        <span>Open {semester.name}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>

      <NativeBannerAd className="mt-10" />
    </div>
  );
}
