import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * `Nav Link`: Size Desktop (navbar) / Mobile (menu) · State Default/Hover/Active.
 * `indicator`: latar Active digambar induk (kotak yang meluncur di SiteHeader), jadi link
 * aktif hanya mengganti warna teks.
 */
export function NavLink({
  size = "desktop",
  active = false,
  indicator = false,
  className,
  ...rest
}: { size?: "desktop" | "mobile"; active?: boolean; indicator?: boolean } & ComponentProps<"a">) {
  return (
    <a
      aria-current={active ? "location" : undefined}
      className={cn(
        "flex items-center rounded-sm transition-colors duration-150",
        size === "desktop"
          ? "h-[38px] px-3 text-label"
          : "h-11 px-3 text-body",
        size === "desktop"
          ? active
            ? cn("relative text-fg", !indicator && "bg-surface")
            : "relative text-muted hover:bg-surface hover:text-fg"
          : active
            ? "bg-hover text-fg"
            : "text-fg hover:bg-hover",
        className,
      )}
      {...rest}
    />
  );
}
