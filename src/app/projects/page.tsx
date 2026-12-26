import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { ProjectCard, ProjectCardSkeleton } from "@/components/portfolio/ProjectCard";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { TopBar } from "@/components/portfolio/TopBar";
import { BackLink } from "@/components/ui/BackLink";
import { ErrorState } from "@/components/ui/ErrorState";
import { Pagination } from "@/components/ui/Pagination";
import { RetryButton } from "@/components/ui/RetryButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { getPortfolio, getProjects, PROJECTS_PER_PAGE } from "@/lib/api/public";

export const metadata: Metadata = { title: "Projects" };

const SITE_NAME = "Ary Kurnia";

function parsePage(value: string | string[] | undefined) {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

const pageHref = (p: number) => (p === 1 ? "/projects" : `/projects?page=${p}`);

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

/** Daftar project per halaman (`GET /projects?page&limit=12`), bergantung `?page`. */
async function ProjectList({ searchParams }: { searchParams: PageProps<"/projects">["searchParams"] }) {
  const page = parsePage((await searchParams).page);
  let result;
  try {
    result = await getProjects(page);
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

  return (
    <>
      <p className="mt-4 text-caption text-muted">
        {meta.total} {meta.total === 1 ? "project" : "projects"}
      </p>
      {data.length === 0 ? (
        <p className="mt-8 rounded-md border border-dashed border-subtle px-6 py-10 text-center text-body-sm text-muted tablet:mt-10">
          {meta.total === 0 ? "No projects yet." : "No projects on this page."}
        </p>
      ) : (
        <ul className={`mt-8 tablet:mt-10 ${grid}`}>
          {data.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} className="h-full" />
            </li>
          ))}
        </ul>
      )}
      {meta.total > PROJECTS_PER_PAGE && (
        <Pagination page={page} totalPages={totalPages} href={pageHref} className="mt-6 tablet:mt-10" />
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
      <main className="mx-auto w-full max-w-[1366px] flex-1 px-6 pt-6 pb-16 tablet:px-10 tablet:pt-10 tablet:pb-20 desktop:px-30 desktop:pt-12 desktop:pb-24">
        <BackLink />
        <h1 className="mt-6 text-heading tablet:mt-8 tablet:text-display desktop:mt-10">#project</h1>
        <Suspense>
          <Intro />
        </Suspense>
        <Suspense fallback={<ProjectListSkeleton />}>
          <ProjectList searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
