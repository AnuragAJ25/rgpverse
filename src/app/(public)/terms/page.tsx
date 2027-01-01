import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms of Use for RGPVERSE academic question paper repository.',
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs items={[{ label: 'Terms of Use' }]} backHref="/" backLabel="Home" />

      <h1 className="font-heading font-bold text-3xl sm:text-4xl">
        Terms of Use
      </h1>

      <div className="nb-card bg-white p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed">
        <p>
          RGPVERSE is an educational resource intended strictly for academic
          preparation and reference by RGPV students.
        </p>
        <p>
          By contributing a question paper, you confirm that the file is
          relevant to the selected subject, free of malicious content, and that
          you have the right to share it for educational purposes.
        </p>
        <p>
          Administrators reserve the right to edit metadata, disable downloads,
          archive, or remove any submission or published paper at any time.
        </p>
      </div>
    </div>
  );
}
