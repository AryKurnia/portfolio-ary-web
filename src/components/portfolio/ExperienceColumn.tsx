"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownIcon } from "@/components/icons";
import type { PublicOrganization } from "@/lib/api/types";
import { TimelineList } from "./Timeline";

/**
 * Satu grup timeline (Education / Work & Organization).
 * Pada Tablet/Desktop kedua kolom diseimbangkan dengan mode scroll + petunjuk scroll bawah.
 */
export function ExperienceColumn({
  title,
  orgs,
  column = 0,
}: {
  title: string;
  orgs: PublicOrganization[];
  column?: number;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollMore, setCanScrollMore] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    function check() {
      if (!el) return;
      setCanScrollMore(el.scrollHeight - el.clientHeight - el.scrollTop > 8);
    }
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      ro.disconnect();
    };
  }, [orgs]);

  const validOrgs = orgs.filter((org) => org.positions.length > 0);
  if (validOrgs.length === 0) return null;

  return (
    <div style={{ "--tl-col": column } as React.CSSProperties} className="flex flex-col">
      <div className="flex items-baseline justify-between border-b border-subtle pb-3">
        <h3 className="text-title">{title}</h3>
        <span className="text-caption text-muted">{String(validOrgs.length).padStart(2, "0")}</span>
      </div>
      <div
        ref={scrollRef}
        className="timeline-scroll mt-5 tablet:max-h-[420px] tablet:overflow-y-auto tablet:pr-3"
      >
        <TimelineList orgs={validOrgs} />
      </div>
      {canScrollMore && (
        <div className="mt-2 hidden items-center justify-between border-t border-subtle pt-2.5 text-caption text-muted tablet:flex">
          <span>Scroll for more positions</span>
          <ArrowDownIcon size={14} />
        </div>
      )}
    </div>
  );
}
