'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, AlertTriangle, RotateCw, ExternalLink } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

interface MobilePdfViewerProps {
  url: string;
  title: string;
  zoom: number;
  onLoaded?: () => void;
}

export function MobilePdfViewer({
  url,
  title,
  zoom,
  onLoaded,
}: MobilePdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const onLoadedRef = useRef(onLoaded);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  // Load PDF document via pdfjs-dist
  useEffect(() => {
    let cancelled = false;
    let activeTask: ReturnType<
      typeof import('pdfjs-dist')['getDocument']
    > | null = null;
    let loadedDoc: PDFDocumentProxy | null = null;

    async function loadPdf() {
      setLoading(true);
      setError(null);
      setPdfDoc(null);
      setNumPages(0);

      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        activeTask = pdfjsLib.getDocument({
          url,
          withCredentials: false,
        });

        const doc = await activeTask.promise;
        if (cancelled) {
          await doc.cleanup();
          return;
        }

        loadedDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch {
        if (!cancelled) {
          setError(
            'Unable to render this PDF inline on your device. Please retry or open it directly.'
          );
          setLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
      if (activeTask) {
        activeTask.destroy().catch(() => {});
      }
      if (loadedDoc) {
        loadedDoc.cleanup().catch(() => {});
      }
    };
  }, [url, retryToken]);

  // Render pages onto canvases when document or zoom changes
  useEffect(() => {
    if (!pdfDoc || numPages === 0) return;
    const doc = pdfDoc;
    let cancelled = false;
    const renderTasks: Array<{ cancel: () => void }> = [];

    async function renderAllPages() {
      const containerWidth = Math.max(
        (containerRef.current?.clientWidth ?? 320) - 16,
        240
      );
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      try {
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          if (cancelled) return;
          const canvas = canvasRefs.current[pageNum - 1];
          if (!canvas) continue;

          const page = await doc.getPage(pageNum);
          if (cancelled) return;

          const unscaledViewport = page.getViewport({ scale: 1 });
          const baseScale = containerWidth / unscaledViewport.width;
          const displayScale = baseScale * zoom;
          const viewport = page.getViewport({ scale: displayScale });

          const context = canvas.getContext('2d');
          if (!context) continue;

          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;

          context.setTransform(dpr, 0, 0, dpr, 0, 0);

          const task = page.render({
            canvasContext: context,
            canvas,
            viewport,
          });
          renderTasks.push(task);
          await task.promise;
        }

        if (!cancelled) {
          setLoading(false);
          onLoadedRef.current?.();
        }
      } catch (err) {
        // Ignore cancellation errors triggered by zoom/unmount
        if (
          !cancelled &&
          !(err instanceof Error && err.name === 'RenderingCancelledException')
        ) {
          setError(
            'Unable to render PDF pages cleanly. Please retry or open it directly.'
          );
          setLoading(false);
        }
      }
    }

    renderAllPages();

    return () => {
      cancelled = true;
      for (const task of renderTasks) {
        try {
          task.cancel();
        } catch {
          // Ignore cancel error
        }
      }
    };
  }, [pdfDoc, numPages, zoom]);

  if (error) {
    return (
      <div className="w-full h-[68vh] border-2 border-[#171717] rounded bg-white flex flex-col items-center justify-center p-6 text-center gap-4">
        <AlertTriangle className="w-8 h-8 text-[#171717]" />
        <div className="space-y-1 max-w-sm">
          <p className="font-heading font-bold text-sm">PDF Preview Error</p>
          <p className="text-xs text-[#525252]">{error}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRetryToken((t) => t + 1)}
            className="nb-btn bg-[#FFD43B] px-3.5 py-2 text-xs"
          >
            <RotateCw className="w-3.5 h-3.5" /> Retry
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-btn bg-white px-3.5 py-2 text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open PDF
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={title}
      className="relative w-full h-[68vh] overflow-auto border-2 border-[#171717] rounded bg-[#E5E5E0] p-2 select-none"
    >
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-2.5 text-[#171717]">
          <Loader2 className="w-6 h-6 animate-spin" />
          <p className="text-xs font-heading font-bold">Loading PDF pages...</p>
        </div>
      )}

      <div className="flex flex-col items-center gap-3">
        {Array.from({ length: numPages }, (_, index) => (
          <div
            key={index}
            className="bg-white border border-[#171717]/30 shadow-sm overflow-hidden"
          >
            <canvas
              ref={(el) => {
                canvasRefs.current[index] = el;
              }}
              className="block"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
