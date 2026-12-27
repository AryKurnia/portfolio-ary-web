"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "@/components/icons";
import { ApiImage } from "@/components/ui/ApiImage";
import { ButtonLink } from "@/components/ui/Button";
import { useModal } from "@/components/ui/useModal";
import { trackEvent } from "@/lib/api/analytics";
import type { Image, PublicProject, PublicSkill } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatRepoInfo } from "./ProjectCard";

const AUTOPLAY_MS = 4500;
const EXIT_MS = 270;

function teamLabel(team: PublicProject["team"]): string | null {
  if (team === "solo") return "Solo";
  if (team === "team") return "Team";
  return null;
}

function ProjectViewerBody({
  project,
  gallery,
  skillLogoMap,
  enterDirection,
}: {
  project: PublicProject;
  gallery: Image[];
  skillLogoMap: Map<string, Image>;
  enterDirection: "next" | "prev" | null;
}) {
  const [entered, setEntered] = useState(enterDirection === null);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (enterDirection === null) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setEntered(true);
        return;
      }
      raf2 = window.requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [enterDirection]);
  const [paused, setPaused] = useState(false);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const desktopBarRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const safeIndex = gallery.length > 0 ? Math.min(imageIndex, gallery.length - 1) : 0;

  const isOpenSource = Boolean(project.repo_url);
  const repoInfo = isOpenSource ? formatRepoInfo(project.repo) : "";
  const showVisit = project.show_button && Boolean(project.link_url);
  const metaLine = [project.role, teamLabel(project.team)].filter(Boolean).join(" · ");

  const goToImage = useCallback(
    (next: number) => {
      if (gallery.length === 0) return;
      const wrapped = (next + gallery.length) % gallery.length;
      setImageIndex(wrapped);
      const track = mobileTrackRef.current;
      if (track && track.clientWidth > 0) {
        track.scrollTo({ left: wrapped * track.clientWidth, behavior: "smooth" });
      }
    },
    [gallery.length],
  );

  // Reset progres saat berpindah slide.
  useEffect(() => {
    elapsedRef.current = 0;
    lastTsRef.current = null;
    if (desktopBarRef.current) desktopBarRef.current.style.transform = "scaleX(0)";
    if (mobileBarRef.current) mobileBarRef.current.style.transform = "scaleX(0)";
  }, [safeIndex]);

  // Loop 60fps tunggal untuk auto-slide + bar progres (berhenti tepat di persentase saat hover/fokus/sentuh).
  useEffect(() => {
    if (gallery.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (paused) {
      lastTsRef.current = null;
      return;
    }

    let rafId = 0;
    function tick(ts: number) {
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
      } else {
        elapsedRef.current += ts - lastTsRef.current;
        lastTsRef.current = ts;
      }
      const progress = Math.min(1, elapsedRef.current / AUTOPLAY_MS);
      const transform = `scaleX(${progress})`;
      if (desktopBarRef.current) desktopBarRef.current.style.transform = transform;
      if (mobileBarRef.current) mobileBarRef.current.style.transform = transform;

      if (elapsedRef.current >= AUTOPLAY_MS) {
        elapsedRef.current = 0;
        lastTsRef.current = null;
        goToImage(safeIndex + 1);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastTsRef.current = null;
    };
  }, [gallery.length, paused, safeIndex, goToImage]);

  useEffect(() => {
    if (gallery.length <= 1) return;
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToImage(safeIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToImage(safeIndex + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gallery.length, safeIndex, goToImage]);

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
      <div className="min-h-0 flex-1 overflow-y-auto tablet:p-6 desktop:overflow-hidden">
        <div
          style={{
            opacity: entered ? 1 : 0,
            transform: entered
              ? "translate3d(0, 0, 0)"
              : enterDirection === "next"
                ? "translate3d(24px, 0, 0)"
                : "translate3d(-24px, 0, 0)",
          }}
          className="grid gap-6 transition-[opacity,transform] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] desktop:h-full desktop:grid-cols-[1.25fr_1fr] desktop:gap-8"
        >
          {/* Galeri */}
          <div className="min-w-0">
            {/* Mobile swipeable + auto-sliding gallery */}
            {gallery.length > 0 && (
              <div
                className="tablet:hidden"
                onTouchStart={() => setPaused(true)}
                onTouchEnd={() => setPaused(false)}
                onTouchCancel={() => setPaused(false)}
              >
                <div
                  ref={mobileTrackRef}
                  className="flex snap-x snap-mandatory overflow-x-auto bg-section [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {gallery.map((img, i) => (
                    <div
                      key={img.id}
                      className="aspect-[1.72/1] w-full shrink-0 snap-center overflow-hidden bg-section"
                    >
                      <ApiImage
                        image={img}
                        alt={`${project.title} — image ${i + 1}`}
                        sizes="100vw"
                        priority={i === 0}
                        className="size-full bg-transparent object-cover"
                      />
                    </div>
                  ))}
                </div>
                {gallery.length > 1 && (
                  <>
                    <div aria-hidden className="h-[3px] w-full overflow-hidden bg-subtle/40">
                      <div
                        ref={mobileBarRef}
                        className="h-full w-full origin-left bg-button will-change-transform"
                      />
                    </div>
                    <p className="border-b border-subtle py-2.5 text-center text-caption text-muted">
                      {safeIndex + 1} / {gallery.length} · swipe
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Desktop/tablet sliding gallery: rasio standar 1.72:1 (1376×800) penuh tanpa bar kosong */}
            {gallery.length > 0 && (
              <div className="hidden tablet:block">
                <div
                  className="group/gallery relative aspect-[1.72/1] w-full overflow-hidden rounded-sm border border-subtle bg-section"
                  onPointerMove={(e) => {
                    if (e.pointerType === "mouse") setPaused(true);
                  }}
                  onPointerLeave={() => setPaused(false)}
                  onFocusCapture={() => setPaused(true)}
                  onBlurCapture={() => setPaused(false)}
                >
                  <div
                    className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
                  >
                    {gallery.map((img, i) => (
                      <div key={img.id} className="h-full w-full shrink-0">
                        <ApiImage
                          image={img}
                          alt={`${project.title} — image ${i + 1}`}
                          sizes="(min-width: 1200px) 620px, 90vw"
                          priority={i === 0}
                          className="size-full bg-transparent object-cover"
                        />
                      </div>
                    ))}
                  </div>

                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() => goToImage(safeIndex - 1)}
                        className="absolute top-1/2 left-2.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border border-subtle bg-page/80 text-icon opacity-0 transition-[background-color,border-color,color,opacity,transform,scale] duration-150 hover:bg-page active:scale-95 focus-visible:opacity-100 group-hover/gallery:opacity-100"
                      >
                        <ArrowLeftIcon size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => goToImage(safeIndex + 1)}
                        className="absolute top-1/2 right-2.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm border border-subtle bg-page/80 text-icon opacity-0 transition-[background-color,border-color,color,opacity,transform,scale] duration-150 hover:bg-page active:scale-95 focus-visible:opacity-100 group-hover/gallery:opacity-100"
                      >
                        <ArrowRightIcon size={14} />
                      </button>
                      <span className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-sm border border-subtle bg-page/80 px-2 py-0.5 text-[11px] text-fg">
                        {safeIndex + 1} / {gallery.length}
                      </span>
                    </>
                  )}
                </div>

                {gallery.length > 1 && (
                  <div
                    aria-hidden
                    className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-subtle/40"
                  >
                    <div
                      ref={desktopBarRef}
                      className="h-full w-full origin-left rounded-full bg-button will-change-transform"
                    />
                  </div>
                )}

                {gallery.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {gallery.map((img, i) => {
                      const active = i === safeIndex;
                      return (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => goToImage(i)}
                          aria-label={`Show image ${i + 1} of ${gallery.length}`}
                          aria-current={active || undefined}
                          className={cn(
                            "h-14 w-24 shrink-0 cursor-pointer overflow-hidden rounded-sm bg-section transition-[opacity,transform,scale] duration-150 active:scale-95",
                            active
                              ? "border border-strong opacity-100 ring-1 ring-strong"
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

          {/* Info: scroll mandiri di desktop agar tinggi modal tetap stabil */}
          <div className="timeline-scroll flex min-w-0 flex-col px-6 pb-6 tablet:px-0 tablet:pb-0 desktop:min-h-0 desktop:overflow-y-auto desktop:pr-2">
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
 * - Desktop/tablet: modal terpusat 1120 px (galeri slider otomatis + bar progres + info 2 kolom).
 * - Mobile: layar penuh (galeri swipe + bar progres + sticky Visit/Source bar).
 * - Transisi buka & tutup memakai CSS `transform` + `opacity` GPU (bukan Tailwind v4 `scale`/`translate` terpisah).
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
  const [phase, setPhase] = useState<"enter" | "open" | "closing">("enter");
  const [switchDir, setSwitchDir] = useState<"next" | "prev" | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setPhase("open"));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const requestClose = useCallback(() => {
    if (phase === "closing") return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setPhase("closing");
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, EXIT_MS);
  }, [phase, onClose]);

  const ref = useModal<HTMLDivElement>(true, requestClose);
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

  const isOpen = phase === "open";

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[60] flex items-center justify-center tablet:p-6 desktop:p-10",
        phase === "closing" && "pointer-events-none",
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-black/80 transition-opacity duration-[240ms] ease-out will-change-[opacity] light:bg-black/55",
          isOpen ? "opacity-100" : "opacity-0",
        )}
        onClick={requestClose}
        aria-hidden
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-viewer-title"
        tabIndex={-1}
        style={{
          transform: isOpen
            ? "translate3d(0, 0, 0) scale(1)"
            : phase === "closing"
              ? "translate3d(0, 8px, 0) scale(0.97)"
              : "translate3d(0, 12px, 0) scale(0.96)",
        }}
        className={cn(
          "relative flex h-dvh w-full flex-col overflow-hidden bg-page outline-none transition-[opacity,transform] will-change-[opacity,transform]",
          "tablet:h-[min(640px,calc(100dvh-64px))] tablet:max-w-[1120px] tablet:rounded-md tablet:border tablet:border-subtle tablet:shadow-dialog",
          phase === "closing"
            ? "duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            : "duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-subtle px-4 py-3 tablet:px-6">
          <div className="flex items-center gap-2">
            {hasPrevNext && (
              <>
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() => {
                    setSwitchDir("prev");
                    onSelect(projects[(currentIdx - 1 + projects.length) % projects.length]);
                  }}
                  className="flex size-10 cursor-pointer items-center justify-center rounded-sm border border-subtle text-icon transition-[background-color,border-color,color,opacity,transform,scale] duration-150 hover:bg-surface active:scale-95 light:hover:bg-skeleton/50"
                >
                  <ArrowLeftIcon />
                </button>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() => {
                    setSwitchDir("next");
                    onSelect(projects[(currentIdx + 1) % projects.length]);
                  }}
                  className="flex size-10 cursor-pointer items-center justify-center rounded-sm border border-subtle text-icon transition-[background-color,border-color,color,opacity,transform,scale] duration-150 hover:bg-surface active:scale-95 light:hover:bg-skeleton/50"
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
            onClick={requestClose}
            className="flex size-10 cursor-pointer items-center justify-center rounded-sm border border-subtle text-icon transition-[background-color,border-color,color,opacity,transform,scale] duration-150 hover:bg-surface active:scale-95 light:hover:bg-skeleton/50"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <ProjectViewerBody
          key={activeProject.id}
          project={activeProject}
          gallery={gallery}
          skillLogoMap={skillLogoMap}
          enterDirection={switchDir}
        />
      </div>
    </div>,
    document.body,
  );
}
