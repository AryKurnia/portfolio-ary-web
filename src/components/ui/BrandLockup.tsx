import { cn } from "@/lib/cn";

/**
 * Ikon merek "^|<" versi pixel-art 16×16 yang diambil persis dari bitmap `public/favicon.ico`
 * (`Brand/Icon 16` / `Brand/Icon 32`). Memakai `currentColor` & `crispEdges` agar tajam
 * pada kelipatan 16 px / 32 px serta otomatis mengikuti mode Dark/Light.
 */
export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      focusable="false"
      className={cn("shrink-0", className)}
    >
      {/* Caret ^ */}
      <rect x="3" y="5" width="1" height="1" />
      <rect x="2" y="6" width="3" height="1" />
      <rect x="1" y="7" width="2" height="1" />
      <rect x="4" y="7" width="2" height="1" />
      {/* Bar | */}
      <rect x="7" y="3" width="2" height="10" />
      {/* Angle < */}
      <rect x="13" y="3" width="2" height="1" />
      <rect x="12" y="4" width="2" height="1" />
      <rect x="11" y="5" width="2" height="1" />
      <rect x="10" y="6" width="2" height="1" />
      <rect x="10" y="7" width="1" height="2" />
      <rect x="10" y="9" width="2" height="1" />
      <rect x="11" y="10" width="2" height="1" />
      <rect x="12" y="11" width="2" height="1" />
      <rect x="13" y="12" width="2" height="1" />
    </svg>
  );
}

/** `Brand/Lockup`: ikon pixel "^|<" (default 32 px = 2× grid 16 px) + nama ("Ary Kurnia"). */
export function BrandLockup({
  name = "Ary Kurnia",
  showName = true,
  size = 32,
  className,
  nameClassName,
}: {
  name?: string;
  showName?: boolean;
  size?: number;
  className?: string;
  nameClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-fg", className)}>
      <BrandMark size={size} className="text-icon" />
      {showName && <span className={cn("text-title", nameClassName)}>{name}</span>}
    </span>
  );
}
