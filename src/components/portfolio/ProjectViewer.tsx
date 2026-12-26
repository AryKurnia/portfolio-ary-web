"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "@/components/icons";
import { ApiImage } from "@/components/ui/ApiImage";
import { ButtonLink } from "@/components/ui/Button";
import { useModal } from "@/components/ui/useModal";
import { trackEvent } from "@/lib/api/analytics";
import type { Image, PublicProject, PublicSkill } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatRepoInfo } from "./ProjectCard";

function teamLabel(team: PublicProject["team"]): string | null {
  if (team === "solo") return "Solo";
  if (team === "team") return "Team";
  return null;
}

function ProjectViewerBody({
  project,
  gallery,
  skillLogoMap,
}: {
  project: PublicProject;
  gallery: Image[];
  skillLogoMap: Map<string, Image>;
}) {
  const [imageIndex, setImageIndex] = useState(0);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const safeIndex = gallery.length > 0 ? Math.min(imageIndex, gallery.length - 1) : 0;
  const activeImage = gallery[safeIndex] ?? null;

  const isOpenSource = Boolean(project.repo_url);
  const repoInfo = isOpenSource ? formatRepoInfo(project.repo) : "";
  const showVisit = project.show_button && Boolean(project.link_url);
  const metaLine = [project.role, teamLabel(project.team)].filter(Boolean).join(" · ");

  useEffect(() => {
    if (gallery.length <= 1) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        setImageIndex((idx) => (idx - 1 + gallery.length) % gallery.length);
      } else if (e.key === "ArrowRight") {
        setImageIndex((idx) => (idx + 1) % gallery.length);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gallery.length]);

  useEffect(() => {
    const el = mobileTrackRef.current;
    if (!el || gallery.length <= 1) return;
    const slides = Array.from(el.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = slides.indexOf(entry.target as HTMLElement);
            if (idx >= 0) setImageIndex(idx);
          }
        }
      },
      { root: el, threshold: 0.6 },
    );
    slides.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [gallery.length]);

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto tablet:p-6">
        <div className="grid gap-6 desktop:grid-cols-[1.25fr_1fr] desktop:gap-8">
          {/* Galeri */}
          <div className="min-w-0">
            {/* Mobile swipeable gallery */}
            {gallery.length > 0 && (
              <div className="tablet:hidden">
                <div
                  ref={mobileTrackRef}
                  className="flex snap-x snap-mandatory overflow-x-auto bg-section [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {gallery.map((img, i) => (
                    <div
                      key={img.id}
                      className="flex aspect-[1.72/1] w-full shrink-0 snap-center items-center justify-center overflow-hidden bg-section"
                    >
                      <ApiImage
                        image={img}
                        alt={`${project.title} — image ${i + 1}`}
                        sizes="100vw"
                        priority={i === 0}
                        className="size-full bg-transparent object-contain"
                      />
                    </div>
                  ))}
                </div>
                {gallery.length > 1 && (
                  <p className="border-b border-subtle py-2.5 text-center text-caption text-muted">
                    {safeIndex + 1} / {gallery.length} · swipe
                  </p>
                )}
              </div>
            )}

            {/* Desktop/tablet gallery */}
            {activeImage && (
              <div className="hidden tablet:block">
                <div className="flex aspect-[1.72/1] w-full items-center justify-center overflow-hidden rounded-sm border border-subtle bg-section">
                  <ApiImage
                    image={activeImage}
                    alt={`${project.title} — image ${safeIndex + 1}`}
                    sizes="(min-width: 1200px) 620px, 90vw"
                    priority
                    className="size-full bg-transparent object-contain"
                  />
                </div>
                {gallery.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {gallery.map((img, i) => {
                      const active = i === safeIndex;
                      return (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setImageIndex(i)}
                          aria-label={`Show image ${i + 1} of ${gallery.length}`}
                          aria-current={active || undefined}
                          className={cn(
                            "h-14 w-24 shrink-0 overflow-hidden rounded-sm bg-section transition-opacity",
                            active
                              ? "border-2 border-strong opacity-100"
                              : "border border-subtle opacity-60 hover:opacity-90",
                          )}
                        >
                          <ApiImage
                            image={img}
                            alt=""
                            sizes="96px"
                            className="size-full bg-transparent object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex min-w-0 flex-col px-6 pb-6 tablet:px-0 tablet:pb-0">
            {isOpenSource && (
              <span className="inline-flex h-6 self-start items-center rounded-full border border-subtle px-2.5 text-caption text-muted">
                Open source
              </span>
            )}

            <h2
              id="project-viewer-title"
              className={cn("text-heading tablet:text-display", isOpenSource && "mt-3")}
            >
              {project.title}
            </h2>

            {metaLine && <p className="mt-2 text-caption text-muted">{metaLine}</p>}

            <p className="mt-5 whitespace-pre-line text-body-sm text-fg tablet:text-body">
              {project.description}
            </p>

            {project.tech_stack.length > 0 && (
              <div className="mt-6">
                <p className="text-caption text-muted">Stack</p>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {project.tech_stack.map((tech) => {
                    const logo = skillLogoMap.get(tech.trim().toLowerCase());
                    return (
                      <li
                        key={tech}
                        className="inline-flex h-9 items-center gap-2 rounded-sm border border-subtle bg-section px-3 text-label text-fg"
                      >
                        {logo && (
                          <ApiImage
                            image={logo}
                            alt=""
                            sizes="36px"
                            className="h-4 w-auto max-w-[36px] shrink-0 bg-transparent object-contain"
                          />
                        )}
                        <span className="whitespace-nowrap">{tech}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {repoInfo && <p className="mt-6 text-caption text-muted">{repoInfo}</p>}

            {(showVisit || isOpenSource) && (
              <div className="mt-6 hidden flex-wrap items-center gap-2.5 tablet:flex">
                {showVisit && project.link_url && (
                  <ButtonLink
                    href={project.link_url}
                    variant="filled"
                    size="sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${project.title}`}
                    onClick={() =>
                      trackEvent({
                        type: "project_visit",
                        path: window.location.pathname,
                        project_id: project.id,
                        target: "visit",
                      })
                    }
                  >
                    Visit
                  </ButtonLink>
                )}
                {isOpenSource && project.repo_url && (
                  <ButtonLink
                    href={project.repo_url}
                    variant="outline"
                    size="sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<ArrowRightIcon />}
                    aria-label={`Source code of ${project.title} on GitHub`}
                    onClick={() =>
                      trackEvent({
                        type: "project_source",
                        path: window.location.pathname,
                        project_id: project.id,
                        target: "source",
                      })
                    }
                  >
                    Source
                  </ButtonLink>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile sticky footer */}
      {(showVisit || isOpenSource) && (
        <div className="flex items-center gap-3 border-t border-subtle bg-page p-4 tablet:hidden">
          {showVisit && project.link_url && (
            <ButtonLink
              href={project.link_url}
              variant="filled"
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${project.title}`}
              className="flex-1"
              onClick={() =>
                trackEvent({
                  type: "project_visit",
                  path: window.location.pathname,
                  project_id: project.id,
                  target: "visit",
                })
              }
            >
              Visit
            </ButtonLink>
          )}
          {isOpenSource && project.repo_url && (
            <ButtonLink
              href={project.repo_url}
              variant="outline"
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              icon={<ArrowRightIcon />}
              aria-label={`Source code of ${project.title} on GitHub`}
              className="flex-1"
              onClick={() =>
                trackEvent({
                  type: "project_source",
                  path: window.location.pathname,
                  project_id: project.id,
                  target: "source",
                })
              }
            >
              Source
            </ButtonLink>
          )}
        </div>
      )}
    </>
  );
}

/**
 * `Overlay/Project Viewer` (DESIGN.md §7):
 * - Desktop/tablet: modal terpusat 1120 px (galeri + info 2 kolom).
 * - Mobile: layar penuh (galeri swipe + sticky Visit/Source bar).
 */
export function ProjectViewer({
  projects,
  activeProject,
  skills = [],
  onSelect,
  onClose,
}: {
  projects: PublicProject[];
  activeProject: PublicProject;
  skills?: PublicSkill[];
  onSelect: (project: PublicProject) => void;
  onClose: () => void;
}) {
  const ref = useModal<HTMLDivElement>(true, onClose);
  const currentIdx = projects.findIndex((p) => p.id === activeProject.id);
  const hasPrevNext = currentIdx >= 0 && projects.length > 1;
  const gallery =
    activeProject.images.length > 0
      ? activeProject.images
      : activeProject.image
        ? [activeProject.image]
        : [];

  const skillLogoMap = useMemo(() => {
    const map = new Map<string, Image>();
    for (const s of skills) {
      if (s.logo) map.set(s.name.trim().toLowerCase(), s.logo);
    }
    return map;
  }, [skills]);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center tablet:p-6 desktop:p-10">
      <div
        className="absolute inset-0 animate-fade-in bg-black/80"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-viewer-title"
        tabIndex={-1}
        className="relative flex h-dvh w-full animate-zoom-in flex-col overflow-hidden bg-page outline-none tablet:h-auto tablet:max-h-[calc(100dvh-48px)] tablet:max-w-[1120px] tablet:rounded-md tablet:border tablet:border-subtle tablet:shadow-dialog"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-subtle px-4 py-3 tablet:px-6">
          <div className="flex items-center gap-2">
            {hasPrevNext && (
              <>
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() =>
                    onSelect(projects[(currentIdx - 1 + projects.length) % projects.length])
                  }
                  className="flex size-10 items-center justify-center rounded-sm border border-subtle text-icon transition-colors hover:bg-surface"
                >
                  <ArrowLeftIcon />
                </button>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() => onSelect(projects[(currentIdx + 1) % projects.length])}
                  className="flex size-10 items-center justify-center rounded-sm border border-subtle text-icon transition-colors hover:bg-surface"
                >
                  <ArrowRightIcon />
                </button>
              </>
            )}
            {currentIdx >= 0 && (
              <span className="ml-1 text-caption text-muted">
                Project {currentIdx + 1} of {projects.length}
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label="Close"
            data-autofocus
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-sm border border-subtle text-icon transition-colors hover:bg-surface"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <ProjectViewerBody
          key={activeProject.id}
          project={activeProject}
          gallery={gallery}
          skillLogoMap={skillLogoMap}
        />
      </div>
    </div>,
    document.body,
  );
}
