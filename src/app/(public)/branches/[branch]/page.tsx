import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { getBranchBySlug } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { SITE_URL } from '@/lib/site-config';

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ branch: string }>;
}): Promise<Metadata> {
  const { branch: branchSlug } = await params;
  const data = await getBranchBySlug(branchSlug);
  if (!data) return { title: 'Branch Not Found' };
  return {
    title: `${data.branch.name} (${data.branch.code}) RGPV Question Papers`,
    description: `Browse semester-wise RGPV Mid-Sem 1 & Mid-Sem 2 question papers for ${data.branch.name} (${data.branch.code}).`,
    alternates: {
      canonical: `${SITE_URL}/branches/${branchSlug}`,
    },
  };
}

export default async function BranchDetailPage({
  params,
}: {
  params: Promise<{ branch: string }>;
}) {
  const { branch: branchSlug } = await params;
  const data = await getBranchBySlug(branchSlug);

  if (!data) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Branches', href: '/branches' },
          { label: data.branch.code },
        ]}
        backHref="/branches"
        backLabel="All Branches"
      />

      <div className="mb-8 space-y-2">
        <span className="nb-badge bg-[#B8E0F5]">{data.branch.code}</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          {data.branch.name}
        </h1>
        <p className="text-[#525252]">
          Select a semester to view verified subjects and Mid-Sem question
          papers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {data.semesters.map((sem) => {
          const semSubjects = data.subjects.filter(
            (s) => s.semester_id === sem.id
          );
          const semSchemes = data.schemes.filter(
            (sch) => sch.semester_id === sem.id
          );
          const isPending =
            sem.verification_status === 'pending_verification' ||
            semSubjects.length === 0;

          return (
            <Link
              key={sem.id}
              href={`/branches/${data.branch.slug}/semesters/${sem.slug}`}
              className="nb-card nb-card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="nb-badge bg-[#F7F6F2]">
                    {sem.academic_years?.name ?? `Sem ${sem.semester_number}`}
                  </span>
                  {isPending ? (
                    <span className="nb-badge bg-[#FFD43B]">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  ) : (
                    <span className="nb-badge bg-[#A7E8BD]">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>

                <h2 className="font-heading font-bold text-xl">{sem.name}</h2>
                {semSchemes.length > 1 && (
                  <p className="text-xs text-[#525252] mt-1 font-medium">
                    {semSchemes.length} RGPV schemes available
                  </p>
                )}
              </div>

              <div className="pt-3 border-t-2 border-[#171717] flex items-center justify-between text-xs font-heading font-bold">
                <span>
                  {isPending
                    ? 'Pending Verification'
                    : `${semSubjects.length} Subjects`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          );
        })}
      </div>

      <NativeBannerAd className="mt-10" />
    </div>
  );
}
