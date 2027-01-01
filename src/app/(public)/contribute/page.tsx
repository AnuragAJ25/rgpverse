import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { CONTRIBUTION_EMAIL } from '@/lib/site-config';

export const metadata: Metadata = {
  title: 'Contribute Question Papers',
  description:
    'Share LNCT & RGPV Mid Sem 1 and Mid Sem 2 question papers via our official contribution email.',
  alternates: {
    canonical: 'https://www.rgpverse.online/contribute',
  },
};

export default function ContributePage() {
  const mailtoHref = `mailto:${CONTRIBUTION_EMAIL}?subject=${encodeURIComponent(
    'RGPVERSE Question Paper Contribution'
  )}`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Breadcrumbs
        items={[{ label: 'Contribute' }]}
        backHref="/"
        backLabel="Home"
      />

      <div className="nb-card bg-white p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          <span className="nb-badge bg-[#FFD43B]">Verified Submissions</span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl">
            Contribute via Email
          </h1>
          <p className="text-sm sm:text-base text-[#525252]">
            To keep RGPVERSE accurate and spam-free, public file uploads are
            disabled. Please email your question paper PDF or clear images to:
          </p>
        </div>

        <div className="nb-card bg-[#F7F6F2] p-4 flex flex-wrap items-center justify-between gap-3">
          <code className="font-heading font-bold text-base sm:text-lg break-all">
            {CONTRIBUTION_EMAIL}
          </code>
          <a href={mailtoHref} className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs sm:text-sm">
            <Mail className="w-4 h-4" /> Send Email
          </a>
        </div>

        <div className="text-xs sm:text-sm text-[#525252] space-y-1.5 bg-[#B8E0F5]/30 border-2 border-[#171717] rounded-md p-4">
          <p className="font-heading font-bold text-[#171717]">
            Please include:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>Academic Year, Branch &amp; Semester</li>
            <li>Subject Code &amp; Subject Name</li>
            <li>Mid Sem 1 or Mid Sem 2 &amp; Examination Year</li>
          </ul>
        </div>

        <div className="pt-2">
          <Link href="/" className="nb-btn bg-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Library
          </Link>
        </div>
      </div>
    </div>
  );
}
