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
import { useMemo, useState, type ReactNode } from "react";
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
  const [prevItems, setPrevItems] = useState(items);
  const [optimisticIds, setOptimisticIds] = useState<number[] | null>(null);
  if (items !== prevItems) {
    setPrevItems(items);
    setOptimisticIds(null);
  }

  const displayItems = useMemo(() => {
    if (!optimisticIds || optimisticIds.length !== items.length) return items;
    const byId = new Map(items.map((item) => [item.id, item]));
    const ordered: T[] = [];
    for (const id of optimisticIds) {
      const found = byId.get(id);
      if (!found) return items;
      ordered.push(found);
    }
    return ordered;
  }, [items, optimisticIds]);

  const itemIds = useMemo(() => displayItems.map((i) => i.id), [displayItems]);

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
    const from = displayItems.findIndex((i) => i.id === active.id);
    const to = displayItems.findIndex((i) => i.id === over.id);
    if (from < 0 || to < 0) return;
    const nextIds = arrayMove(displayItems, from, to).map((i) => i.id);
    setOptimisticIds(nextIds);
    onReorder(nextIds);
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
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        <ul className={cn("flex flex-col gap-2", className)}>
          {displayItems.map((item) => (
            <SortableRow
              key={item.id}
              id={item.id}
              label={label(item)}
              disabled={displayItems.length < 2}
            >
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
    useSortable({ id, disabled, animateLayoutChanges: () => false });
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition: isDragging ? undefined : transition,
      }}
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
