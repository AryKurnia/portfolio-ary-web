"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** Top bar admin: "Ary Kurnia / Content Manager" + Theme Toggle (+ Log out). */
export function AdminTopBar({ name, actions }: { name: string; actions?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-page">
      <div className="flex h-[70px] items-center justify-between gap-4 px-6 tablet:px-10 desktop:px-10">
        <p className="flex min-w-0 items-baseline gap-2">
          <Link href="/" className="shrink-0 text-title">
            {name}
          </Link>
          <span className="hidden truncate text-caption text-muted tablet:inline">
            <span aria-hidden>/ </span>Content Manager
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-4">
          <ThemeToggle />
          {actions}
        </div>
      </div>
    </header>
  );
}
