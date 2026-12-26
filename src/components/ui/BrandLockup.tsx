import { cn } from "@/lib/cn";

/**
 * Ikon merek "^|<" (monogram A K gaya leetspeak) selaras dengan `public/favicon.svg`.
 * Memakai `currentColor` agar otomatis mengikuti mode Dark/Light.
 */
export function BrandMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <path
        d="M5 19L9.5 14.5L14 19"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="square"
      />
      <path d="M18.5 10V22" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" />
      <path
        d="M27 11.5L21.5 16L27 20.5"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** `Brand/Lockup`: ikon "^|<" + nama ("Ary Kurnia"). */
export function BrandLockup({
  name = "Ary Kurnia",
  showName = true,
  size = 24,
  className,
}: {
  name?: string;
  showName?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-fg", className)}>
      <BrandMark size={size} className="text-icon" />
      {showName && <span className="text-title">{name}</span>}
    </span>
  );
}
