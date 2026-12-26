"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Renderer PDF berbasis canvas (`pdfjs-dist` legacy build) agar sertifikat PDF selalu
 * tampil langsung di dalam modal pada browser mobile / WebView tanpa redirect ke MinIO.
 */
export function PdfCanvasViewer({
  src,
  fallbackSrc,
  title,
}: {
  src: string;
  fallbackSrc?: string;
  title: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: { destroy: () => Promise<void> } | null = null;
    let pdfDoc: { cleanup: (keepLoadedFonts?: boolean) => Promise<unknown> } | null = null;
    const controller = new AbortController();

    async function fetchPdfBuffer(url: string): Promise<ArrayBuffer> {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    }

    async function loadAndRender() {
      const host = pagesRef.current;
      const container = containerRef.current;
      if (!host || !container) return;

      setStatus("loading");
      setPageCount(0);
      host.innerHTML = "";

      try {
        let buffer: ArrayBuffer;
        try {
          buffer = await fetchPdfBuffer(src);
        } catch (err) {
          if (cancelled || !fallbackSrc || fallbackSrc === src) throw err;
          buffer = await fetchPdfBuffer(fallbackSrc);
        }
        if (cancelled) return;

        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const task = pdfjs.getDocument({ data: buffer });
        loadingTask = task;
        const pdf = await task.promise;
        pdfDoc = pdf;
        if (cancelled) {
          await pdf.cleanup();
          await task.destroy();
          return;
        }

        const total = pdf.numPages;
        setPageCount(total);

        const availableWidth = Math.max(container.clientWidth - 24, 240);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= total; pageNum++) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const cssScale = availableWidth / baseViewport.width;
          const viewport = page.getViewport({ scale: cssScale * dpr });

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = `${Math.floor(baseViewport.width * cssScale)}px`;
          canvas.style.height = `${Math.floor(baseViewport.height * cssScale)}px`;
          canvas.style.display = "block";
          canvas.className = "mx-auto max-w-full rounded-[4px] bg-page shadow-sm";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `Certificate: ${title} (page ${pageNum} of ${total})`);

          await page.render({ canvas, viewport }).promise;
          if (cancelled) return;
          host.appendChild(canvas);
        }

        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    void loadAndRender();

    return () => {
      cancelled = true;
      controller.abort();
      void pdfDoc?.cleanup().catch(() => undefined);
      void loadingTask?.destroy().catch(() => undefined);
    };
  }, [src, fallbackSrc, title]);

  return (
    <div
      ref={containerRef}
      className="relative h-[calc(100dvh-180px)] w-full overflow-y-auto rounded-sm border border-subtle bg-section"
    >
      {status === "loading" && <Skeleton shape="block" className="absolute inset-4 tablet:inset-8" />}

      {status === "error" && (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="max-w-[320px] text-body-sm text-muted">
            Couldn&apos;t preview this PDF inline on this device.
          </p>
          <ButtonLink
            href={fallbackSrc ?? src}
            size="sm"
            target="_blank"
            rel="noopener noreferrer"
            icon={<ArrowRightIcon />}
          >
            Open original
          </ButtonLink>
        </div>
      )}

      {status === "ready" && pageCount > 1 && (
        <p className="sticky top-0 z-10 border-b border-subtle bg-section/95 py-1.5 text-center text-caption text-muted backdrop-blur-sm">
          {pageCount} pages · scroll
        </p>
      )}

      <div ref={pagesRef} className="flex flex-col gap-3 p-3" />
    </div>
  );
}
