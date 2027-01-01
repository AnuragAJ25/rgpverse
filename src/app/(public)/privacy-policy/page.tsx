import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { SITE_URL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'RGPVERSE Privacy Policy for students and contributors.',
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Breadcrumbs
        items={[{ label: 'Privacy Policy' }]}
        backHref="/"
        backLabel="Home"
      />

      <h1 className="font-heading font-bold text-3xl sm:text-4xl">
        Privacy Policy
      </h1>

      <div className="nb-card bg-white p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed">
        <p>
          <strong>No Student Accounts:</strong> RGPVERSE does not require
          students to register, log in, or provide personal data to browse or
          view question papers.
        </p>
        <p>
          <strong>Contributor Information:</strong> Providing your name or email
          when contributing a question paper is completely optional. Any
          submitted email or IP hash is stored solely for moderation,
          anti-spam rate limiting, and audit purposes—and is never displayed
          publicly.
        </p>
        <p>
          <strong>Private Pre-Approval Storage:</strong> All uploaded
          contributions remain in private storage until reviewed and approved by
          an authorized administrator. Rejected submissions are never exposed
          publicly.
        </p>
      </div>
    </div>
  );
}
