import { createAdminClient } from '@/lib/supabase/admin';
import { updateSemesterStatusAction } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminSemestersPage() {
  const db = createAdminClient();
  const { data: semesters } = db
    ? await db
        .from('semesters')
        .select('*, academic_years(name)')
        .order('semester_number')
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl">Semester Management</h1>
        <p className="text-sm text-[#525252]">
          Control semester verification status (e.g. mark Semesters 6–8 as
          verified once official RGPV schemes are added).
        </p>
      </div>

      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F6F2] border-b-2 border-[#171717]">
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Semester
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Academic Year
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Notes
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Verification
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {(semesters ?? []).map((sem: Record<string, unknown>) => {
              const yr = sem.academic_years as { name?: string } | null;
              const isVerified = sem.verification_status === 'verified';
              return (
                <tr key={String(sem.id)}>
                  <td className="px-4 py-3 font-heading font-bold">
                    {String(sem.name)}
                  </td>
                  <td className="px-4 py-3">{yr?.name}</td>
                  <td className="px-4 py-3 text-xs text-[#525252] max-w-md">
                    {String(sem.notes || '—')}
                  </td>
                  <td className="px-4 py-3">
                    <form
                      action={updateSemesterStatusAction.bind(
                        null,
                        String(sem.id),
                        isVerified ? 'pending_verification' : 'verified'
                      )}
                    >
                      <button
                        type="submit"
                        className={`nb-badge cursor-pointer ${
                          isVerified ? 'bg-[#A7E8BD]' : 'bg-[#FFD43B]'
                        }`}
                      >
                        {isVerified ? 'Verified' : 'Pending Verification'}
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
