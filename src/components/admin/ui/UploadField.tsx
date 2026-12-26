"use client";

import { useId, useRef, useState } from "react";
import { UploadIcon } from "@/components/icons";
import { Button, Spinner } from "@/components/ui/Button";
import { api, type UploadedImage, type UploadKind } from "@/lib/api/admin-resources";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format";
import { FieldError } from "./FormField";

const MB = 1024 * 1024;
/** Batas ukuran per jenis upload (openapi.yaml `POST /admin/uploads`). */
const MAX_MB: Record<UploadKind, number> = {
  project_image: 2,
  skill_logo: 2,
  profile_photo: 2,
  certificate_file: 5,
};

const ACCEPT: Record<UploadKind, string> = {
  project_image: "image/png,image/jpeg,image/webp",
  skill_logo: "image/png,image/jpeg,image/webp,image/svg+xml",
  profile_photo: "image/png,image/jpeg,image/webp",
  certificate_file: "application/pdf,image/png,image/jpeg,image/webp",
};

export const UPLOAD_HINT: Record<UploadKind, string> = {
  project_image: "PNG/JPG/WebP · max 2 MB · min 1200 px",
  skill_logo: "PNG, JPG, WebP or SVG · max 2 MB",
  profile_photo: "PNG/JPG/WebP · max 2 MB",
  certificate_file: "PDF, PNG, JPG or WebP · max 5 MB",
};

const tooLarge = (kind: UploadKind) => `File must be ${MAX_MB[kind]} MB or smaller.`;

function uploadError(error: unknown, kind: UploadKind): string {
  if (error instanceof ApiError) {
    if (error.code === "PAYLOAD_TOO_LARGE") return tooLarge(kind);
    if (error.code === "UNSUPPORTED_MEDIA_TYPE") return error.message;
    if (error.code === "VALIDATION_ERROR") return error.details[0]?.message ?? error.message;
    if (error.code === "NETWORK_ERROR") return "Couldn't reach the server. Try again.";
  }
  return "Couldn't upload the file. Try again.";
}

/**
 * `Form Field` Type=Upload. Upload langkah 1 langsung saat file dipilih
 * (`POST /admin/uploads?kind=…`); id-nya dikirim di form resource saat "Save".
 */
