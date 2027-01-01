import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getHomeOverviewData } from '@/services/repository';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'RGPV Engineering Branches — CSE, AIML, AIDS, DS, CY, ECE, EE, ME, CE',
  description:
    'Browse RGPV branch-wise Mid-Sem question papers for CSE, AIML, AIDS, Data Science, Cyber Security, ECE, ECACT, Electrical, Mechanical, and Civil Engineering.',
  alternates: {
    canonical: `${SITE_URL}/branches`,
  },
};

export const revalidate = 120;

export default async function BranchesPage() {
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
              name: 'Branches',
              item: `${SITE_URL}/branches`,
            },
          ],
        }}
      />
      <Breadcrumbs items={[{ label: 'Branches' }]} backHref="/" backLabel="Home" />

      <div className="mb-8 space-y-2">
        <span className="nb-badge bg-[#FFD43B]">RGPV Branches</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          Engineering Branches
        </h1>
        <p className="text-[#525252] max-w-2xl">
          Select your engineering branch to view available semesters, verified
          schemes, and Mid-Sem question papers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {data.branches.map((branch) => (
          <Link
            key={branch.id}
            href={`/branches/${branch.slug}`}
            className="nb-card nb-card-interactive p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="nb-badge bg-[#B8E0F5]">{branch.code}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
              <h2 className="font-heading font-bold text-xl mb-1">
                {branch.name}
              </h2>
              {branch.description && (
                <p className="text-xs text-[#525252]">{branch.description}</p>
              )}
            </div>

            <div className="pt-3 border-t-2 border-[#171717] flex items-center justify-between text-xs font-heading font-bold">
              <span>{branch.subjectCount} Verified Subjects</span>
              <span>{branch.paperCount} Papers</span>
            </div>
          </Link>
        ))}
      </div>

      <NativeBannerAd className="mt-10" />
    </div>
  );
}
