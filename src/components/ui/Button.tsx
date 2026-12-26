import Link from "next/link";
import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * `Button` (00 · Components): Type Outline/Filled · Size Large 48 / Small 40 ·
 * Loading (hanya Filled) = spinner + label "…ing", nonaktif (`aria-disabled`).
 */
export type ButtonProps = {
  variant?: "outline" | "filled";
  size?: "lg" | "sm";
  icon?: ReactNode;
  /** Ikon ditaruh sebelum label (mis. Refresh di "Try again" tetap setelah). */
  iconPosition?: "start" | "end";
  loading?: boolean;
  className?: string;
  children: ReactNode;
};

export function buttonClasses({
  variant = "outline",
  size = "lg",
  className,
}: Pick<ButtonProps, "variant" | "size" | "className">) {
  return cn(
    "group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-sm text-btn whitespace-nowrap",
    "cursor-pointer transition-[background-color,border-color,color,opacity,transform,scale] duration-150 ease-out select-none active:scale-[0.97]",
    "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-strong",
    "aria-disabled:pointer-events-none disabled:pointer-events-none",
    size === "lg" ? "h-12 px-6" : "h-10 px-4",
    variant === "outline"
      ? "border border-strong/40 text-fg hover:bg-surface hover:border-strong/70"
      : "bg-button text-on-button hover:opacity-90 aria-disabled:opacity-80",
    className,
  );
}

/** Panah di akhir tombol bergeser 3 px ke arahnya saat hover (→ kanan, ↓ bawah, ↑ atas). */
function nudgeClass(icon: ReactNode) {
  if (!isValidElement(icon)) return "";
  if (icon.type === ArrowRightIcon) return "group-hover/btn:translate-x-[3px]";
  if (icon.type === ArrowDownIcon) return "group-hover/btn:translate-y-[3px]";
  if (icon.type === ArrowUpIcon) return "group-hover/btn:-translate-y-[3px]";
  return "";
}

function Content({ icon, iconPosition = "end", loading, children }: ButtonProps) {
  return (
    <>
      {loading ? <Spinner /> : iconPosition === "start" && icon}
      <span>{children}</span>
      {!loading && iconPosition === "end" && icon && (
        <span className={cn("flex transition-transform duration-200 ease-out", nudgeClass(icon))}>{icon}</span>
      )}
    </>
  );
}

export function Spinner() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="animate-spin">
      <path
        d="M14 8a6 6 0 1 1-6-6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Button({
  variant,
  size,
  icon,
  iconPosition,
  loading,
  className,
  children,
  type = "button",
  disabled,
  ...rest
}: ButtonProps & Omit<ComponentProps<"button">, keyof ButtonProps>) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      {...rest}
    >
      <Content icon={icon} iconPosition={iconPosition} loading={loading}>
        {children}
      </Content>
    </button>
  );
}

/** Button sebagai tautan. `href` diawali "/" → next/link; lainnya <a> biasa. */
export function ButtonLink({
  variant,
  size,
  icon,
  iconPosition,
  className,
  children,
  href,
  ...rest
}: ButtonProps & { href: string } & Omit<ComponentProps<"a">, keyof ButtonProps | "href">) {
  const classes = buttonClasses({ variant, size, className });
  const content = (
    <Content icon={icon} iconPosition={iconPosition}>
      {children}
    </Content>
  );
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} {...rest}>
      {content}
    </a>
  );
}
