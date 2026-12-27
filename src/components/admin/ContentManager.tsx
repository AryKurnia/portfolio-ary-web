"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, type SectionId } from "@/components/portfolio/sections";
import { Button } from "@/components/ui/Button";
import { NavLink } from "@/components/ui/NavLink";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { AdminDashboard } from "./AdminDashboard";
import { useAdminSession } from "./AdminSession";
import { AdminTopBar } from "./AdminTopBar";
import { CertificatesSection } from "./sections/CertificatesSection";
import { ContactSection } from "./sections/ContactSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { AboutSection, HomeSection } from "./sections/HomeAboutSections";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ToastProvider } from "./ui/Toast";

type AdminView = "dashboard" | "content";

function readInitialView(): AdminView {
  if (typeof window === "undefined") return "dashboard";
  return new URLSearchParams(window.location.search).get("view") === "content"
    ? "content"
    : "dashboard";
}

function writeViewToUrl(view: AdminView) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set("view", view);
  window.history.replaceState({}, "", url.toString());
}

/** Section yang sedang terlihat (scroll spy) → state Active di sidebar / tab. */
function useActiveSection() {
  const [active, setActive] = useState<SectionId>("home");
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current: SectionId = SECTIONS[0];
      for (const id of SECTIONS) {
        const el = document.getElementById(`admin-${id}`);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(atBottom ? SECTIONS[SECTIONS.length - 1] : current);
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
  }, []);
  return active;
}

function SectionNav({ active, variant }: { active: SectionId; variant: "sidebar" | "tabs" }) {
  return (
    <nav aria-label="Content sections">
      <ul className={cn(variant === "sidebar" ? "flex flex-col gap-1" : "flex gap-2")}>
        {SECTIONS.map((id) => (
          <li key={id} className="shrink-0">
            <NavLink
              size={variant === "sidebar" ? "mobile" : "desktop"}
              href={`#admin-${id}`}
              active={active === id}
              className={variant === "sidebar" ? "text-label" : "h-10 text-body"}
            >
              #{id}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ViewSwitcher({
  view,
  onChange,
  fullWidth = false,
}: {
  view: AdminView;
  onChange: (next: AdminView) => void;
  fullWidth?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="Admin view"
      className={cn(
        "rounded-sm border border-subtle bg-section p-1",
        fullWidth ? "grid w-full grid-cols-2 gap-1" : "inline-flex items-center gap-1",
      )}
    >
      {(["dashboard", "content"] as const).map((item) => {
        const active = view === item;
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item)}
            className={cn(
              "h-8 cursor-pointer rounded-[6px] px-3.5 text-caption transition-[background-color,color,transform,scale] duration-150 active:scale-[0.97]",
              active
                ? "bg-button font-bold text-on-button"
                : "text-muted hover:text-fg",
            )}
          >
            {item === "dashboard" ? "Dashboard" : "Content"}
          </button>
        );
      })}
    </div>
  );
}

function ContentView() {
  const active = useActiveSection();
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = tabsContainerRef.current;
    if (!container) return;
    const link = container.querySelector<HTMLElement>(`a[href="#admin-${active}"]`);
    if (!link) return;
    const containerRect = container.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const targetLeft =
      container.scrollLeft + (linkRect.left - containerRect.left) - (containerRect.width - linkRect.width) / 2;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [active]);

  return (
    <>
      {/* Tablet & mobile: Section Tabs geser */}
      <div
        ref={tabsContainerRef}
        className="sticky top-[129px] z-20 overflow-x-auto border-b border-subtle bg-page px-4 py-2 [scrollbar-width:none] tablet:top-[71px] tablet:z-30 desktop:hidden [&::-webkit-scrollbar]:hidden"
      >
        <SectionNav active={active} variant="tabs" />
      </div>
      <div className="flex flex-1">
        {/* Desktop: sidebar 264 px */}
        <aside className="hidden w-[264px] shrink-0 border-r border-subtle bg-page desktop:block">
          <div className="sticky top-[71px] px-4 py-6">
            <p className="mb-3 px-3 text-caption tracking-wide text-muted uppercase">Content</p>
            <SectionNav active={active} variant="sidebar" />
          </div>
        </aside>
        {/* Layar lebar + panel terbuka: padding kanan = panel 400 + jarak 64 → kolom
            kembali di tengah sisa ruang, tidak tertutup panel. */}
        <main className="min-w-0 flex-1 px-4 py-4 transition-[padding] duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] tablet:px-10 tablet:py-8 desktop:px-16 desktop:py-12 wide:panel-open:pr-[464px]">
          <div className="mx-auto flex max-w-[800px] flex-col gap-4 tablet:gap-8">
            <HomeSection />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection />
            <ExperienceSection />
            <CertificatesSection />
            <ContactSection />
          </div>
        </main>
      </div>
    </>
  );
}

function Shell() {
  const { signOut } = useAdminSession();
  const [view, setView] = useState<AdminView>(readInitialView);
  const [signingOut, setSigningOut] = useState(false);

  function switchView(next: AdminView) {
    if (next === view) return;
    setView(next);
    writeViewToUrl(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <AdminTopBar
        name="Ary Kurnia"
        center={<ViewSwitcher view={view} onChange={switchView} />}
        actions={
          <Button
            size="sm"
            loading={signingOut}
            onClick={() => {
              setSigningOut(true);
              void signOut();
            }}
          >
            {signingOut ? "Logging out…" : "Log out"}
          </Button>
        }
      />

      {/* Mobile View Bar penuh */}
      <div className="sticky top-[71px] z-30 border-b border-subtle bg-page px-4 py-2.5 tablet:hidden">
        <ViewSwitcher view={view} onChange={switchView} fullWidth />
      </div>

      {view === "dashboard" ? (
        <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 tablet:px-10 tablet:py-8 desktop:py-10">
          <AdminDashboard />
        </main>
      ) : (
        <ContentView />
      )}
    </div>
  );
}

/**
 * Admin Dashboard & Content Manager (`04b` + `04`).
 * Data dari endpoint `/admin/*` lewat TanStack Query; 401 setelah refresh gagal → Admin Login.
 */
export function ContentManager() {
  const { expire } = useAdminSession();
  const [queryClient] = useState(() => {
    const onError = (error: unknown) => {
      if (error instanceof ApiError && error.code === "UNAUTHORIZED") expire();
    };
    return new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: {
        queries: {
          staleTime: 30_000,
          refetchOnWindowFocus: false,
          retry: (count, error) =>
            !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
        },
      },
    });
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </QueryClientProvider>
  );
}
