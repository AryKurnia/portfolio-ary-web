import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { SectionId } from "./sections";

/**
 * Kerangka section portofolio: latar berselang-seling primary/secondary,
 * padding 64/24 · 80/40 · 96/120, judul anchor `#id` (Heading 24 → Display 32).
 * Jarak judul → paragraf (`intro`) 16; judul/intro → konten 24 / 40 / 40.
 */
export function Section({
  id,
  tone,
  children,
  intro,
  staggerChildren = false,
}: {
  id: SectionId;
  tone: "primary" | "secondary";
  children?: ReactNode;
  intro?: ReactNode;
  /** Konten mengatur animasi per item sendiri (mis. kartu project berurutan) → wrapper tidak ikut. */
  staggerChildren?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        "scroll-mt-16 px-6 py-16 tablet:scroll-mt-[71px] tablet:px-10 tablet:py-20 desktop:px-30 desktop:py-24",
        tone === "primary" ? "bg-page" : "bg-section",
      )}
    >
      <div className="mx-auto max-w-[1126px]">
        {/* data-reveal: muncul saat di-scroll (ScrollReveal) — judul+intro, lalu konten */}
        <div data-reveal="">
          {/* Saat muncul di-scroll, `#id` diketik singkat dengan kursor kotak (CSS: .type-heading) */}
          <h2
            id={`${id}-title`}
            className="text-heading tablet:text-display"
            style={{ "--chars": id.length + 1 } as React.CSSProperties}
          >
            <span className="type-heading">#{id}</span>
            <span aria-hidden className="type-caret" />
          </h2>
          {intro && (
            <div className="mt-4 max-w-[740px] text-body-sm whitespace-pre-line text-muted tablet:text-body">
              {intro}
            </div>
          )}
        </div>
        {children && (
          <div data-reveal={staggerChildren ? undefined : ""} className="mt-6 tablet:mt-10">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
