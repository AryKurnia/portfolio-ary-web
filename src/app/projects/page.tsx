import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { PageViewTracker } from "@/components/portfolio/PageViewTracker";
import { ProjectCardSkeleton } from "@/components/portfolio/ProjectCard";
import { ArchiveProjectsGrid } from "@/components/portfolio/ProjectsShowcase";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { TopBar } from "@/components/portfolio/TopBar";
import { BackLink } from "@/components/ui/BackLink";
import { ErrorState } from "@/components/ui/ErrorState";
import { Pagination } from "@/components/ui/Pagination";
import { RetryButton } from "@/components/ui/RetryButton";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getPortfolio,
  getProjects,
  PROJECTS_PER_PAGE,
  type ProjectFilterType,
} from "@/lib/api/public";
import type { PublicSkill } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { safeJsonLd, SITE_NAME, SITE_URL } from "@/lib/site";

const PROJECTS_DESCRIPTION =
  "Arsip proyek web, REST API, dan open-source yang pernah dikerjakan oleh Ary Kurnia.";

export const metadata: Metadata = {
  title: "Projects",
  description: PROJECTS_DESCRIPTION,
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: `${SITE_URL}/projects`,
    siteName: SITE_NAME,
    title: `Projects · ${SITE_NAME}`,
    description: PROJECTS_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `Projects · ${SITE_NAME}`,
    description: PROJECTS_DESCRIPTION,
  },
};

function parsePage(value: string | string[] | undefined) {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function parseType(value: string | string[] | undefined): ProjectFilterType {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "open-source" ? "open-source" : "all";
}

function pageHref(p: number, type: ProjectFilterType) {
  const params = new URLSearchParams();
  if (type === "open-source") params.set("type", "open-source");
  if (p > 1) params.set("page", String(p));
  const qs = params.toString();
  return qs ? `/projects?${qs}` : "/projects";
}

const grid = "grid grid-cols-1 gap-4 tablet:grid-cols-2 tablet:gap-6 desktop:grid-cols-3";

/** Intro diambil dari cache portofolio (tidak bergantung URL → ikut App Shell). */
async function Intro() {
  await io();
  let intro: string | null = null;
  try {
    intro = (await getPortfolio()).profile.project_intro;
  } catch {
    // intro opsional; kegagalan API ditampilkan oleh daftar project
  }
  if (!intro) return null;
  return (
    <p className="mt-4 max-w-[740px] text-body-sm whitespace-pre-line text-muted tablet:text-body">
      {intro}
    </p>
  );
}

/** Daftar project per halaman (`GET /projects?page&limit=12&type=`), bergantung `?page` & `?type`. */
async function ProjectList({
  searchParams,
}: {
  searchParams: PageProps<"/projects">["searchParams"];
}) {
  const resolved = await searchParams;
  const page = parsePage(resolved.page);
  const type = parseType(resolved.type);

  let result;
  let allTotal = 0;
  let openSourceTotal = 0;
  let skills: PublicSkill[] = [];

  try {
    const [current, allCount, openSourceCount, portfolio] = await Promise.all([
      getProjects(page, type),
      type === "all" && page === 1 ? Promise.resolve(null) : getProjects(1, "all"),
      type === "open-source" && page === 1 ? Promise.resolve(null) : getProjects(1, "open-source"),
      getPortfolio().catch(() => null),
    ]);
    result = current;
    allTotal = allCount ? allCount.meta.total : current.meta.total;
    openSourceTotal = openSourceCount ? openSourceCount.meta.total : current.meta.total;
    skills = portfolio?.skills ?? [];
  } catch {
    return (
      <ErrorState
        title="Couldn't load projects"
        className="mt-8 tablet:mt-10"
        action={<RetryButton />}
      />
    );
  }

  const { data, meta } = result;
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit));
  const projectsJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: `${SITE_URL}${pageHref(page, type)}`,
    name: `Projects · ${SITE_NAME}`,
    description: PROJECTS_DESCRIPTION,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: meta.total,
      itemListElement: data.map((p, idx) => ({
        "@type": "ListItem",
        position: (page - 1) * meta.limit + idx + 1,
        item: {
          "@type": p.repo_url ? "SoftwareSourceCode" : "CreativeWork",
          name: p.title,
          description: p.description,
          url: p.link_url || p.repo_url || `${SITE_URL}/projects?project=${p.id}`,
          ...(p.repo_url ? { codeRepository: p.repo_url } : {}),
          author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
        },
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(projectsJsonLd) }}
      />
      <p className="mt-4 text-caption text-muted">
        {meta.total} {meta.total === 1 ? "project" : "projects"}
      </p>

      <nav aria-label="Filter projects" className="mt-4 flex flex-wrap items-center gap-2">
        <Link
          href="/projects"
          aria-current={type === "all" ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center rounded-sm px-3 text-label transition-colors",
            type === "all"
              ? "bg-surface font-bold text-fg light:bg-skeleton/70"
              : "text-muted hover:bg-surface hover:text-fg light:hover:bg-skeleton/50",
          )}
        >
          All · {allTotal}
        </Link>
        <Link
          href="/projects?type=open-source"
          aria-current={type === "open-source" ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center rounded-sm px-3 text-label transition-colors",
            type === "open-source"
              ? "bg-surface font-bold text-fg light:bg-skeleton/70"
              : "text-muted hover:bg-surface hover:text-fg light:hover:bg-skeleton/50",
          )}
        >
          Open source · {openSourceTotal}
        </Link>
      </nav>

      <h2 className="sr-only">Project list</h2>

      {data.length === 0 ? (
        <p className="mt-8 rounded-md border border-dashed border-subtle px-6 py-10 text-center text-body-sm text-muted tablet:mt-10">
          {meta.total === 0
            ? type === "open-source"
              ? "No open source projects yet."
              : "No projects yet."
            : "No projects on this page."}
        </p>
      ) : (
        <ArchiveProjectsGrid projects={data} skills={skills} />
      )}

      {meta.total > PROJECTS_PER_PAGE && (
        <Pagination
          page={page}
          totalPages={totalPages}
          href={(p) => pageHref(p, type)}
          className="mt-6 tablet:mt-10"
        />
      )}
    </>
  );
}

function ProjectListSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading projects…</span>
      <Skeleton className="mt-6 h-2.5 w-20" />
      <div className={`mt-8 tablet:mt-10 ${grid}`}>
        {Array.from({ length: 3 }, (_, i) => (
          <ProjectCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Projects Archive (`02 · Projects Archive`). */
export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar name={SITE_NAME} />
      <main id="main-content" className="mx-auto w-full max-w-[1366px] flex-1 px-6 pt-6 pb-16 tablet:px-10 tablet:pt-10 tablet:pb-20 desktop:px-30 desktop:pt-12 desktop:pb-24">
        <BackLink />
        <h1 className="mt-6 text-heading tablet:mt-8 tablet:text-display desktop:mt-10">#project</h1>
        <Suspense>
          <Intro />
        </Suspense>
        <Suspense fallback={<ProjectListSkeleton />}>
          <ProjectList searchParams={searchParams} />
        </Suspense>
      </main>
      <Suspense>
        <PageViewTracker />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
