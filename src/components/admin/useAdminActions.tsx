"use client";

import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useCallback, useState, type ReactNode } from "react";
import { currentAccessToken } from "@/lib/api/admin";
import { revalidatePortfolio } from "@/lib/api/admin-resources";
import { ApiError } from "@/lib/api/errors";
import type { FieldError } from "@/lib/api/types";
import { useAdminSession } from "./AdminSession";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { useToast } from "./ui/Toast";

type RunOptions = {
  /** Query yang dimuat ulang setelah berhasil. */
  invalidate: QueryKey[];
  /** Toast sukses; default "Changes saved". `false` = tanpa toast. */
  success?: string | false;
  /** 400/409 dengan `details` → pesan per field; kembalikan detail yang tidak punya field di form. */
  onFieldErrors?: (details: FieldError[]) => FieldError[];
  /** Toast khusus untuk 409 tanpa `details`. */
  conflictMessage?: string;
};

/**
 * Menjalankan aksi admin dengan pemetaan `error.code` → UI (Panduan Integrasi):
 * 400 → pesan per field · 409 → field/Toast · 401 (refresh gagal) → Admin Login ·
 * lainnya → Toast "Couldn't save changes". Sukses → muat ulang data + revalidasi portofolio.
 */
export function useAdminActions() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { expire } = useAdminSession();

  const run = useCallback(
    async <T,>(fn: () => Promise<T>, opts: RunOptions): Promise<{ ok: true; value: T } | { ok: false }> => {
      try {
        const value = await fn();
        await Promise.all(opts.invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
        void revalidatePortfolio(currentAccessToken());
        if (opts.success !== false) toast.success(opts.success ?? "Changes saved");
        return { ok: true, value };
      } catch (error) {
        if (!(error instanceof ApiError)) {
          toast.error("Couldn't save changes");
          return { ok: false };
        }
        switch (error.code) {
          case "UNAUTHORIZED":
            expire();
            break;
          case "VALIDATION_ERROR":
          case "CONFLICT":
            if (error.details.length > 0 && opts.onFieldErrors) {
              const rest = opts.onFieldErrors(error.details);
              if (rest.length > 0) toast.error(rest[0].message);
            } else if (error.code === "CONFLICT" && opts.conflictMessage) toast.error(opts.conflictMessage);
            else toast.error(error.details[0]?.message ?? error.message);
            break;
          case "NOT_FOUND":
            toast.error("This item no longer exists.");
            await Promise.all(opts.invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
            break;
          case "NETWORK_ERROR":
            toast.error("Couldn't reach the server");
            break;
          default:
            toast.error("Couldn't save changes");
        }
        return { ok: false };
      }
    },
    [expire, queryClient, toast],
  );

  /** Simpan urutan baru (optimistis) lalu kirim semua id; gagal → kembalikan urutan. */
  const reorder = useCallback(
    async <T extends { id: number }>(
      queryKey: QueryKey,
      ids: number[],
      apply: (data: T[], ids: number[]) => T[],
      send: () => Promise<unknown>,
    ) => {
      const previous = queryClient.getQueryData<T[]>(queryKey);
      if (previous) queryClient.setQueryData<T[]>(queryKey, apply(previous, ids));
      const result = await run(send, { invalidate: [queryKey], success: false });
      if (!result.ok && previous) queryClient.setQueryData(queryKey, previous);
    },
    [queryClient, run],
  );

  return { run, reorder, toast };
}

/** Urutkan ulang subset `ids` di dalam array (item lain tetap di tempatnya). */
export function applyOrder<T extends { id: number }>(items: T[], ids: number[]): T[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  const slots = items.map((i, index) => (ids.includes(i.id) ? index : -1)).filter((i) => i >= 0);
  const next = [...items];
  slots.forEach((slot, n) => {
    next[slot] = byId.get(ids[n])!;
  });
  return next;
}

/** Alur hapus: dialog konfirmasi → aksi → toast "Item deleted". */
export function useDeleteFlow() {
  const [pending, setPending] = useState<{
    title?: string;
    body?: string;
    action: () => Promise<{ ok: boolean }>;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const ask = useCallback(
    (action: () => Promise<{ ok: boolean }>, text?: { title?: string; body?: string }) =>
      setPending({ action, ...text }),
    [],
  );

  const dialog: ReactNode = (
    <ConfirmDialog
      open={pending !== null}
      title={pending?.title}
      body={pending?.body}
      busy={busy}
      onCancel={() => setPending(null)}
      onConfirm={async () => {
        if (!pending) return;
        setBusy(true);
        await pending.action();
        setBusy(false);
        setPending(null);
      }}
    />
  );

  return { ask, dialog };
}

/**
 * Pasang `details[]` API ke field form (react-hook-form `setError`).
 * `fields`: nama field di form; `map`: nama field API → nama field form (mis. photo_id → photo).
 */
export function fieldErrorSetter<F extends string>(
  setError: (name: F, error: { type: string; message: string }) => void,
  fields: readonly F[],
  map: Partial<Record<string, F>> = {},
) {
  return (details: FieldError[]) => {
    const rest: FieldError[] = [];
    for (const d of details) {
      const name = (map[d.field] ?? d.field) as F;
      if (fields.includes(name)) setError(name, { type: "server", message: d.message });
      else rest.push(d);
    }
    return rest;
  };
}
