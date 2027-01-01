'use client';

import { useState, useEffect, useRef } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Eye } from 'lucide-react';
import type { QuestionPaper } from '@/types/database';
import { formatBytes, getPublicPaperUrl } from '@/lib/utils';
import {
  trackPaperView,
  type PaperAnalyticsContext,
} from '@/lib/analytics/ga4';
import { MobilePdfViewer } from '@/components/question-papers/MobilePdfViewer';

interface ViewOnlyPaperModalProps {
  paper: QuestionPaper;
  subtitle?: string;
  analyticsContext?: PaperAnalyticsContext;
  onClose: () => void;
}

export function ViewOnlyPaperModal({
  paper,
  subtitle,
  analyticsContext,
  onClose,
}: ViewOnlyPaperModalProps) {
  const [zoom, setZoom] = useState(1);
  const [useMobilePdfViewer, setUseMobilePdfViewer] = useState(false);
  const hasTrackedViewRef = useRef(false);
  const url = getPublicPaperUrl(paper.file_path);
  const isPdf = paper.file_type === 'application/pdf';
  const showZoomControls = !isPdf || useMobilePdfViewer;

  useEffect(() => {
    const checkMobile = () => {
      const isNarrowViewport = window.innerWidth < 768;
      const isMobileUa =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
      setUseMobilePdfViewer(isNarrowViewport || isMobileUa);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleViewerLoaded = () => {
    if (hasTrackedViewRef.current) return;
    hasTrackedViewRef.current = true;
    trackPaperView(paper, analyticsContext);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const zoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
  const resetZoom = () => setZoom(1);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={paper.title}
      onClick={onClose}
    >
      <div
        className="nb-card bg-white w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#FFD43B] border-b-2 border-[#171717] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="nb-badge bg-white text-[10px]">
                <Eye className="w-3 h-3" /> View Only
              </span>
              <h3 className="font-heading font-bold text-sm sm:text-base truncate">
                {paper.title}
              </h3>
            </div>
            <p className="text-xs font-medium text-[#171717]/80 mt-0.5 truncate">
              {subtitle ? `${subtitle} • ` : ''}
              {paper.exam_session ? `${paper.exam_session} ` : ''}
              {paper.exam_year} • {formatBytes(paper.file_size_bytes)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showZoomControls && (
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={zoomOut}
                  className="nb-btn bg-white p-1.5"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-2 py-1 text-xs font-heading font-bold bg-white border-2 border-[#171717] rounded min-w-[3.25rem] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={zoomIn}
                  className="nb-btn bg-white p-1.5"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={resetZoom}
                  className="nb-btn bg-white p-1.5"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="nb-btn bg-white p-1.5"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Zoom Controls */}
        {showZoomControls && (
          <div className="sm:hidden px-3 py-2 bg-[#F7F6F2] border-b-2 border-[#171717] flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={zoomOut}
              className="nb-btn bg-white px-2.5 py-1 text-xs"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 py-1 text-xs font-heading font-bold bg-white border-2 border-[#171717] rounded min-w-[3.5rem] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              className="nb-btn bg-white px-2.5 py-1 text-xs"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              className="nb-btn bg-white px-2.5 py-1 text-xs"
              aria-label="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Embedded Viewer */}
        <div className="flex-1 overflow-auto bg-[#F7F6F2] p-2 sm:p-4 flex items-center justify-center min-h-[60vh] select-none">
          {!url ? (
            <p className="text-sm text-[#525252] font-medium">
              Preview unavailable for this paper.
            </p>
          ) : isPdf ? (
            useMobilePdfViewer ? (
              <MobilePdfViewer
                url={url}
                title={paper.title}
                zoom={zoom}
                onLoaded={handleViewerLoaded}
              />
            ) : (
              <iframe
                src={`${url}#toolbar=0&navpanes=0&scrollbar=1`}
                title={paper.title}
                onLoad={handleViewerLoaded}
                className="w-full h-[72vh] border-2 border-[#171717] rounded bg-white"
              />
            )
          ) : (
            <div className="w-full h-[72vh] overflow-auto border-2 border-[#171717] rounded bg-white flex items-start justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={paper.title}
                draggable={false}
                onLoad={handleViewerLoaded}
                onContextMenu={(e) => e.preventDefault()}
                className="max-w-none transition-transform duration-150 origin-top select-none"
                style={{
                  width: `${zoom * 100}%`,
                  maxWidth: zoom === 1 ? '100%' : 'none',
                }}
              />
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="px-4 py-2 bg-white border-t-2 border-[#171717] text-[11px] text-[#525252] flex flex-wrap items-center justify-between gap-2">
          <span>
            View-only mode · Direct download controls are disabled on the public
            interface.
          </span>
          <span className="hidden sm:inline">Press Esc to close</span>
        </div>
      </div>
    </div>
  );
}
