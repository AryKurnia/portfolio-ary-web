"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { SECTIONS, type SectionId } from "@/components/portfolio/sections";
import { Button } from "@/components/ui/Button";
import { NavLink } from "@/components/ui/NavLink";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { AdminTopBar } from "./AdminTopBar";
import { useAdminSession } from "./AdminSession";
import { CertificatesSection } from "./sections/CertificatesSection";
import { ContactSection } from "./sections/ContactSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { AboutSection, HomeSection } from "./sections/HomeAboutSections";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ToastProvider } from "./ui/Toast";

/** Section yang sedang terlihat → state Active di sidebar / tab. */
function useActiveSection() {
  const [active, setActive] = useState<SectionId>("home");
  useEffect(() => {
    const els = SECTIONS.map((id) => document.getElementById(`admin-${id}`)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id.replace("admin-", "") as SectionId);
      },
      { rootMargin: "-25% 0px -70% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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

function Shell() {
  const { signOut } = useAdminSession();
  const active = useActiveSection();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col">
      <AdminTopBar
        name="Ary Kurnia"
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
      {/* Tablet & mobile: Section Tabs geser */}
      <div className="sticky top-[71px] z-30 overflow-x-auto border-b border-subtle bg-page px-4 py-2 [scrollbar-width:none] desktop:hidden [&::-webkit-scrollbar]:hidden">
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
          {/* kolom di tengah area konten: seimbang di layar lebar */}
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
    </div>
  );
}

/**
 * Admin / Content Manager. Data dari endpoint `/admin/*` (termasuk draf) lewat TanStack Query;
 * 401 setelah refresh gagal → kembali ke Admin Login dengan Alert "session expired".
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
