"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { PublicOrganization } from "@/lib/api/types";
import { TimelineList } from "./Timeline";

const MAX_VISIBLE = 3;

/**
 * Satu grup timeline (Education / Work & Organization). Maks 3; sisanya lewat "See all".
 * `column` menunda animasi kolom kedua 150 ms (CSS --tl-col).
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
  const [expanded, setExpanded] = useState(false);
  if (orgs.length === 0) return null;
  const visible = expanded ? orgs : orgs.slice(0, MAX_VISIBLE);
  return (
    <div style={{ "--tl-col": column } as React.CSSProperties}>
      <h3 className="text-title">{title}</h3>
      <div className="mt-4">
        <TimelineList orgs={visible} />
      </div>
      {orgs.length > MAX_VISIBLE && (
        <Button size="sm" className="mt-6" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Show less" : "See all"}
        </Button>
      )}
    </div>
  );
}
