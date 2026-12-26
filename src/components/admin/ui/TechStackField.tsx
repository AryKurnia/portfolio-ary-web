"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { FieldError } from "./FormField";

const MAX_ITEMS = 20;
const MAX_LENGTH = 40;

/**
 * Input chip bebas `Tech stack (optional)`: pilih dari saran `#skills` maupun
 * ketik teknologi kustom lalu tekan Enter / koma. Wrapper ber-border jelas di Dark & Light Mode.
 */
export function TechStackField({
  value,
  onChange,
  suggestions,
  error,
  disabled,
}: {
  value: string[];
  onChange: (items: string[]) => void;
  suggestions: string[];
  error?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);

  const normalizedSelected = new Set(value.map((v) => v.trim().toLowerCase()));
  const query = draft.trim().toLowerCase();
  const filteredSuggestions = suggestions
    .filter((s) => !normalizedSelected.has(s.trim().toLowerCase()))
    .filter((s) => !query || s.toLowerCase().includes(query))
    .slice(0, 8);

  function addItem(raw: string) {
    const clean = raw.trim().slice(0, MAX_LENGTH);
    if (!clean) return;
    if (value.length >= MAX_ITEMS) return;
    if (normalizedSelected.has(clean.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...value, clean]);
    setDraft("");
  }

  function removeItem(item: string) {
    onChange(value.filter((v) => v !== item));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addItem(draft);
    } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
      e.preventDefault();
      removeItem(value[value.length - 1]);
    }
  }

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-2 text-label">
        Tech stack (optional)
      </label>

      <div
        className={cn(
          "flex flex-wrap items-center gap-2 rounded-sm bg-page transition-colors",
          error
            ? "border-2 border-strong p-[9px]"
            : "border border-input p-2.5 focus-within:border-2 focus-within:border-strong focus-within:p-[9px]",
          disabled && "border-subtle opacity-70",
        )}
      >
        {value.map((item) => (
          <span
            key={item}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-subtle bg-section px-2.5 text-label text-fg"
          >
            <span>{item}</span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove ${item}`}
              onClick={() => removeItem(item)}
              className="flex size-4 items-center justify-center rounded-sm text-icon-muted transition-colors hover:text-icon"
            >
              <CloseIcon size={10} />
            </button>
          </span>
        ))}

        {value.length < MAX_ITEMS && (
          <input
            id={id}
            type="text"
            value={draft}
            maxLength={MAX_LENGTH}
            disabled={disabled}
            placeholder="+ Add or type..."
            onFocus={() => setFocused(true)}
            onBlur={() => {
              if (draft.trim()) addItem(draft);
              setFocused(false);
            }}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            aria-describedby={`${id}-hint`}
            className="h-8 min-w-[130px] flex-1 rounded-sm border border-dashed border-subtle bg-transparent px-2.5 text-label text-fg placeholder:text-muted outline-none focus:border-strong/60"
          />
        )}
      </div>

      {(focused || query.length > 0) && filteredSuggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {filteredSuggestions.map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addItem(s);
              }}
              className="inline-flex h-7 items-center rounded-sm border border-subtle bg-section px-2 text-caption text-muted transition-colors hover:border-strong/40 hover:text-fg"
            >
              + {s}
            </button>
          ))}
        </div>
      )}

      <p id={`${id}-hint`} className="mt-1.5 text-caption text-muted">
        Pick from #skills or type any technology and press Enter. Shown in the project viewer.
      </p>
      {error && <FieldError message={error} />}
    </div>
  );
}
