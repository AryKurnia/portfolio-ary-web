import { ButtonLink } from "@/components/ui/Button";
import { ApiImage } from "@/components/ui/ApiImage";
import { Skeleton } from "@/components/ui/Skeleton";
import type { PublicProject } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const cardBase = "flex flex-col rounded-md border border-subtle bg-page p-2";
/** Hover halus: kartu naik 2 px, garis lebih terang, gambar zoom 3%. */
const cardHover =
  "group transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-strong/40";

/**
 * `Card/Project`: gambar → judul + deskripsi (maks 2 baris) → "Visit"
 * (`Button` Filled Small, hanya bila `show_button` dan ada `link_url`).
 * `compact` = kartu carousel mobile (gambar 120 px). Kartu dalam satu baris sama tinggi
 * (`h-full` dari grid/carousel); tombol menempel di bawah kartu (`mt-auto`).
 */
export function ProjectCard({
  project,
  compact = false,
  className,
}: {
  project: PublicProject;
  compact?: boolean;
  className?: string;
}) {
  const imageHeight = compact ? "h-[120px]" : "h-[200px]";
  return (
    <article className={cn(cardBase, cardHover, className)}>
      {project.image ? (
        <div className="overflow-hidden rounded-sm">
          <ApiImage
            image={project.image}
            alt=""
            sizes="(min-width: 1200px) 359px, (min-width: 768px) 50vw, 240px"
            className={cn(
              "w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
              imageHeight,
            )}
          />
        </div>
      ) : (
        <div className={cn("w-full rounded-sm bg-skeleton", imageHeight)} aria-hidden />
      )}
      <div className="flex flex-1 flex-col px-0 pt-3">
        <h3 className="text-title">{project.title}</h3>
        <p className="mt-1 line-clamp-2 text-body-sm">{project.description}</p>
        {project.show_button && project.link_url && (
          <div className="mt-auto pt-4">
            <ButtonLink
              href={project.link_url}
              variant="filled"
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${project.title}`}
            >
              Visit
            </ButtonLink>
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
