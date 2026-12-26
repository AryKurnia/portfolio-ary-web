import Link from "next/link";
import { BrandLockup } from "@/components/ui/BrandLockup";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** Top bar halaman non-portofolio (Projects Archive, Admin Login, 404): logo + Theme Toggle. */
export function TopBar({ name }: { name: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex h-[70px] max-w-[1366px] items-center justify-between px-6 tablet:px-10 desktop:px-30">
        <Link href="/" className="rounded-sm hover:opacity-85 transition-opacity">
          <BrandLockup name={name} />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
