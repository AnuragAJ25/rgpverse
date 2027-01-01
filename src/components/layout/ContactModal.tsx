'use client';

import { useEffect } from 'react';
import { X, Mail, ExternalLink } from 'lucide-react';
import {
  CONTRIBUTION_EMAIL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from '@/lib/site-config';
import { trackEvent } from '@/lib/analytics/ga4';

interface ContactModalProps {
  onClose: () => void;
}

export function ContactModal({ onClose }: ContactModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Us"
      onClick={onClose}
    >
      <div
        className="nb-card bg-white w-full max-w-md overflow-hidden nb-animate-step"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#FFD43B] border-b-2 border-[#171717] flex items-center justify-between gap-3">
          <h2 className="font-heading font-bold text-xl">Contact Us</h2>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn bg-white p-1.5"
            aria-label="Close Contact Us modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-sm text-[#525252]">
            Reach out to the RGPVERSE team for question paper contributions,
            syllabus corrections, or feedback.
          </p>

          {/* Email */}
          <a
            href={`mailto:${CONTRIBUTION_EMAIL}`}
            onClick={() =>
              trackEvent('contact_link_click', {
                link_type: 'email',
              })
            }
            className="nb-card nb-card-interactive bg-[#F7F6F2] hover:bg-[#FFD43B]/40 p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 bg-[#FFD43B] border-2 border-[#171717] rounded flex items-center justify-center">
                <Mail className="w-5 h-5" strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#525252]">
                  Email
                </p>
                <p className="font-heading font-bold text-sm sm:text-base truncate">
                  {CONTRIBUTION_EMAIL}
                </p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 text-[#525252]" />
          </a>

          {/* Instagram */}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackEvent('contact_link_click', {
                link_type: 'instagram',
              });
              trackEvent('external_link_click', {
                link_domain: 'instagram.com',
                link_label: 'Instagram',
              });
            }}
            className="nb-card nb-card-interactive bg-[#F7F6F2] hover:bg-[#B8E0F5]/50 p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 bg-[#B8E0F5] border-2 border-[#171717] rounded flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#525252]">
                  Instagram
                </p>
                <p className="font-heading font-bold text-sm sm:text-base truncate">
                  {INSTAGRAM_HANDLE}
                </p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 text-[#525252]" />
          </a>
        </div>
      </div>
    </div>
  );
}
