"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { BottomSheet, useIsPhone } from "./BottomSheet";
import { Calendar, fmt, parse } from "./Calendar";

// Figma "Bottom Sheet / Filters": chip groups for status and delivery, a date range and Reset/Apply.
// On the phone it opens as a bottom sheet; on tablet and desktop the same panel drops down from its button.

export type Filters = {
  status: string;
  delivery: string;
  from: string;
  to: string;
  sort?: string;
};

export const statusChips = ["All", "Pending", "In transit", "Delivered"];
export const deliveryChips = ["All", "In draft", "Completed"];
export const emptyFilters: Filters = {
  status: "All",
  delivery: "All",
  from: "03/10/2026",
  to: "04/10/2026",
};

export function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-9 rounded-full border px-4 font-body text-sm whitespace-nowrap transition-[background-color,color,border-color,transform] duration-200 active:scale-95 ${
        on
          ? "border-btn-primary bg-btn-primary text-text-inverse"
          : "border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
      }`}
    >
      {children}
    </button>
  );
}

function Group({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-3 px-5">
      <legend className="mb-3 font-body text-sm leading-[18px] font-semibold text-text-secondary">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o} on={value === o} onClick={() => onChange(o)}>
            {o}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}

function DateField({
  label,
  value,
  onChange,
  open,
  onToggle,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`relative flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border bg-white pr-1.5 pl-4 transition-[border-color,box-shadow] duration-200 ${
        open
          ? "border-text-accent shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]"
          : "border-border-input hover:border-text-secondary focus-within:border-text-accent focus-within:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]"
      }`}
    >
      <input
        value={value}
        aria-label={label}
        inputMode="numeric"
        placeholder="mm/dd/yyyy"
        onChange={(e) => onChange(e.target.value)}
        onClick={() => !open && onToggle()}
        className="min-w-0 flex-1 cursor-pointer bg-transparent font-body text-[15px] text-text-primary tabular-nums outline-none placeholder:text-placeholder"
      />
      <button
        type="button"
        aria-label={`${open ? "Close" : "Open"} calendar for ${label.toLowerCase()}`}
        aria-expanded={open}
        onClick={onToggle}
        className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 hover:bg-[rgb(237_209_170/0.35)] ${open ? "bg-[rgb(237_209_170/0.5)]" : ""}`}
      >
        <Icon name="dash-calendar24" size={22} />
      </button>
    </div>
  );
}

// Figma "Calendar" as an overlay: it floats above the sheet (or panel) next to the date field,
// with the sheet softly dimmed behind it, instead of pushing the content down.
function CalendarOverlay({
  anchor,
  side,
  onClose,
  children,
}: {
  anchor: React.RefObject<HTMLDivElement | null>;
  side: "from" | "to";
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; up: boolean } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const w = 272;
      const h = 340;
      const left = Math.min(Math.max(12, side === "to" ? r.right - w : r.left), window.innerWidth - w - 12);
      const up = window.innerHeight - r.bottom < h + 16 && r.top > h + 16;
      setPos(up ? { left, bottom: window.innerHeight - r.top + 8, up } : { left, top: r.bottom + 8, up });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, side]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      onClose();
    };
    document.addEventListener("keydown", esc, true);
    return () => document.removeEventListener("keydown", esc, true);
  }, [onClose]);
  if (!pos) return null;
  return createPortal(
    <div data-cal-overlay="" className="fixed inset-0 z-[80]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close calendar"
        onClick={onClose}
        className="absolute inset-0 animate-[fade-in_200ms_ease-out] bg-[rgb(47_39_34/0.12)]"
      />
      <div
        className={`absolute ${pos.up ? "origin-bottom" : "origin-top"} animate-[menu-pop_320ms_cubic-bezier(0.34,1.4,0.64,1)]`}
        style={{ left: pos.left, top: pos.top, bottom: pos.bottom }}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

function FiltersBody({
  value,
  onChange,
  sorts,
}: {
  value: Filters;
  onChange: (f: Filters) => void;
  sorts?: readonly string[];
}) {
  const set = (k: keyof Filters) => (v: string) => onChange({ ...value, [k]: v });
  const [cal, setCal] = useState<"from" | "to" | null>(null);
  const row = useRef<HTMLDivElement>(null);
  return (
    <div className="flex flex-col gap-8 py-6">
      {sorts && value.sort && (
        <Group label="Sort by" options={sorts} value={value.sort} onChange={set("sort")} />
      )}
      <Group label="Status" options={statusChips} value={value.status} onChange={set("status")} />
      <Group
        label="Delivery status"
        options={deliveryChips}
        value={value.delivery}
        onChange={set("delivery")}
      />
      <fieldset className="flex min-w-0 flex-col px-5">
        <legend className="mb-3 font-body text-sm leading-[18px] font-semibold text-text-secondary">
          Date range
        </legend>
        <div ref={row} className="flex min-w-0 items-center gap-3">
          <DateField
            label="From date"
            value={value.from}
            onChange={set("from")}
            open={cal === "from"}
            onToggle={() => setCal((c) => (c === "from" ? null : "from"))}
          />
          <span aria-hidden="true" className="text-text-secondary">
            –
          </span>
          <DateField
            label="To date"
            value={value.to}
            onChange={set("to")}
            open={cal === "to"}
            onToggle={() => setCal((c) => (c === "to" ? null : "to"))}
          />
        </div>
        {cal && (
          <CalendarOverlay anchor={row} side={cal} onClose={() => setCal(null)}>
            <Calendar
              key={cal}
              label={cal === "from" ? "Choose the start date" : "Choose the end date"}
              selected={parse(value[cal])}
              from={parse(value.from)}
              to={parse(value.to)}
              onPick={(d) => {
                onChange({ ...value, [cal]: fmt(d) });
                window.setTimeout(() => setCal(cal === "from" ? "to" : null), 220);
              }}

            />
          </CalendarOverlay>
        )}
      </fieldset>
    </div>
  );
}

function Actions({ onReset, onApply }: { onReset: () => void; onApply: () => void }) {
  return (
    <div className="flex gap-4">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-12 w-[42%] max-w-[174px] items-center justify-center rounded-btn border border-[rgb(166_162_158/0.82)] bg-white font-heading text-lg text-text-secondary transition-[background-color,color,border-color,transform] duration-200 hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] hover:text-text-primary active:scale-[0.97]"
      >
        Reset
      </button>
      <button
        type="button"
        onClick={onApply}
        className="btn-liquid inline-flex min-h-12 flex-1 items-center justify-center rounded-btn bg-btn-primary font-heading text-lg text-text-inverse"
      >
        Apply filters
      </button>
    </div>
  );
}

