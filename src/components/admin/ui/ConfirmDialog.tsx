"use client";

import { useId } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { useModal } from "@/components/ui/useModal";

/** `Dialog/Confirm`: judul + isi, Cancel / Delete. */
export function ConfirmDialog({
  open,
  title = "Delete this item?",
  body = "This action can't be undone. The item will be removed from your portfolio.",
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title?: string;
  body?: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const titleId = useId();
  const bodyId = useId();
  const cancel = () => {
    if (!busy) onCancel();
  };
  const ref = useModal<HTMLDivElement>(open, cancel);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[65] flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/50" onClick={cancel} aria-hidden />
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        className="relative w-full max-w-[400px] rounded-lg bg-section p-6 shadow-dialog outline-none"
      >
        <h2 id={titleId} className="text-title">
          {title}
        </h2>
        <p id={bodyId} className="mt-2 text-body-sm text-muted">
          {body}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button size="sm" onClick={cancel} disabled={busy} data-autofocus>
            Cancel
          </Button>
          <Button size="sm" variant="filled" loading={busy} onClick={onConfirm}>
            {busy ? "Deleting…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
