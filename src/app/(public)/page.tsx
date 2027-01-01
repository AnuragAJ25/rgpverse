import type { Metadata } from 'next';
import { getSelectorBootstrapData } from '@/services/repository';
import { PaperSelectorFlow } from '@/components/selector/PaperSelectorFlow';
import { NativeBannerAd } from '@/components/ads/NativeBannerAd';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  CONTRIBUTION_EMAIL,
  INSTAGRAM_URL,
  SITE_URL,
} from '@/lib/site-config';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'LNCT Mid-Sem Question Paper Bank | RGPVERSE',
  description:
    'Access LNCT Bhopal Mid-Sem question papers under RGPV University. Browse B.Tech question papers by academic year, branch, semester and subject. Find Mid-Sem 1 and Mid-Sem 2 papers on RGPVERSE.',
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    title: 'LNCT Mid-Sem Question Paper Bank | RGPVERSE',
    description:
      'Access LNCT Bhopal Mid-Sem question papers under RGPV University. Browse B.Tech question papers by academic year, branch, semester and subject.',
    url: `${SITE_URL}/`,
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/rgpverse-logo.jpeg`,
        width: 1600,
        height: 534,
        alt: 'RGPVERSE - Your Academic Universe',
      },
    ],
  },
};

export default async function HomePage() {
  const data = await getSelectorBootstrapData();

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'RGPVERSE',
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/rgpverse-logo.jpeg`,
          width: 1600,
          height: 534,
        },
        email: CONTRIBUTION_EMAIL,
        sameAs: [INSTAGRAM_URL],
        description:
          'An independent student academic resource repository for LNCT Bhopal students studying under RGPV University.',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'RGPVERSE',
        description:
          'Independent student-built Mid-Semester Question Paper Repository for LNCT Bhopal students under RGPV University.',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: 'LNCT Mid-Sem Question Paper Bank | RGPVERSE',
        description:
          'Browse RGPV B.Tech Mid-Sem 1 and Mid-Sem 2 question papers by academic year, branch, semester, and subject.',
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        about: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <JsonLd data={structuredData} />
      <PaperSelectorFlow
        years={data.years}
        branches={data.branches}
        semesters={data.semesters}
        examTypes={data.examTypes}
        subjects={data.subjects}
        papers={data.papers}
        loadError={data.loadError}
        failedTables={data.failedTables}
      />
      <NativeBannerAd className="mt-8" />
    </div>
  );
}
