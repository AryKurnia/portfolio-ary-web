"use client";

import { ArrowRightIcon } from "@/components/icons";
import { ApiImage } from "@/components/ui/ApiImage";
import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { trackEvent } from "@/lib/api/analytics";
import type { ProjectRepoInfo, PublicProject } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const cardBase = "flex flex-col rounded-md border border-subtle bg-page p-2";
/** Hover halus: kartu naik 2 px, garis lebih terang, gambar zoom 3%. */
const cardHover =
  "group transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-strong/40";

/** Info repo monokrom dari sinkronisasi backend GitHub (DESIGN.md §8). */
export function formatRepoInfo(repo: ProjectRepoInfo | null): string {
  if (!repo) return "";
  return [
    repo.language,
    repo.stars > 0 ? `★ ${repo.stars}` : null,
    repo.license,
    repo.archived ? "Archived" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * `Card/Project`: gambar → chip "Open source" (opsional) → judul + deskripsi (maks 2 baris)
 * → info repo (opsional) → tombol "Visit" (Filled) & "Source" (Outline).
 * Klik gambar atau judul memanggil `onOpen` untuk membuka `Overlay/Project Viewer`.
 */
export function ProjectCard({
  project,
  compact = false,
  className,
  onOpen,
}: {
  project: PublicProject;
  compact?: boolean;
  className?: string;
  onOpen?: () => void;
}) {
  const imageHeight = compact ? "h-[120px]" : "h-[200px]";
  const cover = project.images[0] ?? project.image;
  const isOpenSource = Boolean(project.repo_url);
  const repoInfo = isOpenSource ? formatRepoInfo(project.repo) : "";
  const showVisit = project.show_button && Boolean(project.link_url);

  const imageContent = cover ? (
    <ApiImage
      image={cover}
      alt=""
      sizes="(min-width: 1200px) 359px, (min-width: 768px) 50vw, 240px"
      className={cn(
        "w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
        imageHeight,
      )}
    />
  ) : (
    <div className={cn("w-full rounded-sm bg-skeleton", imageHeight)} aria-hidden />
  );

  return (
    <article className={cn(cardBase, cardHover, className)}>
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Inspect ${project.title}`}
          className="block w-full overflow-hidden rounded-sm text-left focus-visible:outline-2 focus-visible:outline-strong"
        >
          {imageContent}
        </button>
      ) : (
        <div className="overflow-hidden rounded-sm">{imageContent}</div>
      )}

      <div className="flex flex-1 flex-col px-0 pb-1">
        {isOpenSource && (
          <span className="mt-3 inline-flex h-6 self-start items-center rounded-full border border-subtle px-2.5 text-caption text-muted">
            Open source
          </span>
        )}

        {onOpen ? (
          <h3 className={cn("text-title", isOpenSource ? "mt-2" : "mt-3")}>
            <button
              type="button"
              onClick={onOpen}
              className="text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-strong"
            >
              {project.title}
            </button>
          </h3>
        ) : (
          <h3 className={cn("text-title", isOpenSource ? "mt-2" : "mt-3")}>{project.title}</h3>
        )}

        <p className="mt-1 line-clamp-2 text-body-sm text-muted">{project.description}</p>

        {repoInfo && <p className="mt-2 truncate text-caption text-muted">{repoInfo}</p>}

        {(showVisit || isOpenSource) && (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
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
    </article>
  );
}

export function ProjectCardSkeleton({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn(cardBase, className)} aria-hidden>
      <Skeleton shape="block" className={cn("w-full", compact ? "h-[120px]" : "h-[200px]")} />
      <div className="flex flex-col gap-2 pt-3">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="w-full" />
        <Skeleton className="w-4/5" />
        <Skeleton shape="block" className="mt-2 h-10 w-[74px]" />
      </div>
    </div>
  );
}
