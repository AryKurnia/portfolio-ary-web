"use client";

import type { ReactNode } from "react";
import { DeleteIcon, EditIcon, GripIcon } from "@/components/icons";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Image } from "@/lib/api/types";
import { cn } from "@/lib/cn";

export function DraftChip() {
  return (
    <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-strong/40 px-2 text-caption text-muted">
      Draft
    </span>
  );
}

const iconButton =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm text-icon transition-[background-color,color,transform,scale] duration-150 active:scale-95 hover:bg-surface light:hover:bg-skeleton/50";

/**
 * `Admin/List Item`: Grip (urutan) · thumbnail opsional · judul + meta · chip "Draft"
 * (di mobile ditulis di meta) · Edit & Delete.
 */
export function ListItem({
  title,
  meta,
  thumbnail,
  draft = false,
  grip,
  onEdit,
  onDelete,
  className,
}: {
  title: string;
  meta?: ReactNode;
  thumbnail?: Image | null;
  draft?: boolean;
  /** Handle drag (dari SortableList); null = tanpa grip. */
  grip?: ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[58px] items-center gap-2 rounded-sm border border-subtle bg-page py-1 pr-1 pl-2",
        className,
      )}
    >
      {grip ?? <span className="w-6 shrink-0" aria-hidden />}
      {thumbnail !== undefined && (
        <span className="size-10 shrink-0 overflow-hidden rounded-sm bg-skeleton">
          {thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element -- thumbnail kecil dari varian API
            <img
              src={thumbnail.variants["400"] ?? thumbnail.variants["128"] ?? thumbnail.url}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          )}
        </span>
      )}
      <div className="min-w-0 flex-1 py-1.5 pl-1">
        <p className="truncate text-body-sm">{title}</p>
        {(meta || draft) && (
          <p className="truncate text-caption text-muted">
            {draft && <span className="tablet:hidden">Draft · </span>}
            {meta}
          </p>
        )}
      </div>
      {draft && (
        <span className="hidden tablet:inline-flex">
          <DraftChip />
        </span>
      )}
      {onEdit && (
        <button type="button" aria-label={`Edit ${title}`} onClick={onEdit} className={iconButton}>
          <EditIcon size={20} />
        </button>
      )}
      {onDelete && (
        <button type="button" aria-label={`Delete ${title}`} onClick={onDelete} className={iconButton}>
          <DeleteIcon size={20} />
        </button>
      )}
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex min-h-[58px] flex-col justify-center gap-2 rounded-sm border border-subtle bg-page px-3" aria-hidden>
      <Skeleton className="h-3 w-2/5" />
      <Skeleton className="h-2.5 w-1/4" />
    </div>
  );
}

export function GripHandle(
  props: React.ComponentProps<"button"> & { label: string; dragging?: boolean },
) {
  const { label, dragging = false, className, onContextMenu, ...rest } = props;
  return (
    <button
      type="button"
      aria-label={`Reorder ${label}`}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu?.(e);
      }}
      className={cn(
        "flex h-11 w-6 shrink-0 cursor-grab select-none items-center justify-center rounded-sm hover:text-icon active:cursor-grabbing",
        dragging ? "touch-none text-icon" : "touch-pan-y text-icon-muted",
        className,
      )}
      {...rest}
    >
      <GripIcon />
    </button>
  );
}
