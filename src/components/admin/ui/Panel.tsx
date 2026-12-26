"use client";

import { useEffect, useId, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { useModal } from "@/components/ui/useModal";

/**
 * Panel form (05 · Admin Overlays): desktop/tablet panel kanan 400 px, mobile layar penuh.
 * Header judul + tutup · body scroll · footer Cancel / Save. Saat menyimpan: Save → "Saving…",
 * Cancel dinonaktifkan.
 */
export function Panel({
  open,
  title,
  onClose,
  onSubmit,
  saving = false,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  saving?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const close = () => {
    if (!saving) onClose();
  };
  const ref = useModal<HTMLFormElement>(open, close);

  // Tandai <html> agar kolom konten bisa bergeser ke kiri di layar lebar (`panel-open:`).
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.panelOpen = "";
    return () => {
      delete root.dataset.panelOpen;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Layar lebar: kolom bergeser ke kiri dan tetap terlihat → latar lebih tipis */}
      <div className="absolute inset-0 animate-fade-in bg-black/50 wide:bg-black/30" onClick={close} aria-hidden />
      <form
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={saving || undefined}
        noValidate
        onSubmit={(e) => {
          // event React menembus portal; jangan sampai memicu <form> induk
          e.stopPropagation();
          onSubmit(e);
        }}
        tabIndex={-1}
        className="relative flex h-full w-full animate-panel-in flex-col border-subtle bg-section shadow-dialog outline-none tablet:w-[400px] tablet:border-l"
      >
        <header className="flex h-[70px] shrink-0 items-center justify-between border-b border-subtle pr-3 pl-6">
          <h2 id={titleId} className="text-title">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            disabled={saving}
            className="flex size-11 items-center justify-center rounded-sm text-icon hover:bg-hover"
          >
            <CloseIcon size={18} />
          </button>
        </header>
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-8">{children}</div>
        <footer className="flex shrink-0 justify-end gap-3 border-t border-subtle px-6 py-4">
          <Button size="sm" onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button size="sm" variant="filled" type="submit" loading={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </footer>
      </form>
    </div>,
    document.body,
  );
}
