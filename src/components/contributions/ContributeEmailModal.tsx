'use client';

import { useState, useEffect } from 'react';
import { X, Mail, Copy, Check, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { CONTRIBUTION_EMAIL } from '@/lib/site-config';
import { trackEvent } from '@/lib/analytics/ga4';

interface ContributeEmailModalProps {
  onClose: () => void;
  contextSubject?: string;
  contextExam?: string;
}

export function ContributeEmailModal({
  onClose,
  contextSubject,
  contextExam,
}: ContributeEmailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const mailSubject = encodeURIComponent(
    contextSubject
      ? `RGPVERSE Question Paper: ${contextSubject}${contextExam ? ` (${contextExam})` : ''}`
      : 'RGPVERSE Question Paper Contribution'
  );
  const mailBody = encodeURIComponent(
    `Hello RGPVERSE Team,\n\nI would like to contribute a question paper.\n\nBranch:\nSemester:\nSubject Code & Name: ${contextSubject || ''}\nExam Type (Mid Sem 1 / Mid Sem 2): ${contextExam || ''}\nExam Year:\n\n(Please attach the PDF or clear images of the paper.)`
  );
  const mailtoHref = `mailto:${CONTRIBUTION_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTRIBUTION_EMAIL);
      setCopied(true);
      trackEvent('contribution_email_copy', {
        context_subject: contextSubject,
        context_exam: contextExam,
      });
      toast.success('Contribution email copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy email. Please copy it manually.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Contribute a Question Paper"
      onClick={onClose}
    >
      <div
        className="nb-card bg-white w-full max-w-lg overflow-hidden nb-animate-step"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#FFD43B] border-b-2 border-[#171717] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5" strokeWidth={2.5} />
            <h2 className="font-heading font-bold text-lg">
              Contribute a Paper via Email
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn bg-white p-1.5"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-sm text-[#525252] leading-relaxed">
            Public file uploads are disabled to keep the repository verified and
            spam-free. Please send your question paper PDF or clear images to
            our official contribution email:
          </p>

          <div className="nb-card bg-[#F7F6F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <code className="font-heading font-bold text-sm sm:text-base break-all">
              {CONTRIBUTION_EMAIL}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="nb-btn bg-white px-3.5 py-2 text-xs shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Email
                </>
              )}
            </button>
          </div>

          <div className="text-xs text-[#525252] space-y-1.5 bg-[#B8E0F5]/30 border-2 border-[#171717] rounded-md p-3.5">
            <p className="font-heading font-bold text-[#171717]">
              Please include in your email:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Academic Year, Branch &amp; Semester</li>
              <li>Subject Code &amp; Subject Name</li>
              <li>Mid Sem 1 or Mid Sem 2 &amp; Examination Year</li>
              <li>PDF or clear, readable images of the paper</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="nb-btn bg-white px-4 py-2 text-xs sm:text-sm"
            >
              Close
            </button>
            <a
              href={mailtoHref}
              onClick={() =>
                trackEvent('contribution_mailto_click', {
                  context_subject: contextSubject,
                  context_exam: contextExam,
                })
              }
              className="nb-btn bg-[#FFD43B] px-4 py-2 text-xs sm:text-sm"
            >
              <Mail className="w-4 h-4" />
              <span>Open Email App</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
