import { ApiImage } from "@/components/ui/ApiImage";
import { Skeleton } from "@/components/ui/Skeleton";
import type { PublicSkill } from "@/lib/api/types";
import { cn } from "@/lib/cn";

/**
 * `Skill Chip` (#skills): daftar campuran datar, tinggi 40 px, logo opsional.
 * Tanpa logo = teks saja (tanpa monogram atau kotak kosong).
 */
export function SkillChip({ skill, index = 0 }: { skill: PublicSkill; index?: number }) {
  return (
    <li
      className="skill-pop inline-flex h-10 items-center gap-2.5 rounded-sm border border-subtle bg-section px-3.5 text-label text-fg transition-colors duration-200 hover:border-strong/40"
      style={{ "--i": index } as React.CSSProperties}
    >
      {skill.logo && (
        <ApiImage
          image={skill.logo}
          alt=""
          sizes="44px"
          className="h-5 w-auto max-w-[44px] shrink-0 bg-transparent object-contain"
        />
      )}
      <span className="whitespace-nowrap">{skill.name}</span>
    </li>
  );
}

export function SkillChipSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <li
      className={cn(
        "inline-flex h-10 items-center gap-2.5 rounded-sm border border-subtle bg-section px-3.5",
        wide ? "w-32" : "w-24",
      )}
      aria-hidden
    >
      <Skeleton shape="block" className="size-4 shrink-0" />
      <Skeleton className="h-2.5 flex-1" />
    </li>
  );
}
