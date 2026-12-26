import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** `Error State`: border solid, judul + isi, tombol "Try again" (ikon Refresh). */
export function ErrorState({
  title = "Couldn't load content",
  body = "Check your connection and try again.",
  action,
  className,
}: {
  title?: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-2 rounded-md border border-subtle px-6 py-10 text-center",
        className,
      )}
    >
      <p className="text-title">{title}</p>
      <p className="text-caption text-muted">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
