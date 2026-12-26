import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** Top bar halaman non-portofolio (Projects Archive, Admin Login): logo + Theme Toggle. */
export function TopBar({ name }: { name: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-page">
      <div className="mx-auto flex h-[70px] max-w-[1366px] items-center justify-between px-6 tablet:px-10 desktop:px-30">
        <Link href="/" className="text-title">
          {name}
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
