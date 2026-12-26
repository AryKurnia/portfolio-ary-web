"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { formatMonth, MONTHS } from "@/lib/format";
import { controlClasses, FieldError } from "./FormField";

/**
 * `Month Year Picker` (DESIGN.md §7 "Field tanggal"): trigger `Form Field` Select
 * ("Mar 2025" / "Select") → tahun dulu (grid 4×3, 12 tahun per halaman), lalu grid bulan muncul
 * di bawahnya. Memilih bulan mengisi nilai `YYYY-MM` dan menutup picker (tanpa tombol Done).
 * Desktop/tablet: popover 320 px; mobile: bottom sheet berjudul nama field.
 */

const PAGE = 12;
const COLS = 4;

type YM = { y: number; m: number };
const parse = (v: string | null | undefined): YM | null => {
  const match = v ? /^(\d{4})-(0[1-9]|1[0-2])$/.exec(v) : null;
  return match ? { y: Number(match[1]), m: Number(match[2]) } : null;
};
const toValue = ({ y, m }: YM) => `${y}-${String(m).padStart(2, "0")}`;
const cmp = (a: YM, b: YM) => a.y * 12 + a.m - (b.y * 12 + b.m);
/** Halaman 12 tahun yang memuat `y` (mis. 2026 → 2016–2027). */
const pageStart = (y: number) => y - (((y % PAGE) + PAGE) % PAGE);

const MOBILE_QUERY = "(max-width: 767.98px)";

/** Picker hanya dirender di klien setelah diklik, jadi `matchMedia` bisa dibaca langsung. */
function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setMobile(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

export function MonthYearPicker({
  label,
  value,
  onChange,
  onBlur,
  error,
  disabled = false,
  disabledText = "—",
  min,
  max,
  optional = false,
}: {
  /** Nama field (label, judul sheet, label dialog). */
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  /** Teks trigger saat Disabled, mis. "Present". */
  disabledText?: string;
  /** Bulan paling awal yang boleh dipilih (End/Expires = Start/Issued). */
  min?: string;
  /** Bulan paling akhir; kosong = tanpa batas (Expires). */
  max?: string;
  /** Field opsional → tombol Clear. */
  optional?: boolean;
}) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selected = parse(value);
  const minYM = parse(min);
  const maxYM = parse(max);
  const display = disabled ? disabledText : selected ? formatMonth(value) : "Select";
  const fieldLabel = label.replace(/ \(optional\)$/, "");

  function close(returnFocus = true) {
    setOpen(false);
    onBlur?.();
    if (returnFocus) triggerRef.current?.focus();
  }

  return (
    <div className="relative flex flex-col">
      <span id={`${id}-label`} className="mb-2 text-label">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          controlClasses(!!error),
          "relative flex h-12 items-center pr-10 text-left disabled:cursor-not-allowed",
          open && !error && "border-2 border-strong px-[15px]",
        )}
      >
        <span id={`${id}-value`} className={cn("truncate", !selected && !disabled && "text-muted")}>
          {display}
        </span>
        {!disabled && (
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-icon-muted" />
        )}
      </button>
      {error && <FieldError id={`${id}-error`} message={error} />}
      {open && !disabled && (
        <PickerDialog
          label={fieldLabel}
          selected={selected}
          min={minYM}
          max={maxYM}
          optional={optional && !!selected}
          triggerRef={triggerRef}
          onPick={(ym) => {
            onChange(toValue(ym));
            close();
          }}
          onClear={() => {
            onChange("");
            close();
          }}
          onClose={close}
        />
      )}
    </div>
  );
}

