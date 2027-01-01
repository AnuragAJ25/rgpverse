import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { getHomeOverviewData } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'RGPV Academic Years — 1st to 4th Year Question Papers',
  description:
    'Browse RGPV B.Tech & LNCT Mid-Sem question papers by academic year (First Year to Fourth Year).',
  alternates: {
    canonical: `${SITE_URL}/years`,
  },
};

export const revalidate = 120;

export default async function YearsPage() {
  const data = await getHomeOverviewData();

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
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Academic Years',
              item: `${SITE_URL}/years`,
            },
          ],
        }}
      />
      <Breadcrumbs items={[{ label: 'Academic Years' }]} backHref="/" backLabel="Home" />

      <div className="mb-8 space-y-2">
        <span className="nb-badge bg-[#FFD43B]">Step 1 of Navigation</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          Select Academic Year
        </h1>
        <p className="text-[#525252] max-w-2xl">
          Choose your engineering academic year to explore branches, semesters,
          and Mid-Sem question papers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.years.map((year) => (
          <Link
            key={year.id}
            href={`/years/${year.slug}`}
            className="nb-card nb-card-interactive p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="nb-badge bg-[#B8E0F5]">
                  Year {year.year_number}
                </span>
                <Layers className="w-5 h-5" />
              </div>
              <h2 className="font-heading font-bold text-2xl">{year.name}</h2>
              <p className="text-sm text-[#525252]">{year.description}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {year.semesters.map((sem) => (
                <span
                  key={sem.id}
                  className={`nb-badge ${
                    sem.verification_status === 'verified'
                      ? 'bg-[#A7E8BD]'
                      : 'bg-[#F7F6F2]'
                  }`}
                >
                  {sem.name}
                  {sem.verification_status === 'pending_verification' &&
                    ' (Pending)'}
                </span>
              ))}
            </div>

            <div className="pt-4 border-t-2 border-[#171717] flex items-center justify-between text-sm font-heading font-bold">
              <span>
                {year.subjectCount} Subjects • {year.paperCount} Papers
              </span>
              <span className="inline-flex items-center gap-1">
                Explore <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <NativeBannerAd className="mt-10" />
    </div>
  );
}
