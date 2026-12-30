import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage() {
  const db = createAdminClient();
  const [{ data: logs }, { data: contribs }] = db
    ? await Promise.all([
        db
          .from('admin_activity_logs')
          .select('*, admin_profiles(full_name, email)')
          .order('created_at', { ascending: false })
          .limit(50),
        db
          .from('contributions')
          .select('created_at, status')
          .order('created_at', { ascending: false })
          .limit(200),
      ])
    : [{ data: [] }, { data: [] }];

  // Group contributions by month
  const byMonth = new Map<string, number>();
  for (const c of contribs ?? []) {
    const month = new Date(c.created_at).toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    });
    byMonth.set(month, (byMonth.get(month) ?? 0) + 1);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading font-bold text-3xl">
          Analytics & Audit Logs
        </h1>
        <p className="text-sm text-[#525252]">
          Track contribution trends and administrator moderation audit logs.
        </p>
      </div>

      <div className="nb-card bg-white p-5 space-y-4">
        <h2 className="font-heading font-bold text-lg">
          Contributions Over Time
        </h2>
        {byMonth.size === 0 ? (
          <p className="text-sm text-[#525252]">No contribution activity yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from(byMonth.entries()).map(([month, count]) => (
              <div
                key={month}
                className="nb-card bg-[#F7F6F2] p-3 text-center"
              >
                <p className="font-heading font-bold text-2xl">{count}</p>
                <p className="text-xs text-[#525252]">{month}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="nb-card bg-white overflow-x-auto">
        <div className="px-4 py-3 border-b-2 border-[#171717] bg-[#F7F6F2]">
          <h2 className="font-heading font-bold text-base">
            Recent Administrator Audit Logs
          </h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-[#171717] bg-[#F7F6F2]/50">
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Timestamp
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Admin
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Action
              </th>
              <th className="px-4 py-2.5 font-heading font-bold text-xs uppercase">
                Entity
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {(logs ?? []).length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-[#525252]">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              (logs ?? []).map((log: Record<string, unknown>) => {
                const adm = log.admin_profiles as {
                  full_name?: string;
                } | null;
                return (
                  <tr key={String(log.id)}>
                    <td className="px-4 py-2.5 text-xs whitespace-nowrap">
                      {new Date(String(log.created_at)).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-medium">
                      {adm?.full_name || 'System'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="nb-badge bg-[#B8E0F5]">
                        {String(log.action)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#525252]">
                      {String(log.entity_type)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
