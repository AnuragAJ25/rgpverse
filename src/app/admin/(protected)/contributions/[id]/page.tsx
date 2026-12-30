import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';
import { ContributionDetailClient } from '@/components/admin/ContributionDetailClient';
import type { Contribution, ExaminationType, Subject } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminContributionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = createAdminClient();
  if (!db) notFound();

  const [{ data: contrib }, { data: subjects }, { data: examTypes }] =
    await Promise.all([
      db.from('contributions').select('*').eq('id', id).single(),
      db
        .from('subjects')
        .select('*')
        .eq('is_archived', false)
        .order('subject_code'),
      db.from('examination_types').select('*').order('display_order'),
    ]);

  if (!contrib) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading font-bold text-2xl sm:text-3xl">
          Review Contribution
        </h1>
        <Link
          href="/admin/contributions"
          className="nb-btn bg-white px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Queue
        </Link>
      </div>

      <ContributionDetailClient
        contribution={contrib as Contribution}
        subjects={(subjects ?? []) as Subject[]}
        examTypes={(examTypes ?? []) as ExaminationType[]}
      />
    </div>
  );
}
