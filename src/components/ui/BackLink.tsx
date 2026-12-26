import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

/** `Back Link`: "Back to portfolio". */
export function BackLink({ href = "/", children = "Back to portfolio" }: { href?: string; children?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 text-label text-muted transition-colors hover:text-fg"
    >
      <ArrowLeftIcon />
      {children}
    </Link>
  );
}