function PickerDialog({
  label,
  selected,
  min,
  max,
  optional,
  triggerRef,
  onPick,
  onClear,
  onClose,
}: {
  label: string;
  selected: YM | null;
  min: YM | null;
  max: YM | null;
  optional: boolean;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  onPick: (ym: YM) => void;
  onClear: () => void;
  onClose: (returnFocus?: boolean) => void;
}) {
  const mobile = useIsMobile();
  const dialogRef = useRef<HTMLDivElement>(null);
  const thisYear = new Date().getFullYear();
  const thisMonth = new Date().getMonth() + 1;
  // Field terisi → langsung Step=Year+Month. End/Expires kosong → dibuka di tahun Start
  // dengan grid bulan "from {bulan Start}" (contoh desain "End after Start").
  const [year, setYear] = useState<number | null>(selected?.y ?? min?.y ?? null);
  const [start, setStart] = useState(() => pageStart(selected?.y ?? min?.y ?? Math.min(thisYear, max?.y ?? thisYear)));
  // Sel yang memegang fokus (roving tabindex) per grid.
  const [yearFocus, setYearFocus] = useState(selected?.y ?? min?.y ?? Math.min(thisYear, max?.y ?? thisYear));
  const [monthFocus, setMonthFocus] = useState(selected?.m ?? (min && !selected ? min.m : 1));
  // Posisi popover relatif ke wrapper field (top dalam px); null = belum diukur.
  const [placement, setPlacement] = useState<{ top: number; right: boolean } | null>(null);
  const focusTarget = useRef<"year" | "month" | null>(selected || min ? "month" : "year");

  const yearDisabled = (y: number) => (min !== null && y < min.y) || (max !== null && y > max.y);
  const monthDisabled = (y: number, m: number) =>
    (min !== null && cmp({ y, m }, min) < 0) || (max !== null && cmp({ y, m }, max) > 0);

  // Bulan yang tetap disorot: terpilih (bila masih valid di tahun ini).
  const shownMonth = year !== null && selected && !monthDisabled(year, selected.m) ? selected.m : null;

  // Posisi popover: di bawah field, pindah ke atas bila tidak muat; rata kanan bila lebar tidak cukup.
  useLayoutEffect(() => {
    if (mobile) return;
    const triggerEl = triggerRef.current;
    const trigger = triggerEl?.getBoundingClientRect();
    const box = dialogRef.current?.getBoundingClientRect();
    if (!triggerEl || !trigger || !box) return;
    const scroller = dialogRef.current?.closest(".overflow-y-auto")?.getBoundingClientRect();
    const right = (scroller?.right ?? window.innerWidth) - 8;
    const bottom = Math.min(window.innerHeight, scroller?.bottom ?? window.innerHeight);
    const top = Math.max(0, scroller?.top ?? 0);
    const below = bottom - trigger.bottom;
    const above = trigger.top - top;
    const up = below < box.height + 8 && above > below;
    setPlacement({
      top: up ? triggerEl.offsetTop - box.height - 8 : triggerEl.offsetTop + triggerEl.offsetHeight + 8,
      right: trigger.left + box.width > right,
    });
    // ukuran dialog berubah saat grid bulan muncul
  }, [mobile, triggerRef, year]);

  // Fokus: saat dibuka → sel tahun; setelah memilih tahun → sel bulan.
  useEffect(() => {
    const target = focusTarget.current;
    // Popover belum diukur (masih `invisible`) → elemen belum bisa difokus; tunggu render berikutnya.
    if (!target || (!mobile && !placement)) return;
    focusTarget.current = null;
    dialogRef.current?.querySelector<HTMLElement>(`[data-grid="${target}"] [tabindex="0"]`)?.focus();
  });

  // Klik di luar → tutup tanpa mengubah nilai.
  useEffect(() => {
    function onPointer(e: PointerEvent) {
      const t = e.target as Node;
      if (dialogRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      onClose(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [onClose, triggerRef]);

  function onDialogKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      // Jangan sampai ikut menutup Panel (listener Esc useModal ada di document).
      e.preventDefault();
      e.nativeEvent.stopImmediatePropagation();
      e.stopPropagation();
      onClose();
    }
  }

  function moveYear(next: number) {
    setYearFocus(next);
    if (next < start || next >= start + PAGE) setStart(pageStart(next));
    focusTarget.current = "year";
  }

  function onYearKey(e: KeyboardEvent<HTMLDivElement>) {
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -COLS,
      ArrowDown: COLS,
      PageUp: -PAGE,
      PageDown: PAGE,
    };
    if (e.key in delta) {
      e.preventDefault();
      moveYear(yearFocus + delta[e.key]);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      moveYear(e.key === "Home" ? start : start + PAGE - 1);
    }
  }

  function onMonthKey(e: KeyboardEvent<HTMLDivElement>) {
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS };
    if (e.key in delta) {
      e.preventDefault();
      const next = monthFocus + delta[e.key];
      if (next >= 1 && next <= 12) {
        setMonthFocus(next);
        focusTarget.current = "month";
      }
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      moveYear(yearFocus + (e.key === "PageUp" ? -PAGE : PAGE));
    }
  }

  function pickYear(y: number) {
    if (yearDisabled(y)) return;
    setYear(y);
    setYearFocus(y);
    const keep = selected && !monthDisabled(y, selected.m) ? selected.m : null;
    const firstEnabled = Array.from({ length: 12 }, (_, i) => i + 1).find((m) => !monthDisabled(y, m)) ?? 1;
    setMonthFocus(keep ?? firstEnabled);
    focusTarget.current = "month";
  }

  const years = Array.from({ length: PAGE }, (_, i) => start + i);
  const prevDisabled = min !== null && start - 1 < min.y;
  const nextDisabled = max !== null && start + PAGE > max.y;
  const fromMonth = year !== null && min && min.y === year && min.m > 1 ? ` · from ${MONTHS[min.m - 1]}` : "";
  const untilMonth = year !== null && max && max.y === year && max.m < 12 ? ` · until ${MONTHS[max.m - 1]}` : "";

  const body = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal={mobile || undefined}
      aria-label={label}
      onKeyDown={onDialogKey}
      className={cn(
        "z-50 flex flex-col bg-section",
        mobile
          ? "fixed inset-x-0 bottom-0 max-h-[85dvh] animate-sheet-in overflow-y-auto rounded-t-lg border-t border-subtle px-6 pt-3 pb-6 shadow-dialog"
          : cn(
              "absolute w-[320px] animate-fade-in rounded-md border border-subtle p-4 shadow-menu",
              placement?.right ? "right-0" : "left-0",
              !placement && "invisible",
            ),
      )}
      style={mobile ? undefined : { top: placement?.top ?? 0 }}
    >
      {mobile && (
        <>
          <span className="mx-auto mb-3 h-1 w-10 rounded-full bg-input" aria-hidden />
          <p className="mb-2 text-center text-body-sm text-muted">{label}</p>
        </>
      )}
      <div className="flex items-center justify-between">
        <NavButton label="Previous 12 years" disabled={prevDisabled} onClick={() => setStart(start - PAGE)}>
          <ArrowLeftIcon />
        </NavButton>
        <p className="text-title" aria-live="polite">
          {start} – {start + PAGE - 1}
        </p>
        <NavButton label="Next 12 years" disabled={nextDisabled} onClick={() => setStart(start + PAGE)}>
          <ArrowRightIcon />
        </NavButton>
      </div>

      <div role="grid" aria-label="Year" data-grid="year" onKeyDown={onYearKey} className="mt-3 flex flex-col gap-1">
        {[0, 1, 2].map((row) => (
          <div role="row" key={row} className="grid grid-cols-4 gap-1">
            {years.slice(row * COLS, row * COLS + COLS).map((y) => (
              <Cell
                key={y}
                label={String(y)}
                selected={year === y}
                current={y === thisYear}
                disabled={yearDisabled(y)}
                focusable={y === (years.includes(yearFocus) ? yearFocus : start)}
                onFocus={() => setYearFocus(y)}
                onSelect={() => pickYear(y)}
              />
            ))}
          </div>
        ))}
      </div>

      {year === null ? (
        <p className="mt-3 text-center text-caption text-muted">Pick a year</p>
      ) : (
        <>
          <hr className="my-3 border-subtle" />
          <p className="mb-2 text-caption text-muted">
            Month · {year}
            {fromMonth}
            {untilMonth}
            {shownMonth === null && " — pick a month"}
          </p>
          <div
            role="grid"
            aria-label={`Month, ${year}`}
            data-grid="month"
            onKeyDown={onMonthKey}
            className="flex flex-col gap-1"
          >
            {[0, 1, 2].map((row) => (
              <div role="row" key={row} className="grid grid-cols-4 gap-1">
                {MONTHS.slice(row * COLS, row * COLS + COLS).map((name, i) => {
                  const m = row * COLS + i + 1;
                  return (
                    <Cell
                      key={name}
                      label={name}
                      ariaLabel={`${name} ${year}`}
                      selected={shownMonth === m}
                      current={year === thisYear && m === thisMonth}
                      disabled={monthDisabled(year, m)}
                      focusable={m === monthFocus}
                      onFocus={() => setMonthFocus(m)}
                      onSelect={() => !monthDisabled(year, m) && onPick({ y: year, m })}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {year !== null ? `Choose a month for ${year}` : ""}
      </p>

      {optional && (
        <Button size="sm" className="mt-4 self-start" onClick={onClear}>
          Clear
        </Button>
      )}
    </div>
  );

  return (
    <>
      {mobile && <div className="fixed inset-0 z-50 animate-fade-in bg-black/50" aria-hidden onClick={() => onClose()} />}
      {body}
    </>
  );
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-sm text-icon hover:bg-hover disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** `Picker/Cell`: Default · Hover · Current (garis tepi) · Selected (isi) · Disabled. */
function Cell({
  label,
  ariaLabel,
  selected,
  current,
  disabled,
  focusable,
  onFocus,
  onSelect,
}: {
  label: string;
  ariaLabel?: string;
  selected: boolean;
  current: boolean;
  disabled: boolean;
  focusable: boolean;
  onFocus: () => void;
  onSelect: () => void;
}) {
  return (
    <div
      role="gridcell"
      tabIndex={focusable ? 0 : -1}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      aria-current={current ? "date" : undefined}
      onFocus={onFocus}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "flex h-11 cursor-pointer items-center justify-center rounded-sm text-body-sm outline-none select-none",
        "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-strong",
        selected
          ? "bg-button font-bold text-on-button"
          : disabled
            ? "cursor-not-allowed text-muted/50"
            : cn("text-fg hover:bg-hover", current && "border border-strong"),
      )}
    >
      {label}
    </div>
  );
}
