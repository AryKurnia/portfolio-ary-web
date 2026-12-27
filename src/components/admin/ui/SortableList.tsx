"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { GripHandle } from "./ListItem";

/**
 * Daftar yang bisa diurutkan (Grip). `onReorder` menerima SEMUA id dalam urutan baru —
 * API menolak daftar tidak lengkap. Keyboard: fokus Grip → Spasi → panah → Spasi.
 */
export function SortableList<T extends { id: number }>({
  items,
  label,
  onReorder,
  renderItem,
  className,
}: {
  items: T[];
  label: (item: T) => string;
  onReorder: (ids: number[]) => void;
  renderItem: (item: T, grip: ReactNode) => ReactNode;
  className?: string;
}) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragStart() {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(15);
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((i) => i.id === active.id);
    const to = items.findIndex((i) => i.id === over.id);
    onReorder(arrayMove(items, from, to).map((i) => i.id));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      // ukur ulang posisi item selama drag: saat halaman ter-scroll (mis. drag keyboard
      // di tepi layar), koordinat lama membuat item melompat ke posisi yang salah
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
    >
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <ul className={cn("flex flex-col gap-2", className)}>
          {items.map((item) => (
            <SortableRow key={item.id} id={item.id} label={label(item)} disabled={items.length < 2}>
              {(grip) => renderItem(item, grip)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({
  id,
  label,
  disabled,
  children,
}: {
  id: number;
  label: string;
  disabled: boolean;
  children: (grip: ReactNode) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "relative transition-shadow",
        isDragging && "z-20 scale-[1.015] touch-none rounded-sm shadow-dialog ring-1 ring-strong/60",
      )}
    >
      {children(
        disabled ? undefined : (
          <GripHandle
            ref={setActivatorNodeRef}
            label={label}
            dragging={isDragging}
            {...attributes}
            {...listeners}
          />
        ),
      )}
    </li>
  );
}
