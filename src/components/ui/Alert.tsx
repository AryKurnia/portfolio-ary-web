import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** `Alert`: banner di atas form login (401 / 429 / sesi habis), `role=alert`. */
export function Alert({ message, className }: { message: string; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-sm border border-strong bg-section px-4 py-3 text-body-sm text-fg",
        className,
      )}
    >
      <CloseIcon size={16} className="mt-[3px] shrink-0 text-icon" />
      <p>{message}</p>
    </div>
  );
}
