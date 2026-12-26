"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { RefreshIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusLoading } from "@/components/ui/StatusLoading";
import { api, keys, type AnalyticsRange, type AnalyticsSummary } from "@/lib/api/admin-resources";
import { cn } from "@/lib/cn";

const RANGES: { value: AnalyticsRange; label: string; windowLabel: string }[] = [
  { value: "7d", label: "7d", windowLabel: "7-day window" },
  { value: "30d", label: "30d", windowLabel: "30-day window" },
  { value: "90d", label: "90d", windowLabel: "90-day window" },
  { value: "all", label: "All", windowLabel: "All-time window" },
];

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  timeZone: "UTC",
});

function formatShortDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? iso : shortDateFormatter.format(date);
}

function formatDelta(deltaPct: number): string {
  const sign = deltaPct > 0 ? "+" : "";
  return `${sign}${deltaPct.toFixed(1)}%`;
}

function niceCeiling(maxVal: number): number {
  if (maxVal <= 10) return 10;
  const step = maxVal <= 40 ? 10 : maxVal <= 100 ? 20 : maxVal <= 400 ? 50 : 100;
  return Math.ceil(maxVal / step) * step;
}

function KpiCard({
  label,
  value,
  deltaPct,
  note,
}: {
  label: string;
  value: number;
  deltaPct: number;
  note: string;
}) {
  return (
    <div className="rounded-md border border-subtle bg-section p-4 tablet:p-5">
      <p className="text-[11px] tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-2 text-heading tablet:text-[28px] tablet:leading-9 font-bold text-fg">
        {value.toLocaleString("en-US")}
      </p>
      <div className="mt-3 flex flex-col items-start gap-1.5 tablet:flex-row tablet:items-center tablet:gap-2">
        <span className="inline-flex h-5 shrink-0 items-center rounded-sm border border-subtle bg-page px-1.5 text-[11px] font-bold text-fg">
          {formatDelta(deltaPct)}
        </span>
        <span className="text-caption text-muted">{note}</span>
      </div>
    </div>
  );
}

