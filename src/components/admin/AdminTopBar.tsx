"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLockup } from "@/components/ui/BrandLockup";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** Top bar admin: BrandLockup + slot tengah opsional (View Switcher) + Theme Toggle (+ Log out). */
export function AdminTopBar({
  name,
  center,
  actions,
}: {
  name: string;
  center?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-page/85 backdrop-blur-md">
      <div className="flex h-[70px] items-center justify-between gap-4 px-6 tablet:px-10">
        <Link href="/" className="shrink-0 rounded-sm transition-opacity hover:opacity-85">
          <BrandLockup name={name} />
        </Link>
        {center && <div className="hidden items-center tablet:flex">{center}</div>}
        <div className="flex shrink-0 items-center gap-3 tablet:gap-4">
          <ThemeToggle />
          {actions}
        </div>
      </div>
    </header>
  );
}
