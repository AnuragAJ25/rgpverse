import { createAdminClient } from '@/lib/supabase/admin';
import { updateSchemeStatusAction } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminSchemesPage() {
  const db = createAdminClient();
  const { data: schemes } = db
    ? await db
        .from('schemes')
        .select('*, branches(code), semesters(semester_number, name)')
        .order('scheme_code')
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl">Scheme Management</h1>
        <p className="text-sm text-[#525252]">
          Manage versioned RGPV admission schemes (including separate AIML 2024
          and pending schemes).
        </p>
      </div>

      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F6F2] border-b-2 border-[#171717]">
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Scheme Code
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Name
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Branch
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Semester
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Batch / Version
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {(schemes ?? []).map((sch: Record<string, unknown>) => {
              const br = sch.branches as { code?: string } | null;
              const sem = sch.semesters as { semester_number?: number } | null;
              const isVerified = sch.verification_status === 'verified';
              return (
                <tr key={String(sch.id)}>
                  <td className="px-4 py-3 font-heading font-bold text-xs">
                    {String(sch.scheme_code)}
                  </td>
                  <td className="px-4 py-3">{String(sch.name)}</td>
                  <td className="px-4 py-3">{br?.code}</td>
                  <td className="px-4 py-3">Sem {sem?.semester_number}</td>
                  <td className="px-4 py-3 text-xs text-[#525252]">
                    {String(sch.admission_year_label || '—')}
                  </td>
                  <td className="px-4 py-3">
                    <form
                      action={updateSchemeStatusAction.bind(
                        null,
                        String(sch.id),
                        isVerified ? 'pending_verification' : 'verified'
                      )}
                    >
                      <button
                        type="submit"
                        className={`nb-badge cursor-pointer ${
                          isVerified ? 'bg-[#A7E8BD]' : 'bg-[#FFD43B]'
                        }`}
                      >
                        {isVerified ? 'Verified' : 'Pending'}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