export function UploadField({
  label,
  noun,
  kind,
  value,
  onChange,
  error,
  disabled,
  onBusyChange,
}: {
  label: string;
  /** Kata pada "Upload {noun}" bila beda dari label (mis. File → "Upload certificate"). */
  noun?: string;
  kind: UploadKind;
  value: UploadedImage | null;
  onChange: (image: UploadedImage | null) => void;
  error?: string;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const shownError = localError ?? error;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setLocalError(null);
    if (file.size > MAX_MB[kind] * MB) {
      setLocalError(tooLarge(kind));
      return;
    }
    setUploading(true);
    onBusyChange?.(true);
    try {
      onChange(await api.upload(kind, file));
      setFileName(file.name);
    } catch (e) {
      setLocalError(uploadError(e, kind));
    } finally {
      setUploading(false);
      onBusyChange?.(false);
      if (input.current) input.current.value = "";
    }
  }

  const busy = disabled || uploading;
  const fileInput = (
    <input
      ref={input}
      id={id}
      type="file"
      accept={ACCEPT[kind]}
      disabled={busy}
      aria-invalid={!!shownError || undefined}
      aria-describedby={`${id}-hint`}
      onChange={(e) => void handleFile(e.target.files?.[0])}
      className={
        value
          ? "sr-only"
          : "absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
      }
    />
  );

  const isPdf = value?.mime === "application/pdf";
  // Logo: pratinjau Filled Stacked 120 px; gambar lain 160 px.
  const stackedHeight = kind === "skill_logo" ? "h-[120px]" : "h-40";

  // @container: tata letak mengikuti lebar FIELD (panel ±352 px vs kartu ±750 px), bukan layar.
  // ≥ 480 px → State=Filled (pratinjau 120×120 di kiri); lebih sempit → Filled Stacked.
  return (
    <div className="@container flex flex-col">
      <label htmlFor={id} className="mb-2 text-label">
        {label}
      </label>
      <div
        className={cn(
          "relative rounded-sm border transition-colors",
          shownError
            ? "border-2 border-strong"
            : value
              ? "border-subtle"
              : "border-dashed border-input hover:border-strong/60",
          "focus-within:border-strong",
          value
            ? "flex flex-col gap-3 p-3 @[480px]:flex-row @[480px]:items-center @[480px]:gap-4"
            : "flex flex-col items-center gap-1 px-4 py-5 text-center",
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!busy) void handleFile(e.dataTransfer.files[0]);
        }}
      >
        {value ? (
          <>
            {!isPdf && (
              <span
                className={cn(
                  "relative flex w-full shrink-0 items-center justify-center overflow-hidden rounded-sm border border-subtle bg-page @[480px]:size-[120px]",
                  stackedHeight,
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau hasil upload */}
                <img src={previewUrl(value)} alt={`${label} preview`} className="size-full object-contain" />
                {uploading && (
                  <span className="absolute inset-0 flex items-center justify-center bg-page/80 text-icon">
                    <Spinner />
                  </span>
                )}
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="flex items-center gap-2 truncate text-label">
                {isPdf && uploading && <Spinner />}
                {uploading ? "Uploading…" : (fileName ?? `Current ${label.toLowerCase()}`)}
              </p>
              <p className="text-caption text-muted">{describe(value)}</p>
              {kind === "project_image" && value.width !== null && value.width < 1200 && (
                <p className="text-caption text-muted">Under 1200 px wide — may look blurry on large screens.</p>
              )}
              <p id={`${id}-hint`} className="text-caption text-muted">
                {UPLOAD_HINT[kind]}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 @[480px]:flex">
                <Button
                  size="sm"
                  icon={<UploadIcon />}
                  disabled={busy}
                  onClick={() => input.current?.click()}
                  className="w-full @[480px]:w-auto"
                >
                  Replace
                </Button>
                <Button
                  size="sm"
                  disabled={busy}
                  className="w-full @[480px]:w-auto"
                  onClick={() => {
                    setFileName(null);
                    onChange(null);
                  }}
                >
                  Remove
                </Button>
              </div>
            </div>
            {fileInput}
          </>
        ) : (
          <>
            <span className="text-icon-muted">{uploading ? <Spinner /> : <UploadIcon />}</span>
            <span className="text-label">{uploading ? "Uploading…" : `Upload ${(noun ?? label).toLowerCase()}`}</span>
            <span id={`${id}-hint`} className="text-caption text-muted">
              {UPLOAD_HINT[kind]}
            </span>
            {fileInput}
          </>
        )}
      </div>
      {shownError && <FieldError message={shownError} />}
    </div>
  );
}

/** Varian terbesar ≤ 400 px (cukup tajam untuk pratinjau 120 px di layar 2×/3×). */
function previewUrl(image: UploadedImage) {
  const widths = Object.keys(image.variants)
    .filter((w) => /^\d+$/.test(w))
    .map(Number)
    .sort((a, b) => a - b);
  const best = widths.filter((w) => w <= 400).at(-1) ?? widths[0];
  return best !== undefined ? image.variants[String(best)] : image.url;
}

/** `File Meta`: "1600 × 1131 px · WebP · 340 KB" atau "PDF · 1.2 MB" (tanpa ukuran bila `size` kosong). */
export function describe(image: UploadedImage) {
  const format = { "image/svg+xml": "SVG", "application/pdf": "PDF", "image/webp": "WebP" }[image.mime];
  return [
    image.width && image.height ? `${image.width} × ${image.height} px` : null,
    format,
    typeof image.size === "number" ? formatBytes(image.size) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
