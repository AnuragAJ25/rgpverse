import Link from 'next/link';
import {
  FileText,
  GitBranch,
  BookOpen,
  Inbox,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const db = createAdminClient();
  if (!db) {
    return (
      <div className="nb-card bg-[#FFD43B] p-6">
        <h1 className="font-heading font-bold text-2xl">
          Backend Configuration Required
        </h1>
        <p className="text-sm mt-2">
          Set <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code>{' '}
          to enable administrator operations.
        </p>
      </div>
    );
  }

  const [
    { count: totalPapers },
    { count: totalBranches },
    { count: totalSubjects },
    { data: contribs },
    { data: recentPapers },
    { data: branchPaperRows },
  ] = await Promise.all([
    db
      .from('question_papers')
      .select('*', { count: 'exact', head: true })
      .eq('is_archived', false),
    db
      .from('branches')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true),
    db
      .from('subjects')
      .select('*', { count: 'exact', head: true })
      .eq('is_archived', false),
    db.from('contributions').select('id, status, created_at'),
    db
      .from('question_papers')
      .select('id, title, exam_year, created_at, subjects(subject_code, name)')
      .order('created_at', { ascending: false })
      .limit(6),
    db
      .from('question_papers')
      .select('id, subjects(branches(code), semesters(semester_number))'),
  ]);

  const contribList = contribs ?? [];
  const pendingCount = contribList.filter((c) => c.status === 'PENDING').length;
  const approvedCount = contribList.filter((c) => c.status === 'APPROVED').length;
  const rejectedCount = contribList.filter((c) => c.status === 'REJECTED').length;

  // Aggregate papers by branch & semester
  const byBranch = new Map<string, number>();
  const bySemester = new Map<number, number>();
  for (const row of branchPaperRows ?? []) {
    const sub = row.subjects as {
      branches?: { code?: string } | null;
      semesters?: { semester_number?: number } | null;
    } | null;
    const bCode = sub?.branches?.code;
    const sNum = sub?.semesters?.semester_number;
    if (bCode) byBranch.set(bCode, (byBranch.get(bCode) ?? 0) + 1);
    if (sNum) bySemester.set(sNum, (bySemester.get(sNum) ?? 0) + 1);
  }

  const maxBranchCount = Math.max(1, ...Array.from(byBranch.values()));
  const totalContrib = Math.max(1, contribList.length);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl">
            Administrator Overview
          </h1>
          <p className="text-sm text-[#525252]">
            Live repository metrics, moderation queue, and publication analytics.
          </p>
        </div>
        <Link
          href="/admin/contributions"
          className="nb-btn bg-[#FFD43B] px-4 py-2.5 text-sm"
        >
          <Inbox className="w-4 h-4" /> Review Queue ({pendingCount})
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="nb-card bg-white p-5">
          <div className="flex items-center justify-between text-[#525252] mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Question Papers
            </span>
            <FileText className="w-5 h-5 text-[#171717]" />
          </div>
          <p className="font-heading font-bold text-3xl">{totalPapers ?? 0}</p>
        </div>

        <div className="nb-card bg-white p-5">
          <div className="flex items-center justify-between text-[#525252] mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Active Branches
            </span>
            <GitBranch className="w-5 h-5 text-[#171717]" />
          </div>
          <p className="font-heading font-bold text-3xl">{totalBranches ?? 0}</p>
        </div>

        <div className="nb-card bg-white p-5">
          <div className="flex items-center justify-between text-[#525252] mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Verified Subjects
            </span>
            <BookOpen className="w-5 h-5 text-[#171717]" />
          </div>
          <p className="font-heading font-bold text-3xl">{totalSubjects ?? 0}</p>
        </div>

        <div className="nb-card bg-[#FFD43B] p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Total Contributions
            </span>
            <Inbox className="w-5 h-5" />
          </div>
          <p className="font-heading font-bold text-3xl">{contribList.length}</p>
        </div>
      </div>

      {/* Contribution Status Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="nb-card bg-[#FFD43B]/35 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-heading font-bold uppercase">Pending</p>
            <p className="font-heading font-bold text-2xl">{pendingCount}</p>
          </div>
          <Clock className="w-7 h-7" />
        </div>
        <div className="nb-card bg-[#A7E8BD]/50 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-heading font-bold uppercase">Approved</p>
            <p className="font-heading font-bold text-2xl">{approvedCount}</p>
          </div>
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="nb-card bg-[#FF9B9B]/50 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-heading font-bold uppercase">Rejected</p>
            <p className="font-heading font-bold text-2xl">{rejectedCount}</p>
          </div>
          <XCircle className="w-7 h-7" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="nb-card bg-white p-5 space-y-4">
          <h2 className="font-heading font-bold text-lg">
            Papers by Branch
          </h2>
          {byBranch.size === 0 ? (
            <p className="text-sm text-[#525252]">No published papers yet.</p>
          ) : (
            <div className="space-y-2.5">
              {Array.from(byBranch.entries()).map(([code, count]) => (
                <div key={code} className="space-y-1">
                  <div className="flex justify-between text-xs font-heading font-bold">
                    <span>{code}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-3 bg-[#F7F6F2] border border-[#171717] rounded overflow-hidden">
                    <div
                      className="h-full bg-[#B8E0F5]"
                      style={{ width: `${(count / maxBranchCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="nb-card bg-white p-5 space-y-4">
          <h2 className="font-heading font-bold text-lg">
            Pending vs Approved Submissions
          </h2>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-heading font-bold mb-1">
                <span>Pending ({pendingCount})</span>
                <span>{Math.round((pendingCount / totalContrib) * 100)}%</span>
              </div>
              <div className="h-4 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
                <div
                  className="h-full bg-[#FFD43B]"
                  style={{ width: `${(pendingCount / totalContrib) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-heading font-bold mb-1">
                <span>Approved ({approvedCount})</span>
                <span>{Math.round((approvedCount / totalContrib) * 100)}%</span>
              </div>
              <div className="h-4 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
                <div
                  className="h-full bg-[#A7E8BD]"
                  style={{ width: `${(approvedCount / totalContrib) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-heading font-bold mb-1">
                <span>Rejected ({rejectedCount})</span>
                <span>{Math.round((rejectedCount / totalContrib) * 100)}%</span>
              </div>
              <div className="h-4 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
                <div
                  className="h-full bg-[#FF9B9B]"
                  style={{ width: `${(rejectedCount / totalContrib) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recently Uploaded Papers */}
      <div className="nb-card bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-lg">
            Recently Published Papers
          </h2>
          <Link
            href="/admin/question-papers"
            className="text-xs font-heading font-bold inline-flex items-center gap-1 hover:underline"
          >
            Manage all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {(recentPapers ?? []).length === 0 ? (
          <p className="text-sm text-[#525252]">No papers published yet.</p>
        ) : (
          <div className="divide-y-2 divide-[#171717]">
            {(recentPapers ?? []).map((p: Record<string, unknown>) => {
              const sub = p.subjects as {
                subject_code?: string;
                name?: string;
              } | null;
              return (
                <div
                  key={String(p.id)}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <p className="font-heading font-bold">{String(p.title)}</p>
                    <p className="text-xs text-[#525252]">
                      {sub?.subject_code} — {sub?.name}
                    </p>
                  </div>
                  <span className="nb-badge bg-[#F7F6F2]">
                    {String(p.exam_year)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
