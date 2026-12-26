"use client";

import { usePathname } from "next/navigation";

function truncatePath(path: string) {
  const clean = path || "/";
  return clean.length > 60 ? `${clean.slice(0, 57)}...` : clean;
}

/** `Mockup/Terminal` untuk halaman 404: menampilkan `$ cd {path}` yang tidak ditemukan. */
export function NotFoundTerminal() {
  const pathname = usePathname();
  const displayPath = truncatePath(pathname);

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
        <p className="break-all">
          <span className="text-muted">$</span> cd {displayPath}
        </p>
        <p className="break-all text-muted">cd: no such file or directory: {displayPath}</p>
        <p className="flex items-center gap-1.5">
          <span className="text-muted">$</span>
          <span aria-hidden className="inline-block h-4 w-2 animate-cursor bg-fg" />
        </p>
      </div>
    </div>
  );
}
