import type { Metadata } from "next";
import { Suspense } from "react";
import { NotFoundTerminal } from "@/components/portfolio/NotFoundTerminal";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { TopBar } from "@/components/portfolio/TopBar";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: { absolute: "Page not found — Ary Kurnia" },
  robots: { index: false, follow: false },
};

function TerminalFallback() {
  return (
    <div className="w-full overflow-hidden rounded-md border border-subtle bg-section text-left">
      <div className="relative flex items-center justify-center border-b border-subtle px-4 py-2.5">
        <div className="absolute left-4 flex items-center gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-icon-muted/40" />
          <span className="size-2.5 rounded-full bg-icon-muted/40" />
          <span className="size-2.5 rounded-full bg-icon-muted/40" />
        </div>
        <span className="text-caption text-muted">bash — 404</span>
      </div>
      <div className="space-y-2 p-5 text-body-sm">
        <p>
          <span className="text-muted">$</span> cd /404
        </p>
        <p className="text-muted">cd: no such file or directory: /404</p>
      </div>
    </div>
  );
}

/** Halaman 404 bergaya terminal (DESIGN.md §9b-2). */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <TopBar name="Ary Kurnia" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center px-6 py-16 text-center tablet:px-10 tablet:py-24">
        <span className="inline-flex h-6 items-center rounded-sm border border-subtle bg-section px-2.5 text-caption text-muted">
          ERROR 404
        </span>
        <div className="mt-6 w-full">
          <Suspense fallback={<TerminalFallback />}>
            <NotFoundTerminal />
          </Suspense>
        </div>
        <h1 className="mt-8 text-heading tablet:text-display">This page doesn&apos;t exist.</h1>
        <p className="mt-3 max-w-[460px] text-body-sm text-muted tablet:text-body">
          The page you&apos;re looking for may have been moved, deleted, or the URL might be misspelled.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 tablet:w-auto tablet:flex-row tablet:items-center">
          <ButtonLink href="/" variant="filled" size="sm" className="w-full tablet:w-auto">
            Back to portfolio
          </ButtonLink>
          <ButtonLink href="/projects" variant="outline" size="sm" className="w-full tablet:w-auto">
            See all projects
          </ButtonLink>
        </div>
      </main>
      <SiteFooter showBackToTop={false} />
    </div>
  );
}
