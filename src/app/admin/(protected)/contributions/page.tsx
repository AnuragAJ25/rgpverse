import { createAdminClient } from '@/lib/supabase/admin';
import { ContributionsTable } from '@/components/admin/ContributionsTable';
import type { Contribution } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminContributionsPage() {
  const db = createAdminClient();

  const { data } = db
    ? await db
        .from('contributions')
        .select(
          '*, branches(code, name), semesters(name), subjects(subject_code, name), examination_types(name)'
        )
        .order('created_at', { ascending: false })
        .limit(200)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl">
          Contribution Moderation Queue
        </h1>
        <p className="text-sm text-[#525252]">
          Review private student submissions, preview files, verify metadata,
          and approve or reject papers.
        </p>
      </div>

      <ContributionsTable data={(data ?? []) as Contribution[]} />
    </div>
  );
}
