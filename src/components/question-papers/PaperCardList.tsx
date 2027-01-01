'use client';

import { useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Eye,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import type { QuestionPaper } from '@/types/database';
import { formatBytes, getPublicPaperUrl } from '@/lib/utils';
import { ViewOnlyPaperModal } from '@/components/question-papers/ViewOnlyPaperModal';
import {
  trackPaperOpen,
  type PaperAnalyticsContext,
} from '@/lib/analytics/ga4';

interface PaperCardListProps {
  papers: QuestionPaper[];
  emptyMessage?: string;
  analyticsContext?: PaperAnalyticsContext;
}

export function PaperCardList({
  papers,
  emptyMessage = 'No question papers have been uploaded for this examination yet.',
  analyticsContext,
}: PaperCardListProps) {
  const [previewPaper, setPreviewPaper] = useState<QuestionPaper | null>(null);

  const handleOpenPaper = (paper: QuestionPaper) => {
    trackPaperOpen(paper, analyticsContext);
    setPreviewPaper(paper);
  };

  if (papers.length === 0) {
    return (
      <div className="nb-card p-8 text-center bg-white">
        <FileText className="w-10 h-10 mx-auto mb-3 text-[#525252]" />
        <h3 className="font-heading font-bold text-lg mb-1">
          No Papers Available Yet
        </h3>
        <p className="text-sm text-[#525252] max-w-md mx-auto">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {papers.map((paper) => {
          const url = getPublicPaperUrl(paper.file_path);
          const isPdf = paper.file_type === 'application/pdf';
          const uploadDate = new Date(paper.created_at).toLocaleDateString(
            'en-IN',
            { day: 'numeric', month: 'short', year: 'numeric' }
          );

          return (
            <article
              key={paper.id}
              className="nb-card nb-card-interactive flex flex-col overflow-hidden"
            >
              {/* Thumbnail / Preview Header */}
              <button
                type="button"
                onClick={() => handleOpenPaper(paper)}
                onContextMenu={(e) => e.preventDefault()}
                className="relative h-44 bg-[#F7F6F2] border-b-2 border-[#171717] flex items-center justify-center overflow-hidden group text-left w-full cursor-pointer select-none"
              >
                {!isPdf && url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt={paper.title}
                    loading="lazy"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200 select-none"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-[#525252]">
                    {isPdf ? (
                      <FileText className="w-12 h-12 text-[#171717]" />
                    ) : (
                      <ImageIcon className="w-12 h-12 text-[#171717]" />
                    )}
                    <span className="text-xs font-heading font-bold uppercase tracking-wider px-2 py-0.5 bg-[#FFD43B] border-2 border-[#171717] rounded text-[#171717]">
                      {isPdf ? 'PDF Document' : 'Image Preview'}
                    </span>
                  </div>
                )}
                <span className="absolute bottom-2.5 right-2.5 nb-badge bg-white">
                  <Eye className="w-3.5 h-3.5" /> View Only
                </span>
              </button>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="nb-badge bg-[#B8E0F5]">
                      {paper.exam_session
                        ? `${paper.exam_session} ${paper.exam_year}`
                        : paper.exam_year}
                    </span>
                    <span className="nb-badge bg-[#A7E8BD]">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-base leading-snug">
                    {paper.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-[#525252]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Uploaded {uploadDate}
                    </span>
                    <span>•</span>
                    <span>{formatBytes(paper.file_size_bytes)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t-2 border-[#171717]">
                  <button
                    type="button"
                    onClick={() => handleOpenPaper(paper)}
                    className="nb-btn bg-[#FFD43B] px-3 py-2 text-xs flex-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Paper
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* View-Only Preview Modal */}
      {previewPaper && (
        <ViewOnlyPaperModal
          paper={previewPaper}
          analyticsContext={analyticsContext}
          onClose={() => setPreviewPaper(null)}
        />
      )}
    </>
  );
}
