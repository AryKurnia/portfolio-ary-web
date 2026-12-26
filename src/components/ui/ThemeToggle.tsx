"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { applyColorMode, readColorMode, type ColorMode } from "@/lib/theme";

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/**
 * `Theme Toggle` (Option A): tombol ikon lingkaran 40×40 (area sentuh ≥ 44 px).
 * `role=switch`, `aria-checked` = mode Dark aktif. Ikon diatur CSS (`light:`) agar
 * tidak berkedip saat hidrasi; state hanya untuk atribut ARIA.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const mode = useSyncExternalStore<ColorMode>(subscribe, readColorMode, () => "Dark");

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = mode === "Dark" ? "Light" : "Dark";
    const swap = () => {
      applyColorMode(next);
      listeners.forEach((cb) => cb());
    };
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof document.startViewTransition !== "function") return swap();

    // Tema baru menyebar melingkar dari tombol (View Transitions). Browser tanpa dukungan → instan.
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-switching"); // transisi warna elemen dimatikan selama efek
    const vt = document.startViewTransition(swap);
    vt.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 500, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {});
    vt.finished.finally(() => root.classList.remove("theme-switching"));
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={mode === "Dark"}
      aria-label="Dark mode"
      title={mode === "Dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={cn(
        "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-subtle bg-section text-icon transition-[background-color,border-color,color,transform,scale] duration-150 active:scale-95",
        "before:absolute before:-inset-0.5 before:content-['']",
        "hover:border-strong/50 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-strong",
        className,
      )}
    >
      <SunIcon className="light:hidden" />
      <MoonIcon className="hidden light:block" />
    </button>
  );
}
