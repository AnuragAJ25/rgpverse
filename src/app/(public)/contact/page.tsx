import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Contact & Corrections',
  description:
    'Report syllabus scheme updates, subject corrections, or takedown requests on RGPVERSE.',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} backHref="/" backLabel="Home" />

      <div className="space-y-2">
        <span className="nb-badge bg-[#FFD43B]">Support</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          Contact & Scheme Corrections
        </h1>
      </div>

      <div className="nb-card bg-white p-6 sm:p-8 space-y-5 text-sm sm:text-base leading-relaxed">
        <p>
          Have an updated RGPV syllabus screenshot for a pending semester (such
          as Semester 4 Mechanical/ECACT or Semesters 6–8), or need to report a
          misclassified paper?
        </p>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <strong>Paper Contributions:</strong> Use the{' '}
            <Link href="/contribute" className="underline font-bold">
              Contribute Page
            </Link>{' '}
            to upload papers directly for moderator review.
          </li>
          <li>
            <strong>Browse Library:</strong> Return to the{' '}
            <Link href="/" className="underline font-bold">
              Question Paper Library
            </Link>{' '}
            to select your Year, Branch, Semester, Mid-Sem, and Subject.
          </li>
          <li>
            <strong>Copyright / Removal Requests:</strong> Contact the site
            administrator with the paper title and subject code for prompt
            review.
          </li>
        </ul>
      </div>
    </div>
  );
}
