"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons";

/** `Toast`: Type Success/Error · Message. Hilang otomatis setelah 2 dtk (error 4 dtk). */
type Toast = { id: number; type: "success" | "error"; message: string };
type ToastApi = { success: (message: string) => void; error: (message: string) => void };

const ToastContext = createContext<ToastApi | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const push = useCallback((type: Toast["type"], message: string) => {
    const id = nextId.current++;
    setToasts((list) => [...list.filter((t) => t.message !== message), { id, type, message }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), type === "error" ? 4000 : 2000);
  }, []);

  const [api] = useState<ToastApi>(() => ({
    success: (m) => push("success", m),
    error: (m) => push("error", m),
  }));

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-[86px] z-[70] flex flex-col items-center gap-2 tablet:inset-x-auto tablet:right-6 tablet:items-end"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === "error" ? "alert" : "status"}
            className="pointer-events-auto flex items-center gap-2.5 rounded-sm bg-button px-4 py-3 text-label text-on-button shadow-toast"
          >
            {t.type === "success" ? <CheckIcon size={14} /> : <CloseIcon size={14} />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
