import { ApiImage } from "@/components/ui/ApiImage";
import { Skeleton } from "@/components/ui/Skeleton";
import type { PublicSkillGroup } from "@/lib/api/types";
import { cn } from "@/lib/cn";

type Skill = PublicSkillGroup["items"][number];

const tileBase =
  "flex w-[101px] flex-col items-center justify-center gap-2 rounded-md border border-subtle bg-section px-2 py-4 tablet:w-[124px] desktop:w-[174px]";

/**
 * `Skill Tile`: logo (slot) + nama, lebar 101 / 124 / 174.
 * `index` = urutan dalam kategori → muncul satu per satu saat kategori di-scroll (.skill-pop).
 */
export function SkillTile({ skill, index = 0 }: { skill: Skill; index?: number }) {
  return (
    <li
      className={cn(tileBase, "skill-pop transition-colors duration-200 hover:border-strong/40")}
      style={{ "--i": index } as React.CSSProperties}
    >
      <span className="flex h-12 w-full items-center justify-center">
        {skill.logo ? (
          <ApiImage
            image={skill.logo}
            alt=""
            sizes="48px"
            className="h-12 w-auto max-w-full bg-transparent object-contain"
          />
        ) : (
          <Skeleton shape="block" className="size-12 animate-none" />
        )}
      </span>
      <span className="max-w-full truncate text-caption text-muted">{skill.name}</span>
    </li>
  );
}

export function SkillTileSkeleton() {
  return (
    <li className={cn(tileBase)} aria-hidden>
      <Skeleton shape="block" className="size-12" />
      <Skeleton className="h-2.5 w-14" />
    </li>
  );
}
