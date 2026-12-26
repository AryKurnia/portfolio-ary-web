import type { ReactNode } from "react";
import type { PublicOrganization, PublicPosition } from "@/lib/api/types";
import { cn } from "@/lib/cn";

/**
 * Refined Timeline model LinkedIn (DESIGN.md §8):
 * - organisasi dengan 1 posisi → `Timeline Item`;
 * - 2+ posisi → `Timeline Group` + `Timeline Position`.
 * Urutan sudah dari server — jangan diurutkan ulang. `period_label` & `type_label` apa adanya.
 */

type Vars = React.CSSProperties & Record<`--${string}`, number>;

function CurrentChip() {
  return (
    <span className="inline-flex h-5 items-center rounded-sm border border-strong/40 px-2 text-caption text-fg">
      Current
    </span>
  );
}

function TypeBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex h-5 items-center rounded-sm border border-subtle px-1.5 text-caption text-muted">
      {label}
    </span>
  );
}

/** Titik timeline: penuh (default) atau bercincin (Current). */
function Dot({ current }: { current: boolean }) {
  return current ? (
    <span className="tl-dot tl-live relative z-10 mt-0.5 flex size-3 items-center justify-center rounded-full border border-icon bg-page">
      <span className="size-1.5 rounded-full bg-icon" />
    </span>
  ) : (
    <span className="tl-dot relative z-10 mt-1 ml-0.5 size-2 rounded-full bg-icon" />
  );
}

/** Garis vertikal di bawah titik, tersembunyi pada item terakhir (`Last`). */
function Rail({ last, children }: { last: boolean; children: ReactNode }) {
  return (
    <div className="flex w-3 shrink-0 flex-col items-center">
      {children}
      {!last && <span className="tl-line mt-1 w-px flex-1 bg-icon-muted/60" aria-hidden />}
    </div>
  );
}

function groupSpan(positions: PublicPosition[]) {
  const startYears = positions.map((p) => Number(p.start_date.slice(0, 4))).filter(Number.isFinite);
  const start = startYears.length > 0 ? Math.min(...startYears) : null;
  const hasCurrent = positions.some((p) => p.is_current);
  const endYears = positions
    .map((p) => Number((p.end_date ?? p.start_date).slice(0, 4)))
    .filter(Number.isFinite);
  const end = hasCurrent ? "Present" : endYears.length > 0 ? String(Math.max(...endYears)) : null;
  if (start === null) return "";
  if (!end || String(start) === end) return String(start);
  return `${start} – ${end}`;
}

function TimelineItem({ org, last, index }: { org: PublicOrganization; last: boolean; index: number }) {
  const p = org.positions[0];
  const isEducation = p.type === "education";
  const title = isEducation ? p.title : [p.title, p.event_name].filter(Boolean).join(" · ");
  const subtitle = [org.name, org.location].filter(Boolean).join(" · ");

  return (
    <li className="flex gap-3" style={{ "--tl-i": index } as Vars}>
      <Rail last={last}>
        <Dot current={p.is_current} />
      </Rail>
      <div className={cn("tl-body min-w-0 flex-1", !last && "pb-6")}>
        <p className="flex flex-wrap items-center gap-2 text-caption text-muted">
          <span>{p.period_label}</span>
          {p.is_current && <CurrentChip />}
          {!isEducation && p.type_label && <TypeBadge label={p.type_label} />}
        </p>
        <p className="mt-1.5 text-body-sm font-bold text-fg">{title}</p>
        <p className="mt-0.5 text-caption text-muted">{subtitle}</p>
        {p.description && <p className="mt-2 text-body-sm text-muted">{p.description}</p>}
      </div>
    </li>
  );
}

function TimelineGroup({ org, last, index }: { org: PublicOrganization; last: boolean; index: number }) {
  const span = groupSpan(org.positions);
  const meta = [span, `${org.positions.length} positions`].filter(Boolean).join(" · ");

  return (
    <li className="flex gap-3" style={{ "--tl-i": index } as Vars}>
      <Rail last={last}>
        <Dot current={org.is_current} />
      </Rail>
      <div className={cn("min-w-0 flex-1", !last && "pb-6")}>
        <p className="tl-body flex flex-wrap items-center gap-2">
          <span className="text-body-sm font-bold text-fg">{org.name}</span>
          {org.is_current && <CurrentChip />}
        </p>
        <p className="tl-body mt-0.5 text-caption text-muted">{meta}</p>
        <ul className="mt-3 flex flex-col gap-4 pl-1">
          {org.positions.map((p, j) => {
            const roleTitle = [p.title, p.event_name].filter(Boolean).join(" · ");
            return (
              <li key={p.id} className="tl-body flex gap-2.5" style={{ "--tl-j": j + 1 } as Vars}>
                <span
                  className={cn(
                    "relative mt-[5px] size-1.5 shrink-0 rounded-full border border-icon-muted",
                    p.is_current && "tl-live",
                  )}
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-caption text-muted">
                    <span>{p.period_label}</span>
                    {p.type !== "education" && p.type_label && <TypeBadge label={p.type_label} />}
                    {p.is_current && <CurrentChip />}
                  </p>
                  <p className="mt-1 text-body-sm font-bold text-fg">{roleTitle}</p>
                  {p.description && <p className="mt-1 text-body-sm text-muted">{p.description}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export function TimelineList({ orgs }: { orgs: PublicOrganization[] }) {
  const validOrgs = orgs.filter((org) => org.positions.length > 0);
  if (validOrgs.length === 0) return null;
  return (
    <ul className="flex flex-col">
      {validOrgs.map((org, i) => {
        const last = i === validOrgs.length - 1;
        return org.positions.length > 1 ? (
          <TimelineGroup key={org.id} org={org} last={last} index={i} />
        ) : (
          <TimelineItem key={org.id} org={org} last={last} index={i} />
        );
      })}
    </ul>
  );
}
