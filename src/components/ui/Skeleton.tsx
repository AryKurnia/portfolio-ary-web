import { cn } from "@/lib/cn";

/** `Skeleton`: Shape Line/Block/Circle, fill `color/bg/skeleton`, pulse 1,4 dtk. */
export function Skeleton({
  shape = "line",
  className,
}: {
  shape?: "line" | "block" | "circle";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "block animate-pulse bg-skeleton",
        shape === "line" && "h-3 rounded-full",
        shape === "block" && "rounded-sm",
        shape === "circle" && "rounded-full",
        className,
      )}
    />
  );
}
