import type { ReactNode } from "react";
import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import type { SectionId } from "@/components/portfolio/sections";

/** Kartu section admin (radius 12) dengan `Admin/Section Header`: judul · deskripsi · Add. */
export function SectionCard({
  id,
  description,
  onAdd,
  addLabel = "Add",
  children,
}: {
  id: SectionId;
  description: string;
  onAdd?: () => void;
  addLabel?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={`admin-${id}`}
      aria-labelledby={`admin-${id}-title`}
      className="scroll-mt-[136px] rounded-md border border-subtle bg-section p-4 tablet:scroll-mt-[150px] tablet:p-6 desktop:scroll-mt-24"
    >
      <SubHeader
        level={2}
        id={`admin-${id}-title`}
        title={`#${id}`}
        description={description}
        onAdd={onAdd}
        addLabel={addLabel}
      />
      <div className="mt-6 flex flex-col gap-6">{children}</div>
    </section>
  );
}

/** Header sub-list (mis. "Categories", "Social links"). */
export function SubHeader({
  title,
  description,
  onAdd,
  addLabel = "Add",
  level = 3,
  id,
}: {
  title: string;
  description?: string;
  onAdd?: () => void;
  addLabel?: string;
  level?: 2 | 3;
  id?: string;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Heading id={id} className={level === 2 ? "text-heading" : "text-title"}>
          {title}
        </Heading>
        {description && <p className="mt-1 text-caption text-muted">{description}</p>}
      </div>
      {onAdd && (
        <Button size="sm" icon={<PlusIcon size={14} />} onClick={onAdd} aria-label={`${addLabel} ${title.replace("#", "")}`}>
          {addLabel}
        </Button>
      )}
    </div>
  );
}

/** `Empty State`: judul + isi + tombol Add. */
export function EmptyState({
  title,
  body,
  actionLabel = "Add item",
  onAction,
}: {
  title?: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-input px-6 py-10 text-center">
      {title && <p className="text-title">{title}</p>}
      <p className="text-caption text-muted">{body}</p>
      {onAction && (
        <Button size="sm" icon={<PlusIcon size={14} />} onClick={onAction} className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
