import { createAdminClient } from '@/lib/supabase/admin';
import {
  createBranchAction,
  toggleBranchActiveAction,
} from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminBranchesPage() {
  const db = createAdminClient();
  const { data: branches } = db
    ? await db.from('branches').select('*').order('display_order')
    : { data: [] };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading font-bold text-3xl">Branch Management</h1>
        <p className="text-sm text-[#525252]">
          Manage engineering branches, codes, and public visibility.
        </p>
      </div>

      <form
        action={createBranchAction}
        className="nb-card bg-white p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-heading font-bold text-lg">Add Branch</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            name="code"
            placeholder="Code (e.g. CSE)"
            required
            className="nb-input py-2 text-sm"
          />
          <input
            type="text"
            name="name"
            placeholder="Full Branch Name"
            required
            className="nb-input py-2 text-sm"
          />
          <input
            type="text"
            name="description"
            placeholder="Description (optional)"
            className="nb-input py-2 text-sm"
          />
        </div>
        <button type="submit" className="nb-btn bg-[#FFD43B] px-5 py-2 text-sm">
          Add Branch
        </button>
      </form>

      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F6F2] border-b-2 border-[#171717]">
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Code
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Name
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Slug
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {(branches ?? []).map((b: Record<string, unknown>) => {
              const active = Boolean(b.is_active);
              return (
                <tr key={String(b.id)}>
                  <td className="px-4 py-3 font-heading font-bold">
                    {String(b.code)}
                  </td>
                  <td className="px-4 py-3">{String(b.name)}</td>
                  <td className="px-4 py-3 text-xs text-[#525252]">
                    {String(b.slug)}
                  </td>
                  <td className="px-4 py-3">
                    <form
                      action={toggleBranchActiveAction.bind(
                        null,
                        String(b.id),
                        !active
                      )}
                    >
                      <button
                        type="submit"
                        className={`nb-badge cursor-pointer ${
                          active ? 'bg-[#A7E8BD]' : 'bg-[#FF9B9B]'
                        }`}
                      >
                        {active ? 'Active' : 'Inactive'}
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
