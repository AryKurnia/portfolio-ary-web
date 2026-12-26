"use client";

import { forwardRef, useId, useState, type ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * `Input`: State Default/Focus (border 2 px `border/default`) · Placeholder ·
 * Show Visibility (tombol mata untuk password, `aria-pressed`).
 */
export const Input = forwardRef<
  HTMLInputElement,
  ComponentProps<"input"> & {
    label: string;
    showLabel?: boolean;
    showVisibility?: boolean;
  }
>(function Input(
  {
    label,
    showLabel = false,
    showVisibility = false,
    type = "text",
    placeholder,
    className,
    id,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={showLabel ? "mb-2 block text-label text-fg" : "sr-only"}
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={isPassword && visible ? "text" : type}
          placeholder={placeholder ?? label}
          className={cn(
            "h-12 w-full rounded-sm border border-input bg-section px-4 text-body text-fg placeholder:text-muted",
            "outline-none focus:border-2 focus:border-strong focus:px-[15px]",
            "disabled:border-subtle disabled:text-muted",
            showVisibility && "pr-12 focus:pr-[47px]",
          )}
          {...rest}
        />
        {showVisibility && isPassword && (
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
            className="absolute top-0.5 right-0.5 flex size-11 items-center justify-center rounded-sm text-icon-muted hover:text-icon"
          >
            {visible ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
          </button>
        )}
      </div>
    </div>
  );
});
