import { cn } from "@/lib/cn";

/** `Status/Loading`: teks status ala terminal "Loading_", kursor berkedip 530 ms. */
export function StatusLoading({ label, className }: { label: string; className?: string }) {
  return (
    <p role="status" aria-live="polite" className={cn("text-caption text-muted", className)}>
      {label}
      <span aria-hidden className="animate-cursor">
        _
      </span>
    </p>
  );
}
