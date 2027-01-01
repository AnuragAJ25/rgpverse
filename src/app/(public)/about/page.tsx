import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'About RGPVERSE',
  description:
    'Learn about RGPVERSE, an independent student academic resource repository for LNCT Bhopal students studying under RGPV University.',
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs items={[{ label: 'About' }]} backHref="/" backLabel="Home" />

      <div className="space-y-2">
        <span className="nb-badge bg-[#B8E0F5]">About Platform</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          About RGPVERSE
        </h1>
      </div>

      <div className="nb-card bg-white p-6 sm:p-8 space-y-5 text-sm sm:text-base leading-relaxed">
        <p>
          <strong>RGPVERSE</strong> is a centralized, open-access academic
          question paper repository built for students of{' '}
          <strong>
            Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal
          </strong>
          .
        </p>
        <p>
          Our mission is simple: help students prepare smarter for Mid Sem 1
          and Mid Sem 2 examinations without login walls, paywalls, or cluttered
          links.
        </p>
        <h2 className="font-heading font-bold text-xl pt-2">
          Strict Scheme-Grounded Subject Mapping
        </h2>
        <p>
          Every branch, semester, and subject on RGPVERSE is mapped strictly
          from verified RGPV theory Mid-Sem schemes. Practical-only labs,
          internships, audit courses, and unverified semesters are never
          fabricated—pending schemes are clearly marked until verified by an
          administrator.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link href="/" className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm">
            Explore Repository
          </Link>
          <Link href="/contribute" className="nb-btn bg-white px-5 py-2.5 text-sm">
            Contribute a Paper
          </Link>
        </div>
      </div>
    </div>
  );
}
