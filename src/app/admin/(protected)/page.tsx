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
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const db = await createClient();
  if (!db) {
    return (
      <div className="nb-card bg-[#FFD43B] p-6">
        <h1 className="font-heading font-bold text-2xl">
          Supabase Configuration Required
        </h1>
        <p className="text-sm mt-2">
          Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>.
        </p>
      </div>
    );
  }

  const [
    papersRes,
    branchesRes,
    subjectsRes,
    contribsRes,
    recentPapersRes,
    recentLogsRes,
  ] = await Promise.all([
    db
      .from('question_papers')
      .select('*', { count: 'exact', head: true })
      .eq('is_visible', true)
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
      .limit(5),
    db
      .from('admin_activity_logs')
      .select('id, action, entity_type, created_at, admin_profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  const errors = [
    papersRes.error,
    branchesRes.error,
    subjectsRes.error,
    contribsRes.error,
    recentPapersRes.error,
    recentLogsRes.error,
  ].filter(Boolean);

  const contribList = contribsRes.data ?? [];
  const pendingCount = contribList.filter((c) => c.status === 'PENDING').length;
  const approvedCount = contribList.filter((c) => c.status === 'APPROVED').length;
  const rejectedCount = contribList.filter((c) => c.status === 'REJECTED').length;
  const totalContrib = Math.max(1, contribList.length);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl">
            Administrator Overview
          </h1>
          <p className="text-sm text-[#525252]">
            Live repository metrics, contribution status, and recent admin
            activity.
          </p>
        </div>
        <Link
          href="/admin/contributions"
          className="nb-btn bg-[#FFD43B] px-4 py-2.5 text-sm"
        >
          <Inbox className="w-4 h-4" /> Review Queue ({pendingCount})
        </Link>
      </div>

      {errors.length > 0 && (
        <div className="nb-card bg-[#FF9B9B] p-4 flex items-start gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-heading font-bold">
              Some dashboard queries returned errors
            </p>
            <p className="text-xs mt-1">
              {errors[0]?.code}: {errors[0]?.message}
            </p>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="nb-card bg-white p-5">
          <div className="flex items-center justify-between text-[#525252] mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Published Papers
            </span>
            <FileText className="w-5 h-5 text-[#171717]" />
          </div>
          <p className="font-heading font-bold text-3xl">
            {papersRes.count ?? 0}
          </p>
        </div>

        <div className="nb-card bg-[#FFD43B]/45 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Pending Contributions
            </span>
            <Clock className="w-5 h-5" />
          </div>
          <p className="font-heading font-bold text-3xl">{pendingCount}</p>
        </div>

        <div className="nb-card bg-[#A7E8BD]/55 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Approved Contributions
            </span>
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="font-heading font-bold text-3xl">{approvedCount}</p>
        </div>

        <div className="nb-card bg-[#FF9B9B]/55 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-heading font-bold uppercase">
              Rejected Contributions
            </span>
            <XCircle className="w-5 h-5" />
          </div>
          <p className="font-heading font-bold text-3xl">{rejectedCount}</p>
        </div>
      </div>

      {/* Repository Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/admin/branches"
          className="nb-card nb-card-interactive bg-white p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <GitBranch className="w-6 h-6" />
            <div>
              <p className="text-xs font-heading font-bold uppercase text-[#525252]">
                Active Branches
              </p>
              <p className="font-heading font-bold text-2xl">
                {branchesRes.count ?? 0}
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5" />
        </Link>

        <Link
          href="/admin/subjects"
          className="nb-card nb-card-interactive bg-white p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6" />
            <div>
              <p className="text-xs font-heading font-bold uppercase text-[#525252]">
                Verified Subjects
              </p>
              <p className="font-heading font-bold text-2xl">
                {subjectsRes.count ?? 0}
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>

      {/* Submission Breakdown */}
      <div className="nb-card bg-white p-5 space-y-4">
        <h2 className="font-heading font-bold text-lg">
          Contribution Breakdown ({contribList.length} Total)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="flex justify-between text-xs font-heading font-bold mb-1">
              <span>Pending ({pendingCount})</span>
              <span>{Math.round((pendingCount / totalContrib) * 100)}%</span>
            </div>
            <div className="h-3.5 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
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
            <div className="h-3.5 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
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
            <div className="h-3.5 bg-[#F7F6F2] border-2 border-[#171717] rounded overflow-hidden">
              <div
                className="h-full bg-[#FF9B9B]"
                style={{ width: `${(rejectedCount / totalContrib) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Recently Published Papers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="nb-card bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg flex items-center gap-2">
              <Activity className="w-5 h-5" /> Recent Activity
            </h2>
            <Link
              href="/admin/analytics"
              className="text-xs font-heading font-bold inline-flex items-center gap-1 hover:underline"
            >
              View logs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {(recentLogsRes.data ?? []).length === 0 ? (
            <p className="text-sm text-[#525252]">
              No administrator activity recorded yet.
            </p>
          ) : (
            <div className="divide-y-2 divide-[#171717]">
              {(recentLogsRes.data ?? []).map((log: Record<string, unknown>) => {
                const adm = log.admin_profiles as {
                  full_name?: string;
                } | null;
                return (
                  <div
                    key={String(log.id)}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="nb-badge bg-[#B8E0F5]">
                        {String(log.action)}
                      </span>
                      <span className="ml-2 text-[#525252]">
                        {adm?.full_name || 'Admin'} • {String(log.entity_type)}
                      </span>
                    </div>
                    <span className="text-[#525252] whitespace-nowrap">
                      {new Date(String(log.created_at)).toLocaleDateString(
                        'en-IN'
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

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

          {(recentPapersRes.data ?? []).length === 0 ? (
            <p className="text-sm text-[#525252]">No papers published yet.</p>
          ) : (
            <div className="divide-y-2 divide-[#171717]">
              {(recentPapersRes.data ?? []).map((p: Record<string, unknown>) => {
                const sub = p.subjects as {
                  subject_code?: string;
                  name?: string;
                } | null;
                return (
                  <div
                    key={String(p.id)}
                    className="py-2.5 flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-heading font-bold truncate">
                        {String(p.title)}
                      </p>
                      <p className="text-xs text-[#525252]">
                        {sub?.subject_code} — {sub?.name}
                      </p>
                    </div>
                    <span className="nb-badge bg-[#F7F6F2] shrink-0">
                      {String(p.exam_year)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
