"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRightIcon, CloseIcon } from "@/components/icons";
import { BrandLockup } from "@/components/ui/BrandLockup";
import { NavLink } from "@/components/ui/NavLink";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { trackEvent } from "@/lib/api/analytics";
import type { PublicSocialLink } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { SectionRail } from "./SectionRail";
import { SECTIONS, type SectionId } from "./sections";

/**
 * Section yang sedang terlihat (scroll spy) untuk state Active pada Nav Link:
 * section terakhir yang bagian atasnya sudah melewati 35% tinggi layar; di dasar halaman
 * → section terakhir.
 */
function useActiveSection(sections: readonly SectionId[]) {
  const [active, setActive] = useState<SectionId>("home");
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current: SectionId = "home";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(atBottom ? sections[sections.length - 1] : current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [sections]);
  return active;
}

/**
 * Kotak latar Nav Link aktif yang meluncur ke link aktif (0,25 s).
 * Saat berada di `#home` (tidak ada tautan di nav), indikator disembunyikan.
 */
function useNavIndicator(
  active: SectionId,
  listRef: React.RefObject<HTMLUListElement | null>,
  indicatorRef: React.RefObject<HTMLSpanElement | null>,
) {
  const placed = useRef(false);
  useLayoutEffect(() => {
    const ul = listRef.current;
    const box = indicatorRef.current;
    if (!ul || !box) return;
    function place(animate: boolean) {
      const link = ul!.querySelector<HTMLElement>(`a[href="#${active}"]`);
      if (!link || link.offsetWidth === 0) {
        box!.style.opacity = "0";
        return;
      }
      box!.style.transition = animate ? "" : "none";
      box!.style.width = `${link.offsetWidth}px`;
      box!.style.transform = `translateX(${link.offsetLeft}px)`;
      box!.style.opacity = "1";
    }
    place(placed.current);
    placed.current = true;
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) first = false;
      else place(false);
    });
    ro.observe(ul);
    return () => ro.disconnect();
  }, [active, listRef, indicatorRef]);
}

