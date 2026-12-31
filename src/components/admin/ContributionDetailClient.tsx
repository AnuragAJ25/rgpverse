'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  CheckCircle2,
  XCircle,
  Trash2,
  Save,
  Loader2,
  FileText,
} from 'lucide-react';
import type { Contribution, ExaminationType, Subject } from '@/types/database';
import { formatBytes } from '@/lib/utils';

interface ContributionDetailClientProps {
  contribution: Contribution;
  subjects: Subject[];
  examTypes: ExaminationType[];
}

export function ContributionDetailClient({
  contribution,
  subjects,
  examTypes,
}: ContributionDetailClientProps) {
  const router = useRouter();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(true);

  const [paperTitle, setPaperTitle] = useState(contribution.paper_title || '');
  const [examYear, setExamYear] = useState(contribution.exam_year);
  const [examSession, setExamSession] = useState(contribution.exam_session || '');
  const [subjectId, setSubjectId] = useState(contribution.subject_id || '');
  const [examTypeId, setExamTypeId] = useState(
    contribution.examination_type_id || ''
  );
  const [moderationNotes, setModerationNotes] = useState(
    contribution.moderation_notes || ''
  );
  const [rejectionReason, setRejectionReason] = useState(
    contribution.rejection_reason || ''
  );
  const [allowDownload, setAllowDownload] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadPreview = async () => {
    setLoadingPreview(true);
    setPreviewError(null);
    try {
      const res = await fetch(`/api/admin/contributions/${contribution.id}/preview`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.signedUrl) {
        setPreviewUrl(null);
        setPreviewError(data.error || 'Preview unavailable');
        return;
      }
      setPreviewUrl(data.signedUrl);
    } catch {
      setPreviewUrl(null);
      setPreviewError('Network error while loading preview.');
    } finally {
      setLoadingPreview(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/contributions/${contribution.id}/preview`, {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (res) => ({
        ok: res.ok,
        data: await res.json().catch(() => ({})),
      }))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.signedUrl) {
          setPreviewUrl(null);
          setPreviewError(data.error || 'Preview unavailable');
        } else {
          setPreviewUrl(data.signedUrl);
          setPreviewError(null);
        }
      })
      .catch(() => {
        if (active) {
          setPreviewUrl(null);
          setPreviewError('Network error while loading preview.');
        }
      })
      .finally(() => {
        if (active) setLoadingPreview(false);
      });

    return () => {
      active = false;
    };
  }, [contribution.id]);

  const saveMetadata = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/contributions/${contribution.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paper_title: paperTitle,
          exam_year: Number(examYear),
          exam_session: examSession,
          subject_id: subjectId,
          examination_type_id: examTypeId,
          moderation_notes: moderationNotes,
        }),
      });
      if (!res.ok) throw new Error('Update failed');
      toast.success('Metadata saved');
      router.refresh();
    } catch {
      toast.error('Failed to save metadata');
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = async () => {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/contributions/${contribution.id}/approve`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ allowDownload, moderationNotes }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Approval failed');
        return;
      }
      toast.success('Contribution approved and published!');
      router.refresh();
    } catch {
      toast.error('Network error during approval');
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please enter a rejection reason.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/contributions/${contribution.id}/reject`,
        {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rejectionReason, moderationNotes }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Rejection failed');
        return;
      }
      toast.success('Contribution marked as rejected.');
      router.refresh();
    } catch {
      toast.error('Network error during rejection');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Permanently delete this contribution and its private file?')) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/contributions/${contribution.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Contribution deleted');
      router.push('/admin/contributions');
    } catch {
      toast.error('Failed to delete contribution');
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Private File Preview */}
      <div className="lg:col-span-7 nb-card bg-white p-4 space-y-3">
        <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
          <h2 className="font-heading font-bold text-base flex items-center gap-2">
            <FileText className="w-4 h-4" /> Private Submission Preview
          </h2>
          <span className="text-xs text-[#525252]">
            {contribution.file_type} • {formatBytes(contribution.file_size_bytes)}
          </span>
        </div>

        <div className="min-h-[450px] bg-[#F7F6F2] border-2 border-[#171717] rounded flex items-center justify-center p-2">
          {loadingPreview ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : !previewUrl ? (
            <div className="text-center space-y-3 p-4">
              <p className="text-sm font-medium text-[#525252]">
                {previewError || 'Preview unavailable'}
              </p>
              <button
                type="button"
                onClick={loadPreview}
                className="nb-btn bg-white px-3.5 py-1.5 text-xs"
              >
                Retry Preview
              </button>
            </div>
          ) : contribution.file_type === 'application/pdf' ? (
            <iframe
              src={previewUrl}
              title="Submission PDF Preview"
              className="w-full h-[550px] bg-white rounded"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Submission Preview"
              onError={() => {
                setPreviewUrl(null);
                setPreviewError('Failed to load image preview. The signed URL may have expired.');
              }}
              className="max-w-full max-h-[550px] object-contain"
            />
          )}
        </div>
      </div>

      {/* Right: Metadata & Moderation Controls */}
      <div className="lg:col-span-5 space-y-5">
        <div className="nb-card bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <code className="font-heading font-bold text-sm">
              {contribution.reference_id}
            </code>
            <span
              className={`nb-badge ${
                contribution.status === 'APPROVED'
                  ? 'bg-[#A7E8BD]'
                  : contribution.status === 'REJECTED'
                    ? 'bg-[#FF9B9B]'
                    : 'bg-[#FFD43B]'
              }`}
            >
              {contribution.status}
            </span>
          </div>

          <div className="text-xs text-[#525252] space-y-1">
            <p>
              <strong>Contributor:</strong>{' '}
              {contribution.contributor_name || 'Anonymous'}{' '}
              {contribution.contributor_email
                ? `(${contribution.contributor_email})`
                : ''}
            </p>
            {contribution.notes && (
              <p>
                <strong>Contributor Notes:</strong> {contribution.notes}
              </p>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t-2 border-[#171717]">
            <div>
              <label className="block text-xs font-heading font-bold mb-1">
                Paper Title
              </label>
              <input
                type="text"
                value={paperTitle}
                onChange={(e) => setPaperTitle(e.target.value)}
                className="nb-input py-1.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-heading font-bold mb-1">
                Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="nb-input py-1.5 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject_code} — {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-heading font-bold mb-1">
                  Exam Type
                </label>
                <select
                  value={examTypeId}
                  onChange={(e) => setExamTypeId(e.target.value)}
                  className="nb-input py-1.5 text-sm"
                >
                  {examTypes.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-heading font-bold mb-1">
                  Exam Year
                </label>
                <input
                  type="number"
                  value={examYear}
                  onChange={(e) => setExamYear(Number(e.target.value))}
                  className="nb-input py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading font-bold mb-1">
                Exam Session
              </label>
              <input
                type="text"
                value={examSession}
                onChange={(e) => setExamSession(e.target.value)}
                className="nb-input py-1.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-heading font-bold mb-1">
                Internal Moderation Notes (Private)
              </label>
              <textarea
                rows={2}
                value={moderationNotes}
                onChange={(e) => setModerationNotes(e.target.value)}
                className="nb-input py-1.5 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={saveMetadata}
              disabled={busy}
              className="nb-btn bg-white px-4 py-2 text-xs w-full"
            >
              <Save className="w-3.5 h-3.5" /> Save Metadata Changes
            </button>
          </div>
        </div>

        {contribution.status === 'PENDING' && (
          <div className="nb-card bg-white p-5 space-y-4">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
                className="w-4 h-4 accent-[#171717]"
              />
              <span>Enable public download for this paper</span>
            </label>

            <button
              type="button"
              onClick={handleApprove}
              disabled={busy}
              className="nb-btn bg-[#A7E8BD] px-4 py-2.5 text-sm w-full"
            >
              <CheckCircle2 className="w-4 h-4" /> Approve & Publish Paper
            </button>

            <div className="pt-3 border-t-2 border-[#171717] space-y-2">
              <input
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Reason for rejection (visible on status check)"
                className="nb-input py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={handleReject}
                disabled={busy}
                className="nb-btn bg-[#FF9B9B] px-4 py-2 text-sm w-full"
              >
                <XCircle className="w-4 h-4" /> Reject Submission
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          className="nb-btn bg-white px-4 py-2 text-xs text-red-700 w-full"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete Submission Permanently
        </button>
      </div>
    </div>
  );
}
