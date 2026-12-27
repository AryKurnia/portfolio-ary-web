"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon, CloseIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useModal } from "@/components/ui/useModal";
import type { PublicCertificate } from "@/lib/api/types";
import { formatMonth } from "@/lib/format";
import { PdfCanvasViewer } from "./PdfCanvasViewer";

/**
 * Daftar `Certificate Item` (#certificates): desktop/tablet 2 kolom, mobile 1 kolom.
 * View: gambar & PDF → selalu membuka `Overlay/Certificate Viewer` di dalam halaman.
 * Pada mobile / browser tanpa penampil PDF bawaan (`navigator.pdfViewerEnabled === false`),
 * PDF dirender via canvas (`PdfCanvasViewer` + same-origin proxy `/certificates/[id]/file`)
 * sehingga tidak pernah me-redirect ke link MinIO. Verify → `credential_url`.
 * `file == null` → tanpa View; `credential_url == null` → tanpa Verify.
 */
export function CertificateList({ certificates }: { certificates: PublicCertificate[] }) {
  const [viewing, setViewing] = useState<PublicCertificate | null>(null);
  return (
    <>
      <ul className="grid gap-x-16 tablet:grid-cols-2">
        {certificates.map((c, i) => (
          // muncul saat di-scroll; dua kolom → kiri/kanan berselang 70 ms
          <li
            key={c.id}
            data-reveal=""
            style={{ "--reveal-i": i % 2 } as React.CSSProperties}
            className="border-b border-subtle py-6 first:pt-0 tablet:[&:nth-child(2)]:pt-0"
          >
            <CertificateItem certificate={c} onView={() => setViewing(c)} />
          </li>
        ))}
      </ul>
      {viewing && <CertificateViewer certificate={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}

const subtitle = (c: PublicCertificate) => `${c.issuer} · ${formatMonth(c.issued_at)}`;
const isPdfFile = (c: PublicCertificate) => c.file?.mime === "application/pdf";

const noSubscribe = () => () => {};
/**
 * Gunakan renderer PDF canvas pada mobile (< 768 px) atau browser tanpa penampil PDF bawaan
 * (mis. Chrome Android, Safari iOS, in-app browser).
 */
function useUseCanvasPdf() {
  return useSyncExternalStore(
    noSubscribe,
    () =>
      navigator.pdfViewerEnabled === false ||
      window.matchMedia("(max-width: 767px)").matches,
    () => false,
  );
}

function CertificateItem({ certificate: c, onView }: { certificate: PublicCertificate; onView: () => void }) {
  const details = [
    c.expires_at ? `Expires ${formatMonth(c.expires_at)}` : "No expiry",
    c.credential_id && `ID ${c.credential_id}`,
    c.file && (c.file.mime === "application/pdf" ? "PDF" : "Image"),
  ].filter(Boolean);

  return (
    <article>
      <h3 className="text-title">{c.name}</h3>
      <p className="mt-2 text-body-sm text-muted">{subtitle(c)}</p>
      <p className="mt-1 flex flex-wrap gap-x-3 text-caption text-muted">
        {details.map((d) => (
          <span key={d as string}>{d}</span>
        ))}
      </p>
      {(c.file || c.credential_url) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {c.file && (
            <Button size="sm" aria-haspopup="dialog" aria-label={`View ${c.name}`} onClick={onView}>
              View
            </Button>
          )}
          {c.credential_url && (
            <ButtonLink
              href={c.credential_url}
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              icon={<ArrowRightIcon />}
              aria-label={`Verify ${c.name} (opens in a new tab)`}
            >
              Verify
            </ButtonLink>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * `Overlay/Certificate Viewer`: scrim hitam 85%, nama + "Issuer · Mon YYYY" (+ " · PDF"),
 * "Open original", tombol tutup. Gambar `object-fit: contain`; PDF di iframe penampil PDF
 * bawaan browser yang mengisi area (tanpa rasio tetap) + Skeleton selama dimuat.
 * Tutup dengan ×, Esc, atau klik scrim. Iframe lintas origin (storage) — bila nanti ada CSP,
 * `frame-src` harus mengizinkan origin storage.
 */
function CertificateViewer({ certificate: c, onClose }: { certificate: PublicCertificate; onClose: () => void }) {
  const [phase, setPhase] = useState<"enter" | "open" | "closing">("enter");
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setPhase("open"));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const requestClose = useCallback(() => {
    if (phase === "closing") return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setPhase("closing");
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 270);
  }, [phase, onClose]);

  const ref = useModal<HTMLDivElement>(true, requestClose);
  const file = c.file!;
  const isPdf = isPdfFile(c);
  const useCanvasPdf = useUseCanvasPdf();
  const [loaded, setLoaded] = useState(false);
  const isOpen = phase === "open";
  const pdfSrc = file.url.startsWith("/") ? file.url : `/certificates/${c.id}/file`;
  return createPortal(
    <div
      className={`tone-dark fixed inset-0 z-[60] flex items-center justify-center p-4 tablet:p-10 ${
        phase === "closing" ? "pointer-events-none" : ""
      }`}
    >
      <div
        className={`absolute inset-0 bg-black/85 transition-opacity duration-[240ms] ease-out will-change-[opacity] ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={requestClose}
        aria-hidden
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-viewer-title"
        tabIndex={-1}
        style={{
          transform: isOpen
            ? "translate3d(0, 0, 0) scale(1)"
            : phase === "closing"
              ? "translate3d(0, 8px, 0) scale(0.97)"
              : "translate3d(0, 12px, 0) scale(0.96)",
        }}
        className={`relative flex max-h-full w-full max-w-[880px] flex-col gap-5 outline-none transition-[opacity,transform] will-change-[opacity,transform] ${
          phase === "closing"
            ? "duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            : "duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        } ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="certificate-viewer-title" className="text-title">
              {c.name}
            </h2>
            <p className="mt-1 text-body-sm text-muted">
              {subtitle(c)}
              {isPdf && " · PDF"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden tablet:inline-flex">
              <ButtonLink
                href={file.url}
                size="sm"
                target="_blank"
                rel="noopener noreferrer"
                icon={<ArrowRightIcon />}
              >
                Open original
              </ButtonLink>
            </span>
            <button
              type="button"
              aria-label="Close"
              data-autofocus
              onClick={requestClose}
              className="flex size-11 cursor-pointer items-center justify-center rounded-sm border border-strong/40 text-icon transition-[background-color,transform,scale] duration-150 hover:bg-hover active:scale-95"
            >
              <CloseIcon size={18} />
            </button>
          </div>
        </div>
        {isPdf ? (
          useCanvasPdf ? (
            <PdfCanvasViewer src={pdfSrc} fallbackSrc={file.url} title={c.name} />
          ) : (
            <div className="relative h-[calc(100dvh-180px)] w-full overflow-hidden rounded-sm border border-subtle bg-section">
              {!loaded && <Skeleton shape="block" className="absolute inset-4 tablet:inset-8" />}
              <iframe
                // Halaman selebar area, tanpa panel thumbnail (diabaikan browser yang tidak mendukung).
                src={`${file.url}#navpanes=0&view=FitH`}
                title={`Certificate: ${c.name}`}
                onLoad={() => setLoaded(true)}
                // Di luar urutan Tab: fokus di dalam penampil PDF tidak meneruskan Esc/Tab ke halaman.
                // Tetap bisa digulir dengan mouse/sentuh; versi penuh lewat "Open original".
                tabIndex={-1}
                className="size-full border-0"
              />
            </div>
          )
        ) : (
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-sm border border-subtle bg-section">
            {/* eslint-disable-next-line @next/next/no-img-element -- gambar sertifikat dari API (WebP 1600) */}
            <img
              src={file.url}
              width={file.width ?? undefined}
              height={file.height ?? undefined}
              alt={`Certificate: ${c.name}`}
              className="max-h-[calc(100dvh-180px)] w-auto max-w-full object-contain"
            />
          </div>
        )}
        <ButtonLink
          href={file.url}
          size="sm"
          target="_blank"
          rel="noopener noreferrer"
          icon={<ArrowRightIcon />}
          className="self-start tablet:hidden"
        >
          Open original
        </ButtonLink>
      </div>
    </div>,
    document.body,
  );
}
