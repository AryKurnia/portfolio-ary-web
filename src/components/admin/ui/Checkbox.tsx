import { forwardRef, type ComponentProps } from "react";
import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** `Checkbox`: Checked · State Default/Disabled · Label. */
export const Checkbox = forwardRef<HTMLInputElement, Omit<ComponentProps<"input">, "type"> & { label: string }>(
  function Checkbox({ label, className, disabled, ...rest }, ref) {
    return (
      <label
        className={cn(
          "group inline-flex min-h-11 cursor-pointer items-center gap-3 text-label",
          disabled && "cursor-not-allowed text-muted",
          className,
        )}
      >
        <span className="relative flex size-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            type="checkbox"
            disabled={disabled}
            className={cn(
              "peer size-5 cursor-pointer appearance-none rounded-[4px] border border-input bg-page",
              "checked:border-button checked:bg-button disabled:cursor-not-allowed disabled:border-subtle",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-strong",
            )}
            {...rest}
          />
          <CheckIcon size={14} className="pointer-events-none absolute hidden text-on-button peer-checked:block" />
        </span>
        {label}
      </label>
    );
  },
);
