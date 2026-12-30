import type { Metadata } from 'next';
import { getSelectorBootstrapData } from '@/services/repository';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { ContributeForm } from '@/components/contributions/ContributeForm';

export const metadata: Metadata = {
  title: 'Contribute to RGPVERSE',
  description:
    'Share RGPV Mid Sem 1 and Mid Sem 2 question papers without creating an account.',
};

export default async function ContributePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; exam?: string }>;
}) {
  const { subject: initialSubjectId, exam: initialExamSlug } =
    await searchParams;

  const data = await getSelectorBootstrapData();
  const isMockMode = !getSupabaseEnv().isConfigured;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[{ label: 'Contribute' }]}
        backHref="/"
        backLabel="Home"
      />

      <div className="mb-8 space-y-2">
        <span className="nb-badge bg-[#FFD43B]">No Login Required</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          Contribute to RGPVERSE
        </h1>
        <p className="text-[#525252] text-base sm:text-lg">
          Help fellow RGPV students by sharing question papers from your
          examinations. All submissions are reviewed before publication.
        </p>
      </div>

      <ContributeForm
        years={data.years}
        branches={data.branches}
        semesters={data.semesters}
        subjects={data.subjects}
        examTypes={data.examTypes}
        initialSubjectId={initialSubjectId}
        initialExamSlug={initialExamSlug}
        mockMode={isMockMode}
      />
    </div>
  );
}
