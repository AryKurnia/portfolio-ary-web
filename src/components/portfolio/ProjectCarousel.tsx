"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicProject } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./ProjectCard";

/**
 * Carousel mobile: kartu 240 px + peek, scroll-snap, `Pagination Dots`
 * (jumlah titik = jumlah kartu). Tablet/desktop memakai grid.
 */
export function ProjectCarousel({
  projects,
  trailing,
  onOpenProject,
}: {
  projects: PublicProject[];
  trailing?: React.ReactNode;
  onOpenProject?: (project: PublicProject) => void;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(items.indexOf(e.target as HTMLElement));
        }
      },
      { root: el, threshold: 0.6 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [projects.length]);

  function goTo(i: number) {
    const item = track.current?.children[i] as HTMLElement | undefined;
    item?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  }

  return (
    <div>
      <ul
        ref={track}
        aria-label="Projects"
        className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((p) => (
          <li key={p.id} className="w-[240px] shrink-0 snap-start">
            <ProjectCard
              project={p}
              compact
              className="h-full"
              onOpen={onOpenProject ? () => onOpenProject(p) : undefined}
            />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between gap-4">
        {projects.length > 1 ? (
          <div className="flex items-center gap-2" role="group" aria-label="Choose project">
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Show ${p.title}`}
                aria-current={i === active || undefined}
                onClick={() => goTo(i)}
                // titik 6 px di area sentuh yang lebih besar
                className="group flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-200",
                    i === active ? "w-6 bg-icon" : "w-1.5 bg-input group-hover:bg-icon-muted",
                  )}
                />
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        {trailing}
      </div>
    </div>
  );
}
