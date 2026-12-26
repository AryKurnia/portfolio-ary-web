"use client";

import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";
import { ChevronDownIcon, CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * `Form Field`: Type Text/Textarea/Select (Upload di UploadField) · State Default/Error/Disabled.
 * Error: border 2 px `border/default` + ikon × + pesan Caption (`details[].message` dari API).
 * Disabled (Text & Select): border `border/subtle`, teks `text/secondary`, tanpa chevron.
 */
type FieldShellProps = {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
};

export function FieldShell({ label, error, hint, className, children }: FieldShellProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className="mb-2 text-label">
        {label}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {hint && !error && (
        <p id={hintId} className="mt-2 text-caption text-muted">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message: string }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-caption text-fg">
      <CloseIcon size={14} className="mt-px shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export const controlClasses = (invalid: boolean) =>
  cn(
    "w-full rounded-sm border bg-section px-4 text-body text-fg placeholder:text-muted outline-none",
    "disabled:border-subtle disabled:text-muted",
    invalid
      ? "border-2 border-strong px-[15px]"
      : "border-input focus:border-2 focus:border-strong focus:px-[15px]",
  );

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & { label: string; error?: string; hint?: ReactNode };

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, className, ...rest },
  ref,
) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy, invalid }) => (
        <input
          ref={ref}
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses(invalid), "h-12 truncate")}
          {...rest}
        />
      )}
    </FieldShell>
  );
});

type TextareaFieldProps = Omit<ComponentProps<"textarea">, "id"> & { label: string; error?: string; hint?: ReactNode };

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { label, error, hint, className, rows = 4, ...rest },
  ref,
) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy, invalid }) => (
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses(invalid), "resize-y py-3 text-body-sm leading-[22px]")}
          {...rest}
        />
      )}
    </FieldShell>
  );
});

type SelectFieldProps = Omit<ComponentProps<"select">, "id"> & { label: string; error?: string; hint?: ReactNode };

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, error, hint, className, children, disabled, ...rest },
  ref,
) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            ref={ref}
            id={id}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(controlClasses(invalid), "h-12 appearance-none truncate pr-10")}
            {...rest}
          >
            {children}
          </select>
          {!disabled && (
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-icon-muted" />
          )}
        </div>
      )}
    </FieldShell>
  );
});