function HamburgerIcon() {
  return (
    <svg width="24" height="16" viewBox="0 0 24 16" fill="none" aria-hidden>
      <path d="M0 1h24M0 8h24M0 15h24" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Navbar portofolio (DESIGN.md §4):
 * - Sticky dengan efek blur + border bawah setelah scroll > 8 px.
 * - Tanpa tautan #home: klik BrandLockup kembali ke atas (#home).
 * - Desktop: BrandLockup · Nav Link · pemisah · Theme Toggle lingkaran.
 * - Tablet: BrandLockup · Theme Toggle · hamburger (drawer kanan).
 * - Mobile: hamburger + BrandMark · Theme Toggle (Terminal Drawer kiri).
 */
export function SiteHeader({
  name,
  sections = SECTIONS,
  socialLinks = [],
}: {
  name: string;
  /** Section yang tampil (mis. tanpa #certificates bila belum ada sertifikat terbit). */
  sections?: readonly SectionId[];
  /** Tautan sosial untuk footer drawer mobile. */
  socialLinks?: PublicSocialLink[];
}) {
  const navSections = sections.filter((id) => id !== "home");
  const active = useActiveSection(sections);
  const navListRef = useRef<HTMLUListElement>(null);
  const navIndicatorRef = useRef<HTMLSpanElement>(null);
  useNavIndicator(active, navListRef, navIndicatorRef);
  const [scrolled, setScrolled] = useState(false);
  const [drawerPhase, setDrawerPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const isDrawerMounted = drawerPhase !== "closed";
  const isDrawerOpen = drawerPhase === "open";
  const isDrawerClosing = drawerPhase === "closing";
  const isDrawerExpanded = drawerPhase === "opening" || drawerPhase === "open";
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const restoreFocusRef = useRef(true);

  const clearDrawerTimers = useCallback(() => {
    if (raf1Ref.current !== null) {
      window.cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      window.cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const resetDrawerImmediate = useCallback(() => {
    clearDrawerTimers();
    setDrawerPhase("closed");
  }, [clearDrawerTimers]);

  // Saat rute berpindah dan halaman `/` disembunyikan Next.js `<Activity>`,
  // pastikan timer & state drawer selalu di-reset agar saat kembali halaman tidak freeze.
  useLayoutEffect(() => {
    return () => {
      clearDrawerTimers();
      setDrawerPhase("closed");
    };
  }, [clearDrawerTimers]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openDrawer = useCallback(
    (trigger?: HTMLButtonElement | null) => {
      clearDrawerTimers();
      triggerRef.current = trigger ?? null;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDrawerPhase("open");
        return;
      }
      if (drawerPhase === "closing") {
        raf1Ref.current = window.requestAnimationFrame(() => {
          raf1Ref.current = null;
          setDrawerPhase("open");
        });
        return;
      }
      setDrawerPhase("opening");
      raf1Ref.current = window.requestAnimationFrame(() => {
        raf1Ref.current = null;
        raf2Ref.current = window.requestAnimationFrame(() => {
          raf2Ref.current = null;
          setDrawerPhase("open");
        });
      });
    },
    [clearDrawerTimers, drawerPhase],
  );

  const closeDrawer = useCallback(
    (restoreFocus = true) => {
      if (drawerPhase === "closed" || drawerPhase === "closing") return;
      clearDrawerTimers();
      restoreFocusRef.current = restoreFocus;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDrawerPhase("closed");
        if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
        return;
      }
      setDrawerPhase("closing");
    },
    [clearDrawerTimers, drawerPhase],
  );

  useEffect(() => {
    if (drawerPhase !== "closing") return;
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setDrawerPhase("closed");
      if (restoreFocusRef.current) triggerRef.current?.focus({ preventScroll: true });
    }, 260);
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [drawerPhase]);

  useEffect(() => {
    if (!isDrawerExpanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer(true);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isDrawerExpanded, closeDrawer]);

  useEffect(() => {
    if (drawerPhase !== "open") return;
    panel.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, [drawerPhase]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-sm focus:bg-button focus:px-4 focus:py-2 focus:text-btn focus:text-on-button"
      >
        Skip to content
      </a>
      <SectionRail sections={sections} active={active} />
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-colors duration-200",
          scrolled
            ? "border-subtle bg-page/80 backdrop-blur-md"
            : "border-transparent bg-page",
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1366px] items-center justify-between px-6 tablet:h-[70px] tablet:px-10 desktop:px-30">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={isDrawerExpanded}
              aria-controls="mobile-menu"
              onClick={(e) => openDrawer(e.currentTarget)}
              className="-ml-2 flex size-11 cursor-pointer items-center justify-center rounded-sm text-icon transition-[background-color,transform,scale] duration-150 hover:bg-surface active:scale-95 tablet:hidden"
            >
              <HamburgerIcon />
            </button>
            <a href="#home" aria-label={name} className="rounded-sm transition-opacity hover:opacity-85">
              <BrandLockup name={name} nameClassName="hidden tablet:inline" />
            </a>
          </div>

          <nav aria-label="Sections" className="hidden items-center desktop:flex">
            <ul ref={navListRef} className="relative flex items-center gap-1">
              <span
                ref={navIndicatorRef}
                aria-hidden
                className="absolute top-0 left-0 h-[38px] rounded-sm bg-surface light:bg-skeleton/70 opacity-0 transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              />
              {navSections.map((id) => (
                <li key={id}>
                  <NavLink href={`#${id}`} active={active === id} indicator>
                    #{id}
                  </NavLink>
                </li>
              ))}
            </ul>
            <span className="mx-4 h-6 w-px bg-subtle" aria-hidden />
            <ThemeToggle />
          </nav>

          <div className="flex items-center gap-3 desktop:hidden">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={isDrawerExpanded}
              aria-controls="mobile-menu"
              onClick={(e) => openDrawer(e.currentTarget)}
              className="hidden size-11 -mr-2 cursor-pointer items-center justify-center rounded-sm text-icon transition-[background-color,transform,scale] duration-150 hover:bg-surface active:scale-95 tablet:flex"
            >
              <HamburgerIcon />
            </button>
          </div>
        </div>
      </header>

      {isDrawerMounted && (
        <div
          className={cn(
            "fixed inset-0 z-50 desktop:hidden",
            isDrawerClosing && "pointer-events-none",
          )}
        >
          <div
            className={cn(
              "absolute inset-0 bg-black/60 transition-opacity will-change-[opacity]",
              isDrawerClosing
                ? "pointer-events-none duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                : "duration-300 ease-out",
              isDrawerOpen ? "opacity-100" : "opacity-0",
            )}
            onClick={() => closeDrawer(true)}
            aria-hidden
          />
          <div
            ref={panel}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={cn(
              "fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[calc(100vw-32px)] flex-col border-r border-subtle bg-page shadow-menu transition-[transform] will-change-transform",
              "tablet:right-0 tablet:left-auto tablet:border-r-0 tablet:border-l",
              isDrawerClosing
                ? "pointer-events-none duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                : "duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              isDrawerOpen
                ? "[transform:translate3d(0,0,0)]"
                : "[transform:translate3d(-100%,0,0)] tablet:[transform:translate3d(100%,0,0)]",
            )}
          >
            <div className="relative flex items-center justify-center border-b border-subtle px-4 py-3">
              <div className="absolute left-4 flex items-center gap-1.5" aria-hidden>
                <span className="size-2.5 rounded-full bg-icon-muted/40" />
                <span className="size-2.5 rounded-full bg-icon-muted/40" />
                <span className="size-2.5 rounded-full bg-icon-muted/40" />
              </div>
              <span className="text-caption text-muted">nav — portfolio</span>
            </div>

            <div className="flex items-center justify-between border-b border-subtle px-4 py-3.5">
              <BrandLockup name={name} />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => closeDrawer(true)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-subtle text-icon transition-[background-color,transform,scale] duration-150 hover:bg-surface active:scale-95"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <p className="mb-3 text-caption text-muted">$ cd ~/</p>
              <nav aria-label="Sections">
                <ul className="flex flex-col gap-1">
                  {navSections.map((id, i) => {
                    const isActive = active === id;
                    return (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          aria-current={isActive ? "location" : undefined}
                          onClick={() => closeDrawer(false)}
                          className={cn(
                            "flex h-11 items-center justify-between rounded-sm px-3 text-body transition-colors",
                            isActive
                              ? "bg-surface font-bold text-fg light:bg-skeleton/70"
                              : "text-muted hover:bg-surface light:hover:bg-skeleton/50 hover:text-fg",
                          )}
                        >
                          <span>#{id}</span>
                          <span className="text-caption text-muted">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="border-t border-subtle px-4 py-4">
              <Link
                href="/projects"
                onClick={() => {
                  resetDrawerImmediate();
                  trackEvent({
                    type: "project_archive",
                    path: window.location.pathname,
                    target: "drawer",
                  });
                }}
                className="flex items-center justify-between rounded-sm py-2 text-body-sm text-fg transition-opacity hover:opacity-80"
              >
                <span>See all projects</span>
                <ArrowRightIcon />
              </Link>
              {socialLinks.length > 0 && (
                <SocialLinks links={socialLinks} variant="icon" className="mt-3 justify-between" />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
