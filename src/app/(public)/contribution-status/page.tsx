'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';

interface StatusResponse {
  referenceId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  paperTitle: string | null;
  examYear: number;
  examSession: string | null;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
  branch: { code: string; name: string } | null;
  semester: { name: string } | null;
  subject: { subject_code: string; name: string; slug: string } | null;
  examinationType: { name: string; slug: string } | null;
}

function StatusCheckerInner() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [refInput, setRefInput] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StatusResponse | null>(null);

  const lookupStatus = async (ref: string) => {
    const trimmed = ref.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(
        `/api/contributions/status?ref=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not find contribution.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Network error while checking status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialRef) return;
    let active = true;
    const trimmed = initialRef.trim().toUpperCase();
    if (!trimmed) return;

    fetch(`/api/contributions/status?ref=${encodeURIComponent(trimmed)}`)
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data.error || 'Could not find contribution.');
        } else {
          setResult(data);
        }
      })
      .catch(() => {
        if (active) setError('Network error while checking status.');
      });

    return () => {
      active = false;
    };
  }, [initialRef]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupStatus(refInput);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="nb-card bg-white p-5 sm:p-6 space-y-4">
        <label className="block font-heading font-bold text-sm">
          Enter Contribution Reference ID
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="e.g. RGPV-2026-A1B2C3D4"
            className="nb-input font-heading uppercase tracking-wider"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="nb-btn bg-[#FFD43B] px-6 py-3 text-sm shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>Check Status</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="nb-card bg-[#FF9B9B] p-5 flex items-center gap-3 text-sm font-medium">
          <XCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="nb-card bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#171717]">
            <div>
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-[#525252]">
                Reference ID
              </p>
              <p className="font-heading font-bold text-xl">
                {result.referenceId}
              </p>
            </div>

            {result.status === 'PENDING' && (
              <span className="nb-badge bg-[#FFD43B] text-sm px-3.5 py-1.5">
                <Clock className="w-4 h-4" /> Pending Review
              </span>
            )}
            {result.status === 'APPROVED' && (
              <span className="nb-badge bg-[#A7E8BD] text-sm px-3.5 py-1.5">
                <CheckCircle2 className="w-4 h-4" /> Approved & Published
              </span>
            )}
            {result.status === 'REJECTED' && (
              <span className="nb-badge bg-[#FF9B9B] text-sm px-3.5 py-1.5">
                <XCircle className="w-4 h-4" /> Rejected
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#525252] font-semibold">Subject</p>
              <p className="font-heading font-bold">
                {result.subject
                  ? `${result.subject.subject_code} — ${result.subject.name}`
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525252] font-semibold">
                Branch & Semester
              </p>
              <p className="font-heading font-bold">
                {result.branch?.code ?? '—'} • {result.semester?.name ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525252] font-semibold">
                Examination
              </p>
              <p className="font-heading font-bold">
                {result.examinationType?.name ?? '—'} ({result.examYear}
                {result.examSession ? `, ${result.examSession}` : ''})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525252] font-semibold">
                Submitted On
              </p>
              <p className="font-heading font-bold">
                {new Date(result.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {result.status === 'REJECTED' && result.rejectionReason && (
            <div className="nb-card bg-[#FF9B9B]/40 p-4 text-sm">
              <p className="font-heading font-bold text-xs uppercase tracking-wider mb-1">
                Rejection Reason
              </p>
              <p>{result.rejectionReason}</p>
            </div>
          )}

          {result.status === 'APPROVED' && result.subject && (
            <Link
              href={`/subjects/${result.subject.slug}/${result.examinationType?.slug ?? 'mid-sem-1'}`}
              className="nb-btn bg-[#A7E8BD] px-5 py-2.5 text-sm"
            >
              View Published Paper <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function ContributionStatusPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[{ label: 'Contribution Status' }]}
        backHref="/"
        backLabel="Home"
      />

      <div className="mb-8 space-y-2">
        <span className="nb-badge bg-[#B8E0F5]">Public Tracker</span>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl">
          Track Contribution Status
        </h1>
        <p className="text-[#525252]">
          Enter your unique reference ID to check whether your submitted paper
          is pending review, approved, or rejected.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="nb-card bg-white p-8 text-center">Loading...</div>
        }
      >
        <StatusCheckerInner />
      </Suspense>
    </div>
  );
}
