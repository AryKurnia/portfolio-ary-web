import type { ReactNode } from "react";
import type { PublicOrganization, PublicPosition } from "@/lib/api/types";
import { cn } from "@/lib/cn";

/**
 * Timeline model LinkedIn (DESIGN.md §8):
 * - organisasi dengan 1 posisi → `Timeline Item` (Description = jabatan, Place = "Instansi · Type");
 * - 2+ posisi → `Timeline Group` + `Timeline Position`.
 * Urutan sudah dari server — jangan diurutkan ulang. `period_label` & `type_label` apa adanya.
 *
 * Animasi "timeline tumbuh" (CSS .tl-* di globals.css, jalan saat section muncul di-scroll):
 * titik muncul → isi bergeser masuk → garis memanjang ke titik berikutnya. Urutan lewat
 * `--tl-i` (organisasi) & `--tl-j` (jabatan dalam grup). Titik/jabatan "Current" berdenyut 3×.
 */

type Vars = React.CSSProperties & Record<`--${string}`, number>;

function CurrentChip() {
  return (
    <span className="inline-flex h-5 items-center rounded-full border border-strong/60 px-2 text-caption text-fg">
      Current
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

function positionRole(p: PublicPosition) {
  return [p.title, p.type !== "education" && p.type_label, p.event_name].filter(Boolean).join(" · ");
}

function TimelineItem({ org, last, index }: { org: PublicOrganization; last: boolean; index: number }) {
  const p = org.positions[0];
  const isEducation = p.type === "education";
  const place = isEducation
    ? org.name
    : [org.name, p.type_label, p.event_name].filter(Boolean).join(" · ");
  return (
    <li className="flex gap-3" style={{ "--tl-i": index } as Vars}>
      <Rail last={last}>
        <Dot current={p.is_current} />
      </Rail>
      <div className={cn("tl-body min-w-0 flex-1", !last && "pb-6")}>
        <p className="flex flex-wrap items-center gap-2 text-caption text-muted">
          <span>{p.period_label}</span>
          {p.is_current && <CurrentChip />}
        </p>
        {isEducation ? (
          <p className="mt-1 text-body-sm">
            {org.name} {p.title}
          </p>
        ) : (
          <>
            <p className="mt-1 text-body-sm">{p.title}</p>
            <p className="mt-0.5 text-caption text-muted">{place}</p>
          </>
        )}
        {p.description && <p className="mt-1 text-body-sm text-muted">{p.description}</p>}
      </div>
    </li>
  );
}

function TimelineGroup({ org, last, index }: { org: PublicOrganization; last: boolean; index: number }) {
  return (
    <li className="flex gap-3" style={{ "--tl-i": index } as Vars}>
      <Rail last={last}>
        <Dot current={false} />
      </Rail>
      <div className={cn("min-w-0 flex-1", !last && "pb-6")}>
        <p className="tl-body flex flex-wrap items-center gap-2">
          <span className="text-body-sm font-bold">{org.name}</span>
          {org.is_current && <CurrentChip />}
        </p>
        <ul className="mt-3 flex flex-col gap-3 pl-1">
          {org.positions.map((p, j) => (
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
                  {p.is_current && <CurrentChip />}
                </p>
                <p className="mt-1 text-body-sm">{positionRole(p)}</p>
                {p.description && <p className="mt-1 text-body-sm text-muted">{p.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function TimelineList({ orgs }: { orgs: PublicOrganization[] }) {
  return (
    <ul className="flex flex-col">
      {orgs.map((org, i) => {
        const last = i === orgs.length - 1;
        return org.positions.length > 1 ? (
          <TimelineGroup key={org.id} org={org} last={last} index={i} />
        ) : (
          <TimelineItem key={org.id} org={org} last={last} index={i} />
        );
      })}
    </ul>
  );
}
