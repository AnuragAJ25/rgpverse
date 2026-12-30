'use client';

import { useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Eye,
  Download,
  Calendar,
  X,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import type { QuestionPaper } from '@/types/database';
import { formatBytes, getPublicPaperUrl } from '@/lib/utils';

interface PaperCardListProps {
  papers: QuestionPaper[];
  emptyMessage?: string;
}

export function PaperCardList({
  papers,
  emptyMessage = 'No question papers have been uploaded for this examination yet.',
}: PaperCardListProps) {
  const [previewPaper, setPreviewPaper] = useState<QuestionPaper | null>(null);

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
                onClick={() => setPreviewPaper(paper)}
                className="relative h-44 bg-[#F7F6F2] border-b-2 border-[#171717] flex items-center justify-center overflow-hidden group text-left w-full cursor-pointer"
              >
                {!isPdf && url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt={paper.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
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
                  <Eye className="w-3.5 h-3.5" /> Preview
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
                    onClick={() => setPreviewPaper(paper)}
                    className="nb-btn bg-[#FFD43B] px-3 py-2 text-xs flex-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Paper
                  </button>
                  {paper.allow_download && url && (
                    <a
                      href={url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nb-btn bg-white px-3 py-2 text-xs"
                      aria-label={`Download ${paper.title}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {previewPaper && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewPaper.title}
          onClick={() => setPreviewPaper(null)}
        >
          <div
            className="nb-card bg-white w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#FFD43B] border-b-2 border-[#171717] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-base truncate">
                  {previewPaper.title}
                </h3>
                <p className="text-xs font-medium text-[#171717]/80">
                  {previewPaper.exam_session
                    ? `${previewPaper.exam_session} `
                    : ''}
                  {previewPaper.exam_year} •{' '}
                  {formatBytes(previewPaper.file_size_bytes)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewPaper.allow_download && (
                  <a
                    href={getPublicPaperUrl(previewPaper.file_path)}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nb-btn bg-white px-3 py-1.5 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  className="nb-btn bg-white p-1.5"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#F7F6F2] p-4 flex items-center justify-center min-h-[55vh]">
              {previewPaper.file_type === 'application/pdf' ? (
                <div className="w-full h-[70vh] flex flex-col gap-3">
                  <iframe
                    src={`${getPublicPaperUrl(previewPaper.file_path)}#toolbar=${previewPaper.allow_download ? 1 : 0}`}
                    title={previewPaper.title}
                    className="w-full flex-1 border-2 border-[#171717] rounded bg-white"
                  />
                  {previewPaper.allow_download && (
                    <a
                      href={getPublicPaperUrl(previewPaper.file_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-heading font-bold self-end hover:underline"
                    >
                      Open PDF in new tab <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getPublicPaperUrl(previewPaper.file_path)}
                  alt={previewPaper.title}
                  className="max-w-full max-h-[75vh] object-contain border-2 border-[#171717] rounded bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