function VisitorTrendCard({
  daily,
  windowLabel,
}: {
  daily: AnalyticsSummary["daily_visitors"];
  windowLabel: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  const series = daily.series;
  const maxVisitors = Math.max(...series.map((d) => d.visitors), 0);
  const maxY = niceCeiling(maxVisitors);
  const midY = maxY / 2;

  const peakIndex = daily.peak
    ? series.findIndex((d) => d.date === daily.peak?.date)
    : series.reduce((best, item, idx) => (item.visitors > (series[best]?.visitors ?? -1) ? idx : best), 0);
  const fallbackIdx = series.length > 0 ? Math.max(0, peakIndex) : -1;
  const activeIdx = hoveredIdx ?? pinnedIdx ?? fallbackIdx;
  const activeItem = activeIdx >= 0 ? series[activeIdx] : null;

  const total = series.length;
  const ratio = total > 0 && activeIdx >= 0 ? (activeIdx + 0.5) / total : 0.5;
  const tooltipAlignClass =
    ratio < 0.2 ? "left-0" : ratio > 0.8 ? "right-0" : "-translate-x-1/2";
  const tooltipStyle = ratio >= 0.2 && ratio <= 0.8 ? { left: `${ratio * 100}%` } : undefined;

  const xLabelIndices =
    total <= 1
      ? [0]
      : total <= 5
        ? series.map((_, i) => i)
        : [
            0,
            Math.round((total - 1) * 0.25),
            Math.round((total - 1) * 0.5),
            Math.round((total - 1) * 0.75),
            total - 1,
          ];
  const mobileXLabelIndices = new Set([0, Math.floor((total - 1) / 2), total - 1]);

  return (
    <section className="rounded-md border border-subtle bg-section p-5 tablet:p-6">
      <div className="flex flex-col gap-2 tablet:flex-row tablet:items-start tablet:justify-between">
        <div>
          <h2 className="text-title text-fg">Daily visitors</h2>
          <p className="mt-0.5 text-caption text-muted">
            Anonymous daily salted hash · {windowLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption">
          {daily.peak && (
            <span className="font-bold text-fg">
              Peak: {daily.peak.visitors.toLocaleString("en-US")} ({formatShortDate(daily.peak.date)})
            </span>
          )}
          <span className="text-muted">
            Avg: {Math.round(daily.avg_per_day).toLocaleString("en-US")} / day
          </span>
        </div>
      </div>

      {series.length === 0 ? (
        <p className="mt-6 rounded-sm border border-dashed border-subtle px-4 py-12 text-center text-body-sm text-muted">
          No visitor data in this range yet.
        </p>
      ) : (
        <div className="mt-6">
          <div className="flex gap-3">
            {/* Sumbu Y */}
            <div
              aria-hidden
              className="flex h-[170px] w-8 shrink-0 flex-col justify-between pt-8 text-right text-[11px] text-muted"
            >
              <span>{maxY}</span>
              <span>{midY}</span>
              <span>0</span>
            </div>

            {/* Area plot + tooltip */}
            <div className="relative flex-1 pt-8">
              {activeItem && (
                <div
                  style={tooltipStyle}
                  className={cn(
                    "pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-sm bg-button px-2.5 py-1 text-[11px] text-on-button shadow-toast",
                    tooltipAlignClass,
                  )}
                >
                  {formatShortDate(activeItem.date)} ·{" "}
                  <strong>
                    {activeItem.visitors.toLocaleString("en-US")}{" "}
                    {activeItem.visitors === 1 ? "visitor" : "visitors"}
                  </strong>
                </div>
              )}

              <div className="relative h-[138px]">
                {/* Garis bantu putus-putus */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-subtle/80"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-subtle/80"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 border-b border-subtle"
                />

                {/* Bars */}
                <div
                  className="relative z-[1] flex h-full items-end gap-[3px] tablet:gap-1.5"
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {series.map((d, idx) => {
                    const isActive = idx === activeIdx;
                    const heightPct = maxY > 0 ? Math.max((d.visitors / maxY) * 100, d.visitors > 0 ? 4 : 1) : 1;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        aria-label={`${formatShortDate(d.date)}: ${d.visitors} visitors`}
                        aria-pressed={pinnedIdx === idx}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onBlur={() => setHoveredIdx(null)}
                        onClick={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
                        className="group flex h-full flex-1 items-end focus-visible:outline-2 focus-visible:outline-strong"
                      >
                        <span
                          style={{ height: `${heightPct}%` }}
                          className={cn(
                            "block w-full rounded-t-[3px] transition-colors duration-150",
                            isActive
                              ? "bg-button"
                              : "bg-icon-muted/45 group-hover:bg-icon-muted/75",
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sumbu X */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted">
                {xLabelIndices.map((idx) => (
                  <span
                    key={idx}
                    className={cn(!mobileXLabelIndices.has(idx) && "hidden tablet:inline")}
                  >
                    {formatShortDate(series[idx].date)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

type BreakdownRow = {
  key: string;
  label: string;
  value: number;
  sharePct: number;
};

function BreakdownCard({
  title,
  columnLabel,
  rows,
  footer,
}: {
  title: string;
  columnLabel: string;
  rows: BreakdownRow[];
  footer?: string;
}) {
  return (
    <section className="flex flex-col rounded-md border border-subtle bg-section p-5 tablet:p-6">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-title text-fg">{title}</h2>
        <span className="text-caption text-muted">{columnLabel}</span>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 text-body-sm text-muted">No data yet.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3.5">
          {rows.map((row, idx) => (
            <li key={row.key}>
              <div className="flex items-baseline justify-between gap-3 text-caption">
                <span className="truncate text-fg">{row.label}</span>
                <span className="shrink-0 text-muted">
                  {row.value.toLocaleString("en-US")} · {Math.round(row.sharePct)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-page/70">
                <div
                  style={{ width: `${Math.min(Math.max(row.sharePct, row.value > 0 ? 2 : 0), 100)}%` }}
                  className={cn(
                    "h-full rounded-full transition-[width] duration-300",
                    idx === 0 ? "bg-button" : "bg-icon-muted/55",
                  )}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {footer && (
        <p className="mt-5 border-t border-subtle pt-3 text-caption text-muted">{footer}</p>
      )}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4 tablet:gap-6">
      <StatusLoading label="Loading analytics" />
      <div className="grid grid-cols-2 gap-3 tablet:gap-4 desktop:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-md border border-subtle bg-section p-4 tablet:p-5">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-3 h-7 w-24" />
            <Skeleton className="mt-3 h-4 w-28" />
          </div>
        ))}
      </div>
      <div className="rounded-md border border-subtle bg-section p-5 tablet:p-6">
        <Skeleton className="h-4 w-36" />
        <Skeleton shape="block" className="mt-6 h-[170px] w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-md border border-subtle bg-section p-5 tablet:p-6">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="mt-5 h-3 w-full" />
            <Skeleton className="mt-3 h-3 w-4/5" />
            <Skeleton className="mt-3 h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

function deviceLabel(device: "desktop" | "mobile" | "tablet") {
  return device.charAt(0).toUpperCase() + device.slice(1);
}

/** `04b · Admin — Dashboard`: statistik pengunjung 100% cookieless & non-PII. */
export function AdminDashboard() {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const query = useQuery({
    queryKey: keys.analytics(range),
    queryFn: () => api.analytics.get(range),
  });

  const rangeMeta = RANGES.find((r) => r.value === range) ?? RANGES[1];
  const data = query.data;

  return (
    <div className="flex flex-col gap-5 tablet:gap-6">
      <div className="flex flex-col gap-4 tablet:flex-row tablet:items-start tablet:justify-between">
        <div>
          <h1 className="text-heading tablet:text-display">#dashboard</h1>
          <p className="mt-1 text-body-sm text-muted">
            Cookieless visitor analytics · no raw IP or PII stored.
          </p>
        </div>

        <div
          role="group"
          aria-label="Analytics time range"
          className="grid w-full grid-cols-4 gap-1 rounded-sm border border-subtle bg-section p-1 tablet:inline-flex tablet:w-auto"
        >
          {RANGES.map((item) => {
            const active = item.value === range;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(item.value)}
                className={cn(
                  "h-8 cursor-pointer rounded-[6px] px-3 text-caption transition-[background-color,color,transform,scale] duration-150 active:scale-[0.97]",
                  active
                    ? "bg-button font-bold text-on-button"
                    : "text-muted hover:text-fg",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {query.isPending ? (
        <DashboardSkeleton />
      ) : query.isError || !data ? (
        <ErrorState
          title="Couldn't load analytics"
          action={
            <Button size="sm" icon={<RefreshIcon />} onClick={() => void query.refetch()}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 tablet:gap-4 desktop:grid-cols-4">
            <KpiCard
              label="Unique visitors"
              value={data.kpis.unique_visitors.value}
              deltaPct={data.kpis.unique_visitors.delta_pct}
              note={range === "all" ? "all time" : `vs prev ${range}`}
            />
            <KpiCard
              label="Page views"
              value={data.kpis.page_views.value}
              deltaPct={data.kpis.page_views.delta_pct}
              note={`${data.kpis.page_views.per_visitor.toFixed(1)} / visitor`}
            />
            <KpiCard
              label="Project clicks"
              value={data.kpis.project_clicks.value}
              deltaPct={data.kpis.project_clicks.delta_pct}
              note="Visit & Source"
            />
            <KpiCard
              label="Contact clicks"
              value={data.kpis.contact_clicks.value}
              deltaPct={data.kpis.contact_clicks.delta_pct}
              note="Email & Social"
            />
          </div>

          <VisitorTrendCard key={range} daily={data.daily_visitors} windowLabel={rangeMeta.windowLabel} />

          <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
            <BreakdownCard
              title="Top referrers"
              columnLabel="Visitors"
              rows={data.top_referrers.map((r) => ({
                key: r.source,
                label: r.source,
                value: r.visitors,
                sharePct: r.share_pct,
              }))}
            />

            <BreakdownCard
              title="Top projects clicked"
              columnLabel="Clicks"
              rows={data.top_projects.map((p, idx) => ({
                key: `${p.project_id ?? "archive"}-${idx}`,
                label: p.label,
                value: p.clicks,
                sharePct: p.share_pct,
              }))}
              footer={`Split: Visit ${data.kpis.project_clicks.split.visit.toLocaleString("en-US")} · Source ${data.kpis.project_clicks.split.source.toLocaleString("en-US")} · Archive ${data.kpis.project_clicks.split.archive.toLocaleString("en-US")}`}
            />

            <BreakdownCard
              title="Devices & browsers"
              columnLabel="Share"
              rows={data.devices.map((d) => ({
                key: d.device,
                label: deviceLabel(d.device),
                value: d.visitors,
                sharePct: d.share_pct,
              }))}
              footer={
                data.browsers.length > 0
                  ? `Browsers: ${data.browsers.map((b) => `${b.browser} ${Math.round(b.share_pct)}%`).join(" · ")}`
                  : undefined
              }
            />

            <BreakdownCard
              title="Top countries"
              columnLabel="Visitors"
              rows={data.top_countries.map((c) => {
                const isNamedCode =
                  c.country_code.length === 2 &&
                  c.country_code.toUpperCase() !== "XX" &&
                  c.country_name !== "Other";
                return {
                  key: `${c.country_code}-${c.country_name}`,
                  label: isNamedCode ? `${c.country_code} · ${c.country_name}` : c.country_name,
                  value: c.visitors,
                  sharePct: c.share_pct,
                };
              })}
            />
          </div>

          <div className="rounded-md border border-subtle bg-section px-5 py-4 text-caption leading-relaxed text-muted">
            $ privacy --check · First-party cookieless analytics. Only aggregated counts from HTTP
            headers (Referer, User-Agent, country-level GeoIP) and anonymous click events are stored.
            No cookies, no raw IP addresses, no PII.
          </div>
        </>
      )}
    </div>
  );
}
