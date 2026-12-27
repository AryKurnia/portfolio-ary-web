"use client";

import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useId, useMemo, useRef, useState } from "react";
import { CloseIcon, PlusIcon } from "@/components/icons";
import { Spinner } from "@/components/ui/Button";
import { api, type UploadedImage } from "@/lib/api/admin-resources";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { FieldError } from "./FormField";

const MAX_IMAGES = 10;
const MAX_MB = 2;

function previewUrl(image: UploadedImage) {
  const widths = Object.keys(image.variants)
    .filter((w) => /^\d+$/.test(w))
    .map(Number)
    .sort((a, b) => a - b);
  const best = widths.filter((w) => w <= 400).at(-1) ?? widths[0];
  return best !== undefined ? image.variants[String(best)] : image.url;
}

function uploadError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "PAYLOAD_TOO_LARGE") return `File must be ${MAX_MB} MB or smaller.`;
    if (error.code === "UNSUPPORTED_MEDIA_TYPE") return error.message;
    if (error.code === "VALIDATION_ERROR") return error.details[0]?.message ?? error.message;
    if (error.code === "NETWORK_ERROR") return "Couldn't reach the server. Try again.";
  }
  return "Couldn't upload the image. Try again.";
}

function SortableTile({
  image,
  isCover,
  disabled,
  onRemove,
}: {
  image: UploadedImage;
  isCover: boolean;
  disabled?: boolean;
  onRemove: (id: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
    disabled,
    animateLayoutChanges: () => false,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: isDragging ? undefined : transition,
      }}
      onContextMenu={(e) => e.preventDefault()}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative aspect-[1.72/1] cursor-grab select-none overflow-hidden rounded-sm bg-page active:cursor-grabbing",
        isCover ? "border-2 border-strong" : "border border-subtle hover:border-strong/50",
        isDragging
          ? "z-20 scale-[1.03] touch-none opacity-95 shadow-dialog ring-2 ring-strong"
          : "touch-pan-y",
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau hasil upload */}
      <img
        src={previewUrl(image)}
        alt={isCover ? "Project cover" : "Project gallery image"}
        draggable={false}
        className="size-full object-cover"
      />
      {isCover && (
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-[4px] bg-page/90 px-1.5 py-0.5 text-[10px] font-bold text-fg">
          Cover
        </span>
      )}
      <button
        type="button"
        aria-label="Remove image"
        disabled={disabled}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => onRemove(image.id)}
        className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-sm bg-page/85 text-icon transition-colors hover:bg-page disabled:opacity-50"
      >
        <CloseIcon size={12} />
      </button>
    </div>
  );
}

/**
 * Field galeri multi-gambar project (`image_ids[]`, maks 10).
 * Urutan pertama otomatis menjadi Cover thumbnail kartu.
 */
export function GalleryField({
  label = "Gallery",
  value,
  onChange,
  error,
  disabled,
  onBusyChange,
}: {
  label?: string;
  value: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  error?: string;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const shownError = localError ?? error;

  const itemIds = useMemo(() => value.map((i) => i.id), [value]);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragStart() {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(15);
    }
  }

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = value.findIndex((i) => i.id === active.id);
    const newIndex = value.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onChange(arrayMove(value, oldIndex, newIndex));
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setLocalError(null);
    const remaining = MAX_IMAGES - value.length;
    if (remaining <= 0) {
      setLocalError(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }
    const files = Array.from(fileList).slice(0, remaining);
    setUploading(true);
    onBusyChange?.(true);
    const next = [...value];
    try {
      for (const file of files) {
        if (file.size > MAX_MB * 1024 * 1024) {
          setLocalError(`${file.name}: must be ${MAX_MB} MB or smaller.`);
          continue;
        }
        const uploaded = await api.upload("project_image", file);
        if (!next.some((i) => i.id === uploaded.id)) {
          next.push(uploaded);
        }
      }
    } catch (e) {
      setLocalError(uploadError(e));
    } finally {
      if (next.length !== value.length) {
        onChange(next);
      }
      setUploading(false);
      onBusyChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const busy = disabled || uploading;

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-2 text-label">
        {label}
      </label>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={itemIds} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-3 gap-2">
            {value.map((img, idx) => (
              <SortableTile
                key={img.id}
                image={img}
                isCover={idx === 0}
                disabled={busy}
                onRemove={(removeId) => onChange(value.filter((i) => i.id !== removeId))}
              />
            ))}

            {value.length < MAX_IMAGES && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!busy) void handleFiles(e.dataTransfer.files);
                }}
                className={cn(
                  "relative flex aspect-[1.72/1] flex-col items-center justify-center gap-1 rounded-sm border border-dashed bg-page/40 px-2 text-center text-caption text-muted transition-colors",
                  shownError ? "border-2 border-strong" : "border-input hover:border-strong/60 hover:text-fg",
                )}
              >
                {uploading ? <Spinner /> : <PlusIcon size={16} />}
                <span className="leading-tight">{uploading ? "Uploading…" : "Add image"}</span>
                <input
                  ref={inputRef}
                  id={id}
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  disabled={busy}
                  aria-describedby={`${id}-hint`}
                  onChange={(e) => void handleFiles(e.target.files)}
                  className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>

      <p id={`${id}-hint`} className="mt-1.5 text-caption text-muted">
        PNG/JPG/WebP · max 2 MB · min 1200 px · drag to reorder · first = card thumbnail
      </p>
      {shownError && <FieldError message={shownError} />}
    </div>
  );
}
