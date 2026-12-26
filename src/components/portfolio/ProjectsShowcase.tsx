"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon, CloseIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useModal } from "@/components/ui/useModal";
import { trackEvent } from "@/lib/api/analytics";
import { API_URL } from "@/lib/api/config";
import type { PublicProject, PublicSkill } from "@/lib/api/types";
import { ProjectCard } from "./ProjectCard";
import { ProjectCarousel } from "./ProjectCarousel";
import { ProjectViewer } from "./ProjectViewer";

function readProjectIdFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("project");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : null;
}

function writeProjectIdToUrl(id: number | null, replace = false) {
  const url = new URL(window.location.href);
  if (id === null) url.searchParams.delete("project");
  else url.searchParams.set("project", String(id));
  if (replace) window.history.replaceState({}, "", url.toString());
  else window.history.pushState({}, "", url.toString());
}

function NotFoundDialog({ onClose }: { onClose: () => void }) {
  const ref = useModal<HTMLDivElement>(true, onClose);
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 animate-fade-in bg-black/80" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-missing-title"
        tabIndex={-1}
        className="relative w-full max-w-[440px] animate-zoom-in rounded-md border border-subtle bg-page p-6 outline-none shadow-dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="project-missing-title" className="text-title">
            Project not found
          </h2>
          <button
            type="button"
            aria-label="Close"
            data-autofocus
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-sm border border-subtle text-icon hover:bg-surface"
          >
            <CloseIcon size={14} />
          </button>
        </div>
        <p className="mt-2 text-body-sm text-muted">
          This project may have been removed or is no longer published.
        </p>
        <Button variant="filled" size="sm" onClick={onClose} className="mt-5">
          Back to projects
        </Button>
      </div>
    </div>,
    document.body,
  );
}

/** Sinkronisasi `?project={id}` (shareable URL + tombol Back browser) dan fetch detail bila di luar daftar. */
function useProjectViewer(projects: PublicProject[]) {
  const [active, setActive] = useState<PublicProject | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function syncFromUrl() {
      const id = readProjectIdFromUrl();
      if (id === null) {
        if (!cancelled) {
          setActive(null);
          setMissing(false);
        }
        return;
      }
      const local = projects.find((p) => p.id === id);
      if (local) {
        if (!cancelled) {
          setMissing(false);
          setActive(local);
        }
        return;
      }
      try {
        const res = await fetch(`${API_URL}/projects/${id}`, {
          headers: { Accept: "application/json" },
        });
        if (cancelled) return;
        if (res.ok) {
          const json = (await res.json()) as { data: PublicProject };
          setMissing(false);
          setActive(json.data);
        } else {
          setActive(null);
          setMissing(true);
        }
      } catch {
        if (!cancelled) {
          setActive(null);
          setMissing(true);
        }
      }
    }

    void syncFromUrl();
    const onPop = () => void syncFromUrl();
    window.addEventListener("popstate", onPop);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", onPop);
    };
  }, [projects]);

  function open(project: PublicProject) {
    setMissing(false);
    setActive(project);
    writeProjectIdToUrl(project.id);
  }

  function select(project: PublicProject) {
    setMissing(false);
    setActive(project);
    writeProjectIdToUrl(project.id, true);
  }

  function close() {
    setActive(null);
    setMissing(false);
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("project")) {
      writeProjectIdToUrl(null, true);
    }
  }

  return { active, missing, open, select, close };
}

export function HomeProjectsSection({
  projects,
  hasMore,
  skills,
}: {
  projects: PublicProject[];
  hasMore: boolean;
  skills: PublicSkill[];
}) {
  const viewer = useProjectViewer(projects);

  if (projects.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-subtle px-6 py-10 text-center text-body-sm text-muted">
        No projects yet.
      </p>
    );
  }

  return (
    <>
      <div className="tablet:hidden" data-reveal="">
        <ProjectCarousel
          projects={projects}
          onOpenProject={viewer.open}
          trailing={
            hasMore && (
              <ButtonLink
                href="/projects"
                size="sm"
                icon={<ArrowRightIcon />}
                onClick={() =>
                  trackEvent({
                    type: "project_archive",
                    path: window.location.pathname,
                    target: "home-mobile",
                  })
                }
              >
                See all
              </ButtonLink>
            )
          }
        />
      </div>

      <ul className="hidden grid-cols-2 gap-6 tablet:grid desktop:grid-cols-3">
        {projects.map((p, i) => (
          <li key={p.id} data-reveal="" style={{ "--reveal-i": i % 3 } as React.CSSProperties}>
            <ProjectCard project={p} className="h-full" onOpen={() => viewer.open(p)} />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="mt-10 hidden tablet:block" data-reveal="">
          <ButtonLink
            href="/projects"
            size="sm"
            icon={<ArrowRightIcon />}
            onClick={() =>
              trackEvent({
                type: "project_archive",
                path: window.location.pathname,
                target: "home-desktop",
              })
            }
          >
            See all projects
          </ButtonLink>
        </div>
      )}

      {viewer.active && (
        <ProjectViewer
          projects={projects}
          activeProject={viewer.active}
          skills={skills}
          onSelect={viewer.select}
          onClose={viewer.close}
        />
      )}
      {viewer.missing && <NotFoundDialog onClose={viewer.close} />}
    </>
  );
}

export function ArchiveProjectsGrid({
  projects,
  skills,
}: {
  projects: PublicProject[];
  skills: PublicSkill[];
}) {
  const viewer = useProjectViewer(projects);

  return (
    <>
      <ul className="mt-8 grid grid-cols-1 gap-4 tablet:mt-10 tablet:grid-cols-2 tablet:gap-6 desktop:grid-cols-3">
        {projects.map((p) => (
          <li key={p.id}>
            <ProjectCard project={p} className="h-full" onOpen={() => viewer.open(p)} />
          </li>
        ))}
      </ul>

      {viewer.active && (
        <ProjectViewer
          projects={projects}
          activeProject={viewer.active}
          skills={skills}
          onSelect={viewer.select}
          onClose={viewer.close}
        />
      )}
      {viewer.missing && <NotFoundDialog onClose={viewer.close} />}
    </>
  );
}
