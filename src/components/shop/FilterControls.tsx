"use client";

import { Icon } from "@/components/ui/Icon";

export type ColorOption = { id: string; label: string; value: string; border?: string };
export type ListOption = { id: string; label: string };

// Filter trigger in the Oaklen system: a white pill with a soft border. Hover darkens the border,
// open or keyboard focus adds the gold ring (same as Sort by and the Select fields), and the chevron
// turns over. A dark count badge pops in when the filter has selections.
export function FilterTrigger({
  label,
  open,
  count = 0,
  icon,
  onClick,
  controls,
}: {
  label: string;
  open?: boolean;
  count?: number;
  icon?: string;
  onClick: () => void;
  controls?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={controls ? !!open : undefined}
      aria-controls={controls}
      data-open={open || undefined}
      className="filter-pill flex h-12 shrink-0 items-center justify-center gap-2 pr-3.5 pl-5 font-body text-base leading-6 whitespace-nowrap text-text-primary active:scale-[0.97]"
    >
      {icon && <Icon name={icon} size={22} />}
      <span className={open || count > 0 ? "font-medium" : ""}>{label}</span>
      {count > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-btn-primary px-1.5 font-body text-xs leading-4 font-semibold text-white tabular-nums motion-safe:animate-[check-pop_380ms_cubic-bezier(0.34,1.56,0.64,1)]">
          <span className="sr-only">, </span>
          {count}
          <span className="sr-only"> selected</span>
        </span>
      )}
      {!icon && (
        <Icon
          name="chevron-down-24-dark"
          size={22}
          className={`transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${open ? "rotate-180" : ""}`}
        />
      )}
      {icon && <span className="w-1.5" />}
    </button>
  );
}

// Checkbox: 20px soft square, 1.5px warm grey border; on, it fills dark and the tick pops in.
export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors duration-200 ${
        checked ? "border-btn-primary bg-btn-primary" : "border-[#6d6561] bg-white group-hover/row:border-text-primary"
      }`}
    >
      {checked && <Icon name="check-white" size={14} className="motion-safe:animate-[check-pop_320ms_cubic-bezier(0.34,1.56,0.64,1)]" />}
    </span>
  );
}

// Radio: 20px ring; selected grows a dark dot with a little spring.
export function Radio({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] bg-white transition-colors duration-200 ${
        checked ? "border-btn-primary" : "border-[#6d6561] group-hover/row:border-text-primary"
      }`}
    >
      <span
        className={`size-2.5 rounded-full bg-btn-primary transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${checked ? "scale-100" : "scale-0"}`}
      />
    </span>
  );
}

// Option row, like the Sort by dropdown rows: warm wash on hover, a deeper wash when chosen,
// a pressed state, and the gold ring for keyboard focus.
function Row({
  label,
  checked,
  onChange,
  type,
  name,
  strong,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  type: "checkbox" | "radio";
  name?: string;
  strong?: boolean;
}) {
  return (
    <label
      className={`opt-row group/row flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 transition-colors duration-200 active:bg-[rgb(237_209_170/0.55)] ${
        checked ? "bg-[rgb(237_209_170/0.4)]" : "hover:bg-[rgb(237_209_170/0.22)]"
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        className={`flex-1 font-body text-base leading-6 whitespace-nowrap ${checked ? "font-medium text-text-primary" : strong ? "text-text-primary" : "text-text-secondary"}`}
      >
        {label}
      </span>
      {type === "checkbox" ? <Checkbox checked={checked} /> : <Radio checked={checked} />}
    </label>
  );
}

export function CheckList({
  options,
  selected,
  onToggle,
  title,
  strong,
}: {
  options: ListOption[];
  selected: string[];
  onToggle: (id: string) => void;
  title?: string;
  strong?: boolean;
}) {
  return (
    <fieldset className="flex w-full flex-col">
      {title ? (
        <legend className="px-3 pt-2 pb-1 font-body text-xs leading-5 font-semibold tracking-[0.08em] text-text-secondary uppercase">{title}</legend>
      ) : null}
      {options.map((o) => (
        <Row
          key={o.id}
          type="checkbox"
          label={o.label}
          strong={strong}
          checked={selected.includes(o.id)}
          onChange={() => onToggle(o.id)}
        />
      ))}
    </fieldset>
  );
}

export function RadioList({
  options,
  value,
  onChange,
  name,
  label,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  name: string;
  label: string;
}) {
  return (
    <fieldset className="flex w-full flex-col">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <Row key={o} type="radio" name={name} label={o} checked={o === value} onChange={() => onChange(o)} />
      ))}
    </fieldset>
  );
}

// Figma "Dropdown menu list_color": 48px circles in rows of four (was 80px), label and count below.
// Selected: dark 2px ring, white gap and a check. White gets a gold outline.
export function ColorSelector({
  colors,
  counts,
  selected,
  onToggle,
}: {
  colors: ColorOption[];
  counts: Record<string, number>;
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset className="grid w-full grid-cols-4 justify-items-center gap-y-1">
      <legend className="sr-only">Color</legend>
      {colors.map((c) => {
        const on = selected.includes(c.id);
        return (
          <label key={c.id} className="group/color flex cursor-pointer flex-col items-center gap-1.5 px-1 py-2">
            <input type="checkbox" checked={on} onChange={() => onToggle(c.id)} className="peer sr-only" />
            <span
              className={`flex size-12 items-center justify-center rounded-full border-2 transition-[border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/color:scale-105 group-active/color:scale-95 peer-focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.75)] ${
                on ? "border-btn-primary" : "border-transparent group-hover/color:border-[rgb(181_170_159/0.6)]"
              }`}
            >
              <span
                className={`flex items-center justify-center rounded-full transition-all ${on ? "size-9" : "size-full"}`}
                style={{ background: c.value, border: c.border ? `1px solid ${c.border}` : undefined }}
              >
                {on && <Icon name="check" size={18} className="motion-safe:animate-[check-pop_320ms_cubic-bezier(0.34,1.56,0.64,1)]" />}
              </span>
            </span>
            <span className={`flex flex-col items-center gap-0.5 font-body text-sm leading-[18px] ${on ? "font-medium text-text-primary" : "text-text-secondary"}`}>
              <span>{c.label}</span>
              <span className="text-xs text-text-secondary tabular-nums">{counts[c.id] ?? 0}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

// Figma "Dropdown menu list_price": a track with a dark fill and a 14px thumb, $0 and $1000+ below.
export function PriceRange({
  min,
  max,
  step,
  value,
  onChange,
}: {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="font-body text-base leading-6 text-text-primary">
        {value >= max ? "Any price" : `Up to $${value}`}
      </p>
      <div className="relative h-[15px]">
        <div className="absolute inset-x-0 top-[5.6px] h-[3.4px] rounded-full bg-[rgb(230_224_213/0.87)]" />
        <div className="absolute top-[5.6px] left-0 h-[3.4px] rounded-full bg-btn-primary" style={{ width: `${pct}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(+e.target.value)}
          aria-label="Maximum price"
          aria-valuetext={value >= max ? "Any price" : `$${value}`}
          className="range-thumb absolute inset-0 w-full cursor-pointer appearance-none bg-transparent"
        />
      </div>
      <div className="flex justify-between font-body text-base leading-6 text-text-secondary">
        <span>${min}</span>
        <span>${max}+</span>
      </div>
    </div>
  );
}