// The trigger is rendered by the caller; the panel keeps a draft until "Apply filters".
export function FilterPanel({
  value,
  onApply,
  sorts,
  align = "right",
  trigger,
}: {
  value: Filters;
  onApply: (f: Filters) => void;
  sorts?: readonly string[];
  align?: "left" | "right";
  trigger: (p: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "dialog" }) => React.ReactNode;
}) {
  const phone = useIsPhone();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  useEffect(() => {
    if (!open || phone) return;
    const off = (e: PointerEvent) =>
      !ref.current?.contains(e.target as Node) &&
      !(e.target as Element).closest?.("[data-cal-overlay]") &&
      setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open, phone]);

  const reset = () => setDraft({ ...emptyFilters, sort: sorts ? sorts[0] : undefined });
  const apply = () => {
    onApply(draft);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative inline-flex" data-open={open || undefined}>
      {trigger({ onClick: () => setOpen((v) => !v), "aria-expanded": open, "aria-haspopup": "dialog" })}
      {phone ? (
        <BottomSheet
          open={open}
          onClose={() => setOpen(false)}
          title="Filters"
          footer={<Actions onReset={reset} onApply={apply} />}
        >
          <FiltersBody value={draft} onChange={setDraft} sorts={sorts} />
        </BottomSheet>
      ) : (
        open && (
          <div
            role="dialog"
            aria-label="Filters"
            className={`absolute top-[calc(100%+10px)] z-30 w-[400px] origin-top-right animate-[menu-pop_320ms_cubic-bezier(0.34,1.4,0.64,1)] rounded-xl border border-border-mild bg-nav shadow-[0_18px_40px_rgb(47_39_34/0.16)] ${align === "right" ? "right-0" : "left-0 origin-top-left"}`}
          >
            <div className="flex items-center justify-between border-b border-[rgb(166_162_158/0.82)] px-5 py-4">
              <p className="font-body text-lg leading-6 text-text-primary">Filters</p>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setOpen(false)}
                className="flex size-9 items-center justify-center rounded-full transition-[background-color,transform] hover:bg-btn-secondary active:scale-90"
              >
                <Icon name="dash-x24" size={22} />
              </button>
            </div>
            <div className="sheet-stagger">
              <FiltersBody value={draft} onChange={setDraft} sorts={sorts} />
            </div>
            <div className="border-t-[0.5px] border-[rgb(166_162_158/0.82)] px-5 py-5">
              <Actions onReset={reset} onApply={apply} />
            </div>
          </div>
        )
      )}
    </div>
  );
}

// How the sheet's chips map onto the mock orders.
export function matchFilters(
  o: { status: string; delivery: string },
  f: Filters,
) {
  const s: Record<string, string[]> = {
    Pending: ["progress", "processing", "upcoming"],
    "In transit": ["transit"],
    Delivered: ["delivered"],
  };
  const d: Record<string, string[]> = {
    "In draft": ["scheduled", "pickup", "progress"],
    Completed: ["delivered"],
  };
  if (f.status !== "All" && !s[f.status]?.includes(o.status)) return false;
  if (f.delivery !== "All" && !d[f.delivery]?.includes(o.delivery)) return false;
  return true;
}
