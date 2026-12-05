"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Flag, flagCode } from "./Flag";
import { DEFAULT_FOCUS, DISABLED_TEXT, FIELD_ICON, FieldLabel } from "./TextField";

// Sizes match TextField: "md" (48px, the default, used in account pages and settings) and "lg"
// (56px, for checkout next to the large text fields). The selected option carries a check mark.
// Figma "Select" (Components page): 64px field, 12px radius, optional left icon, chevron on the right.
// States: Default, Hover, Focus (dark border + 4px ring, list open), Selected (value shown, its row
// highlighted in the list), Error ("Please select one option" with an x-circle above the field) and
// Disabled. List items: Default, Hover and Pressed, 64px tall, in a white overlay with a dark border.
// Behaviour follows the WAI-ARIA select-only combobox: Enter/Space/↓ open, ↑/↓/Home/End move,
// Enter picks, Esc closes, typing a letter jumps to the first option that starts with it.

export function Select({
  label,
  required,
  optional,
  value,
  onChange,
  options,
  icon,
  placeholder = "Select",
  error,
  disabled,
  onBlur,
  size = "md",
  flags,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  icon?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  onBlur?: () => void;
  size?: "md" | "lg";
  /** Country lists: show each country's flag instead of a generic icon. */
  flags?: boolean;
}) {
  const lg = size === "lg";
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pressed, setPressed] = useState(-1);
  const selectedIndex = options.indexOf(value);
  const opt = (i: number) => `${id}-opt-${i}`;

  const openList = (at = selectedIndex >= 0 ? selectedIndex : 0) => {
    if (disabled || !options.length) return;
    setOpen(true);
    setActive(at);
  };
  const pick = (i: number) => {
    onChange(options[i]);
    setOpen(false);
    btn.current?.focus();
  };

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>(`#${CSS.escape(opt(active))}`)
      ?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const err = !disabled && error;
  const box = disabled
    ? "border-[rgb(181_170_159/0.65)] cursor-not-allowed"
    : err
      ? "border-[#df3c3c] focus-within:shadow-[inset_0_0_0_1.2px_#df3c3c,0_0_0_4px_rgb(255_217_217/0.78)]"
      : open
        ? "border-text-accent shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]"
        : `border-border-input hover:border-text-secondary ${DEFAULT_FOCUS}`;

  return (
    <div
      className="relative flex min-w-0 flex-1 flex-col gap-1"
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setOpen(false);
        onBlur?.();
      }}
    >
      <FieldLabel
        htmlFor={id}
        label={label}
        required={required}
        optional={optional}
        disabled={disabled}
      />
      {err && (
        <p
          id={`${id}-err`}
          role="alert"
          className="flex items-center gap-2 font-body text-xs leading-[18px] text-[#df3c3c]"
        >
          <Icon name="sel-error" size={24} />
          {err}
        </p>
      )}
      <div
        className={`flex ${lg ? "h-14" : "h-12"} items-center rounded-xl border-[0.8px] bg-white transition-[border-color,box-shadow] duration-200 ease-out ${box}`}
      >
        <button
          ref={btn}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && active >= 0 ? opt(active) : undefined}
          aria-invalid={!!err}
          aria-describedby={err ? `${id}-err` : undefined}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            const n = options.length;
            if (!n) return;
            if (!open) {
              if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
                e.preventDefault();
                openList(
                  e.key === "ArrowUp" ? Math.max(selectedIndex, 0) : undefined,
                );
              }
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, n - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Home") {
              e.preventDefault();
              setActive(0);
            } else if (e.key === "End") {
              e.preventDefault();
              setActive(n - 1);
            } else if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (active >= 0) pick(active);
            } else if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            } else if (e.key === "Tab") setOpen(false);
            else if (e.key.length === 1) {
              const k = e.key.toLowerCase();
              const from = options.findIndex(
                (o, i) => i > active && o.toLowerCase().startsWith(k),
              );
              const i =
                from >= 0
                  ? from
                  : options.findIndex((o) => o.toLowerCase().startsWith(k));
              if (i >= 0) setActive(i);
            }
          }}
          className={`flex h-full w-full min-w-0 items-center gap-2 px-4 text-left outline-none focus-visible:outline-none ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
        >
          {flags && value && flagCode(value) ? (
            <span className={`flex size-6 shrink-0 items-center justify-center ${disabled ? "opacity-50 grayscale" : ""}`}>
              <Flag key={value} country={value} className="motion-safe:animate-[fade-in_250ms_ease-out]" />
            </span>
          ) : icon && (
            <Icon
              name={icon}
              size={24}
              tint={disabled ? "rgb(166 162 158 / 0.82)" : FIELD_ICON}
            />
          )}
          <span
            className={`min-w-0 flex-1 truncate font-body text-base leading-6 ${lg ? "md:text-lg" : ""} ${
              disabled
                ? DISABLED_TEXT
                : value
                  ? "text-text-primary"
                  : "text-[#6d6561]"
            }`}
          >
            {value || placeholder}
          </span>
          <Icon
            name={disabled ? "sel-chevron-disabled" : "chevron-select"}
            size={24}
            tint={disabled ? undefined : FIELD_ICON}
            className={`transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          className="origin-top motion-safe:animate-[dropdown-in_200ms_cubic-bezier(0.2,0.8,0.2,1)] absolute top-full right-0 left-0 z-20 mt-2 max-h-[300px] overflow-auto rounded-xl border border-[rgb(181_170_159/0.45)] bg-white p-1.5 shadow-[0_16px_40px_rgb(47_39_34/0.12)]"
        >
          {options.map((o, i) => {
            const isSel = i === selectedIndex;
            const bg =
              pressed === i
                ? "bg-[rgb(237_209_170/0.55)]"
                : isSel
                  ? `font-medium ${i === active ? "bg-[rgb(237_209_170/0.4)]" : "bg-[rgb(237_209_170/0.22)]"}`
                  : i === active
                    ? "bg-[rgb(237_209_170/0.22)]"
                    : "";
            return (
              <li
                key={o}
                id={opt(i)}
                role="option"
                aria-selected={isSel}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setPressed(i);
                }}
                onMouseUp={() => setPressed(-1)}
                onMouseLeave={() => setPressed(-1)}
                onMouseMove={() => setActive(i)}
                onClick={() => pick(i)}
                className={`flex ${lg ? "h-12 md:text-lg" : "h-11"} shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3 font-body text-base leading-6 text-text-primary transition-colors ${bg}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {flags && <Flag country={o} />}
                  <span className="truncate">{o}</span>
                </span>
                {isSel && (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="#99743d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8.5 6.5 12 13 4.5" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
