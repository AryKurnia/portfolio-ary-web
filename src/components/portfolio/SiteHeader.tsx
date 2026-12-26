"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import { NavLink } from "@/components/ui/NavLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import { SectionRail } from "./SectionRail";
import { SECTIONS, type SectionId } from "./sections";

/**
 * Section yang sedang terlihat (scroll spy) untuk state Active pada Nav Link:
 * section terakhir yang bagian atasnya sudah melewati 35% tinggi layar; di dasar halaman
 * → section terakhir. Dihitung dari posisi scroll (bukan IntersectionObserver) agar
 * hasilnya selalu konsisten, termasuk saat kembali ke paling atas.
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
 * Kotak latar Nav Link aktif yang meluncur ke link aktif (0,25 s) alih-alih melompat.
 * Posisi pertama dipasang tanpa transisi; diukur ulang saat ukuran navbar berubah (font, resize).
 */
function useNavIndicator(active: SectionId) {
  const list = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const ul = list.current;
    const box = indicator.current;
    if (!ul || !box) return;
    function place(animate: boolean) {
      const link = ul!.querySelector<HTMLElement>(`a[href="#${active}"]`);
      if (!link || link.offsetWidth === 0) return;
      box!.style.transition = animate ? "" : "none";
      box!.style.width = `${link.offsetWidth}px`;
      box!.style.transform = `translateX(${link.offsetLeft}px)`;
      box!.style.opacity = "1";
    }
    place(placed.current);
    placed.current = true;
    // ResizeObserver selalu memanggil sekali saat mulai memantau — abaikan, agar tidak
    // menimpa luncuran yang baru dimulai.
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) first = false;
      else place(false);
    });
    ro.observe(ul);
    return () => ro.disconnect();
  }, [active]);
  return { list, indicator };
}

function HamburgerIcon() {
  return (
    <svg width="30" height="17" viewBox="0 0 30 17" fill="none" aria-hidden>
      <path d="M0 .5h30M0 8.5h30M0 16.5h30" stroke="currentColor" />
    </svg>
  );
}

/**
 * Navbar portofolio. Desktop: logo · Nav Link · pemisah · Theme Toggle.
 * Tablet: logo · Theme Toggle · hamburger (menu kanan atas).
 * Mobile: hamburger (menu kiri atas) · Theme Toggle.
 */
export function SiteHeader({
  name,
  sections = SECTIONS,
}: {
  name: string;
  /** Section yang tampil (mis. tanpa #certificates bila belum ada sertifikat terbit). */
  sections?: readonly SectionId[];
}) {
  const active = useActiveSection(sections);
  const nav = useNavIndicator(active);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    function onPointer(e: PointerEvent) {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  function close() {
    setOpen(false);
    menuButton.current?.focus();
  }

  return (
    <>
      <SectionRail sections={sections} active={active} />
      <header className="sticky top-0 z-40 bg-page tablet:border-b tablet:border-subtle">
        <div className="mx-auto flex h-16 max-w-[1366px] items-center justify-between px-6 tablet:h-[70px] tablet:px-10 desktop:px-30">
          <a href="#home" className="hidden text-title tablet:block">
            {name}
          </a>

          <nav aria-label="Sections" className="hidden items-center desktop:flex">
            <ul ref={nav.list} className="relative flex items-center gap-2">
              <span
                ref={nav.indicator}
                aria-hidden
                className="absolute top-0 left-0 h-[38px] rounded-sm bg-surface opacity-0 transition-[transform,width] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
              />
              {sections.map((id) => (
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

          <div className="flex w-full items-center justify-between tablet:w-auto tablet:gap-5 desktop:hidden">
            <button
              ref={menuButton}
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
              className="-ml-2 flex size-11 items-center justify-center text-icon tablet:order-2 tablet:-mr-2 tablet:ml-0"
            >
              <HamburgerIcon />
            </button>
            <ThemeToggle className="tablet:order-1" />
          </div>
        </div>

        {open && (
          <div
            ref={panel}
            id="mobile-menu"
            role="dialog"
            aria-modal="false"
            aria-label="Menu"
            className={cn(
              "absolute top-4 left-6 z-50 w-[220px] rounded-md border border-subtle bg-section p-2 shadow-menu",
              "tablet:right-10 tablet:left-auto",
            )}
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="mb-1 flex size-11 items-center justify-center text-icon"
            >
              <CloseIcon size={22} />
            </button>
            <nav aria-label="Sections">
              <ul className="flex flex-col gap-1">
                {sections.map((id) => (
                  <li key={id}>
                    <NavLink size="mobile" href={`#${id}`} active={active === id} onClick={() => setOpen(false)}>
                      #{id}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
