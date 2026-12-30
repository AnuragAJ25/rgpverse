import { createAdminClient } from '@/lib/supabase/admin';
import {
  createSubjectAction,
  toggleSubjectArchiveAction,
} from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminSubjectsPage() {
  const db = createAdminClient();

  const [{ data: subjects }, { data: branches }, { data: semesters }, { data: schemes }] =
    db
      ? await Promise.all([
          db
            .from('subjects')
            .select(
              '*, branches(code, name), semesters(semester_number, name), schemes(name, scheme_code)'
            )
            .order('subject_code')
            .limit(300),
          db.from('branches').select('*').order('display_order'),
          db.from('semesters').select('*').order('semester_number'),
          db.from('schemes').select('*').order('scheme_code'),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading font-bold text-3xl">Subject Management</h1>
        <p className="text-sm text-[#525252]">
          Add verified RGPV theory subjects, assign schemes, or archive old
          mappings.
        </p>
      </div>

      {/* Add Subject Form */}
      <form
        action={createSubjectAction}
        className="nb-card bg-white p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-heading font-bold text-lg">Add New Subject</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Branch *
            </label>
            <select name="branchId" required className="nb-input py-2 text-sm">
              <option value="">Select Branch</option>
              {(branches ?? []).map((b: Record<string, unknown>) => (
                <option key={String(b.id)} value={String(b.id)}>
                  {String(b.code)} — {String(b.name)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Semester *
            </label>
            <select name="semesterId" required className="nb-input py-2 text-sm">
              <option value="">Select Semester</option>
              {(semesters ?? []).map((s: Record<string, unknown>) => (
                <option key={String(s.id)} value={String(s.id)}>
                  {String(s.name)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Scheme *
            </label>
            <select name="schemeId" required className="nb-input py-2 text-sm">
              <option value="">Select Scheme</option>
              {(schemes ?? []).map((sch: Record<string, unknown>) => (
                <option key={String(sch.id)} value={String(sch.id)}>
                  {String(sch.scheme_code)} — {String(sch.name)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Subject Code *
            </label>
            <input
              type="text"
              name="subjectCode"
              placeholder="e.g. CS601"
              required
              className="nb-input py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-heading font-bold mb-1">
              Subject Name *
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Machine Learning"
              required
              className="nb-input py-2 text-sm"
            />
          </div>
        </div>

        <button type="submit" className="nb-btn bg-[#FFD43B] px-5 py-2 text-sm">
          Add Subject
        </button>
      </form>

      {/* Subjects Table */}
      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F6F2] border-b-2 border-[#171717]">
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Code
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Subject Name
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Branch
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Semester
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Scheme
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {(subjects ?? []).map((sub: Record<string, unknown>) => {
              const br = sub.branches as { code?: string } | null;
              const sem = sub.semesters as { semester_number?: number } | null;
              const sch = sub.schemes as { scheme_code?: string } | null;
              const isArchived = Boolean(sub.is_archived);
              return (
                <tr key={String(sub.id)} className="hover:bg-[#F7F6F2]/60">
                  <td className="px-4 py-2.5 font-heading font-bold whitespace-nowrap">
                    {String(sub.subject_code)}
                  </td>
                  <td className="px-4 py-2.5">{String(sub.name)}</td>
                  <td className="px-4 py-2.5">{br?.code}</td>
                  <td className="px-4 py-2.5">Sem {sem?.semester_number}</td>
                  <td className="px-4 py-2.5 text-xs">{sch?.scheme_code}</td>
                  <td className="px-4 py-2.5">
                    <form
                      action={toggleSubjectArchiveAction.bind(
                        null,
                        String(sub.id),
                        !isArchived
                      )}
                    >
                      <button
                        type="submit"
                        className={`nb-badge cursor-pointer ${
                          isArchived ? 'bg-[#FF9B9B]' : 'bg-[#A7E8BD]'
                        }`}
                      >
                        {isArchived ? 'Archived' : 'Active'}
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
