"use client";

import { useSyncExternalStore } from "react";
import { ArrowUpIcon } from "@/components/icons";
import { BrandMark } from "@/components/ui/BrandLockup";
import { Button } from "@/components/ui/Button";

const noSubscribe = () => () => {};

/** `Site Footer` (Wide desktop / Stacked tablet & mobile). */
export function SiteFooter({ showBackToTop = true }: { showBackToTop?: boolean }) {
  // Aman untuk Next.js Cache Components: nilai server statis, browser memperbarui ke tahun aktual.
  const year = useSyncExternalStore(
    noSubscribe,
    () => new Date().getFullYear(),
    () => 2026,
  );

  return (
    <footer className="border-t border-subtle bg-page">
      <div className="mx-auto flex max-w-[1366px] flex-col gap-4 px-6 py-8 tablet:px-10 desktop:flex-row desktop:items-center desktop:justify-between desktop:px-30">
        <span className="inline-flex items-center gap-2 text-caption text-muted">
          <BrandMark size={16} className="text-icon" />
          <span>© {year} Ary Kurnia</span>
        </span>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-muted">
          <span>Built with Next.js + hapi</span>
          <span aria-hidden className="hidden tablet:inline">
            ·
          </span>
          <a
            href="https://github.com/AryKurnia/portfolio-ary-web"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            Source on GitHub ↗
          </a>
        </p>

        {showBackToTop && (
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowUpIcon />}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="w-full tablet:w-auto tablet:self-start desktop:self-auto"
          >
            Back to top
          </Button>
        )}
      </div>
    </footer>
  );
}
