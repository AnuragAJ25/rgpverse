import { createAdminClient } from '@/lib/supabase/admin';
import {
  deletePaperAction,
  directUploadPaperAction,
  togglePaperDownloadAction,
  togglePaperVisibilityAction,
} from '@/app/admin/actions';
import { formatBytes, getPublicPaperUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminQuestionPapersPage() {
  const db = createAdminClient();

  const [{ data: papers }, { data: subjects }, { data: examTypes }] = db
    ? await Promise.all([
        db
          .from('question_papers')
          .select(
            '*, subjects(subject_code, name, branches(code), semesters(semester_number)), examination_types(name)'
          )
          .order('created_at', { ascending: false })
          .limit(100),
        db
          .from('subjects')
          .select('id, subject_code, name, branches(code), semesters(semester_number)')
          .eq('is_archived', false)
          .order('subject_code'),
        db.from('examination_types').select('*').order('display_order'),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading font-bold text-3xl">
          Question Paper Management
        </h1>
        <p className="text-sm text-[#525252]">
          Upload papers directly, control public visibility, enable/disable
          downloads, or remove outdated papers.
        </p>
      </div>

      {/* Direct Upload Form */}
      <form
        action={directUploadPaperAction}
        className="nb-card bg-white p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-heading font-bold text-lg">
          Direct Question Paper Upload
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Subject *
            </label>
            <select name="subjectId" required className="nb-input py-2 text-sm">
              <option value="">Select Subject</option>
              {(subjects ?? []).map((s: Record<string, unknown>) => {
                const br = s.branches as { code?: string } | null;
                const sem = s.semesters as { semester_number?: number } | null;
                return (
                  <option key={String(s.id)} value={String(s.id)}>
                    {String(s.subject_code)} — {String(s.name)} ({br?.code} S
                    {sem?.semester_number})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Exam Type *
            </label>
            <select
              name="examinationTypeId"
              required
              className="nb-input py-2 text-sm"
            >
              {(examTypes ?? []).map((e: Record<string, unknown>) => (
                <option key={String(e.id)} value={String(e.id)}>
                  {String(e.name)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Exam Year *
            </label>
            <input
              type="number"
              name="examYear"
              defaultValue={new Date().getFullYear()}
              required
              className="nb-input py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Paper Title *
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g. CS405 Operating Systems Mid Sem 1"
              required
              className="nb-input py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              Exam Session
            </label>
            <input
              type="text"
              name="examSession"
              placeholder="e.g. Oct-Nov"
              className="nb-input py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-heading font-bold mb-1">
              File (JPG, PNG, WebP, PDF) *
            </label>
            <input
              type="file"
              name="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              required
              className="nb-input py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="allowDownload"
              value="true"
              className="w-4 h-4 accent-[#171717]"
            />
            <span>Allow public download</span>
          </label>
          <button type="submit" className="nb-btn bg-[#FFD43B] px-5 py-2 text-sm">
            Upload & Publish Paper
          </button>
        </div>
      </form>

      {/* Papers Table */}
      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F6F2] border-b-2 border-[#171717]">
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Title
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Subject
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Exam
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Size
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Visibility
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Download
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {(papers ?? []).length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#525252]">
                  No question papers uploaded yet.
                </td>
              </tr>
            ) : (
              (papers ?? []).map((p: Record<string, unknown>) => {
                const sub = p.subjects as {
                  subject_code?: string;
                  name?: string;
                } | null;
                const et = p.examination_types as { name?: string } | null;
                const id = String(p.id);
                const isVisible = Boolean(p.is_visible);
                const allowDownload = Boolean(p.allow_download);

                return (
                  <tr key={id} className="hover:bg-[#F7F6F2]/60">
                    <td className="px-4 py-3 font-heading font-bold">
                      <a
                        href={getPublicPaperUrl(String(p.file_path))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {String(p.title)}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      {sub?.subject_code} — {sub?.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {et?.name} ({String(p.exam_year)})
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatBytes(Number(p.file_size_bytes))}
                    </td>
                    <td className="px-4 py-3">
                      <form
                        action={togglePaperVisibilityAction.bind(
                          null,
                          id,
                          !isVisible
                        )}
                      >
                        <button
                          type="submit"
                          className={`nb-badge cursor-pointer ${
                            isVisible ? 'bg-[#A7E8BD]' : 'bg-[#FF9B9B]'
                          }`}
                        >
                          {isVisible ? 'Visible' : 'Hidden'}
                        </button>
                      </form>
                    </td>
                    <td className="px-4 py-3">
                      <form
                        action={togglePaperDownloadAction.bind(
                          null,
                          id,
                          !allowDownload
                        )}
                      >
                        <button
                          type="submit"
                          className={`nb-badge cursor-pointer ${
                            allowDownload ? 'bg-[#B8E0F5]' : 'bg-[#F7F6F2]'
                          }`}
                        >
                          {allowDownload ? 'Allowed' : 'View Only'}
                        </button>
                      </form>
                    </td>
                    <td className="px-4 py-3">
                      <form action={deletePaperAction.bind(null, id)}>
                        <button
                          type="submit"
                          className="nb-btn bg-[#FF9B9B] px-2.5 py-1 text-xs"
                        >
                          Delete
                        </button>
                      </form>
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
