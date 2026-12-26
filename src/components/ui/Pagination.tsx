import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

const box =
  "flex size-11 items-center justify-center rounded-sm border text-btn transition-colors duration-150";

/**
 * `Pagination`: Previous · nomor halaman (aktif = `bg/button`) · Next, kotak 44 px.
 * Halaman banyak dipadatkan: 1 … (n-1) n (n+1) … last.
 */
export function Pagination({
  page,
  totalPages,
  href,
  className,
}: {
  page: number;
  totalPages: number;
  href: (page: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const pages: Array<number | "gap"> = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages.at(-1) !== "gap") pages.push("gap");
  }

  const arrow = (target: number, label: string, icon: React.ReactNode) =>
    target < 1 || target > totalPages ? (
      <span className={cn(box, "border-subtle text-icon-muted opacity-50")} aria-hidden>
        {icon}
      </span>
    ) : (
      <Link href={href(target)} aria-label={label} className={cn(box, "border-strong/30 text-icon hover:bg-surface")}>
        {icon}
      </Link>
    );

  return (
    <nav aria-label="Pagination" className={cn("flex items-center justify-center gap-2", className)}>
      {arrow(page - 1, "Previous page", <ArrowLeftIcon />)}
      <ul className="flex items-center gap-2">
        {pages.map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="w-6 text-center text-muted" aria-hidden>
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={href(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  box,
                  p === page
                    ? "border-transparent bg-button text-on-button"
                    : "border-strong/30 text-fg hover:bg-surface",
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
      </ul>
      {arrow(page + 1, "Next page", <ArrowRightIcon />)}
    </nav>
  );
}
