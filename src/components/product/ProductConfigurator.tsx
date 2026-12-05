"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { selection } from "@/lib/store";
import { Icon } from "@/components/ui/Icon";
import { Collapse } from "@/components/ui/Collapse";

type Material = { id: string; label: string; image: string };
type Color = { id: string; label: string; value: string; disabled?: boolean };
type Option = { id: string; label: string; values: string[]; help?: string };

export type ConfiguratorData = {
  title: string;
  upholsteryTypes: string[];
  upholsteryHelp: string;
  materials: Material[];
  colors: Color[];
  options: Option[];
};

// Figma "Selectable chip": default (white, carousel border), hover (strong border), selected (strong dark fill).
export function SelectableChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 font-body text-sm leading-[18px] transition-[background-color,border-color,color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-95 ${
        selected
          ? "border-btn-primary bg-btn-primary text-text-inverse motion-safe:animate-[check-pop_350ms_cubic-bezier(0.34,1.56,0.64,1)]"
          : "border-[rgb(181_170_159/0.6)] bg-[#fffefc] text-text-primary hover:-translate-y-0.5 hover:border-text-primary hover:shadow-[0_6px_14px_-8px_rgb(47_39_34/0.35)]"
      }`}
    >
      {label}
    </button>
  );
}

// Figma "Material swatch": 56px tile; selected grows to 64px with a strong border and a soft outer ring.
function MaterialSwatch({ m, selected, onClick }: { m: Material; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={m.label}
      onClick={onClick}
      className="group flex w-[72px] shrink-0 flex-col items-center gap-2 outline-none"
    >
      {/* Same size for every tile. Selected: dark ring with a white gap; hover: lifts with a soft shadow. */}
      <span
        className={`relative block size-[68px] overflow-hidden rounded-xl transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          selected
            ? "shadow-[0_0_0_2px_#fffefc,0_0_0_3.5px_#2f2722]"
            : "shadow-[inset_0_0_0_1px_rgb(47_39_34/0.08)] group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_16px_-8px_rgb(47_39_34/0.35)] group-focus-visible:shadow-[0_0_0_2px_#fffefc,0_0_0_3.5px_#99743d]"
        }`}
      >
        <Image src={m.image} alt="" fill sizes="68px" className="object-cover" />
      </span>
      <span className={`w-full truncate text-center font-body text-xs leading-4 ${selected ? "font-bold text-text-primary" : "text-text-secondary"}`}>
        {m.label}
      </span>
    </button>
  );
}

// Figma "color" swatch: selected (check + strong ring), unselected, disabled.
function ColorSwatch({ c, selected, onClick }: { c: Color; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={c.label}
      disabled={c.disabled}
      onClick={onClick}
      className="group flex w-14 flex-col items-center gap-2 outline-none disabled:cursor-not-allowed"
    >
      {/* Flat dot with a hairline edge so pale colours stay visible; selected gets a ring with a white gap. */}
      <span
        className={`relative flex size-11 items-center justify-center rounded-full transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.7,0.5,1)] ${
          selected
            ? "shadow-[inset_0_0_0_1px_rgb(47_39_34/0.12),0_0_0_3px_#fffefc,0_0_0_4.5px_#2f2722]"
            : "shadow-[inset_0_0_0_1px_rgb(47_39_34/0.12)] group-enabled:group-hover:scale-110 group-focus-visible:shadow-[inset_0_0_0_1px_rgb(47_39_34/0.12),0_0_0_3px_#fffefc,0_0_0_4.5px_#99743d]"
        }`}
        style={{ background: c.disabled ? "rgb(121 114 103 / 0.13)" : c.value }}
      >
        {c.disabled && <span aria-hidden className="absolute h-px w-[70%] -rotate-45 bg-[rgb(166_162_158/0.82)]" />}
        {selected && <Icon name="check" size={22} className="motion-safe:animate-[pop-in_300ms_cubic-bezier(0.34,1.7,0.5,1)]" />}
      </span>
      <span className={`font-body text-xs leading-4 ${selected ? "font-bold text-text-primary" : "text-text-secondary"}`}>{c.label}</span>
    </button>
  );
}

function ConfigItem({
  step,
  label,
  value,
  help,
  open,
  onToggle,
  children,
}: {
  step: number;
  label: string;
  value: string;
  help?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const panelId = `config-${step}`;
  return (
    <div className="border-t-[0.667px] border-[rgb(181_170_159/0.42)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className={`group/ci flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors duration-300 focus-visible:shadow-[inset_0_0_0_1.5px_#99743d] focus-visible:outline-none ${
          open ? "bg-[rgb(237_209_170/0.22)]" : "hover:bg-[rgb(237_209_170/0.14)]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={`flex size-7 shrink-0 items-center justify-center rounded-full font-body text-sm font-semibold tabular-nums transition-[background-color,color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/ci:scale-110 ${
              open ? "bg-btn-primary text-text-inverse" : "bg-white text-text-primary shadow-[inset_0_0_0_1px_rgb(181_170_159/0.7)]"
            }`}
          >
            {step}
          </span>
          <span className="font-heading text-base leading-5 text-text-primary">{label}</span>
          {help && (
            <span title={help} className="shrink-0">
              <Icon name="help" size={16} alt={help} />
            </span>
          )}
        </span>
        <span className="flex min-w-0 items-center gap-2">
          <span key={value} className="truncate font-body text-base leading-5 text-text-secondary motion-safe:animate-[fade-in_300ms_ease-out]">
            {value}
          </span>
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/ci:bg-[rgb(237_209_170/0.4)] ${open ? "rotate-180" : ""}`}
          >
            <Icon name="chevron-down-16" size={16} />
          </span>
        </span>
      </button>
      <Collapse open={open} id={panelId}>
        <div className={`px-4 pt-4 pb-6 ${open ? "motion-safe:animate-[rise-in_420ms_cubic-bezier(0.22,1,0.36,1)_both]" : ""}`}>{children}</div>
      </Collapse>
    </div>
  );
}

// Figma "Product Configurator"
export function ProductConfigurator({ data }: { data: ConfiguratorData }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ material: true, color: true });
  const [type, setType] = useState(data.upholsteryTypes[0]);
  const [material, setMaterial] = useState(data.materials[0]);
  const [color, setColor] = useState(data.colors[0]);
  const [choices, setChoices] = useState<Record<string, string>>(
    Object.fromEntries(data.options.map((o) => [o.id, o.values[0]])),
  );
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  // Share the current choices with "Add to bag".
  useEffect(() => {
    selection.set({ type, material: material.label, color: color.label, options: choices });
  }, [type, material, color, choices]);
  const total = 2 + data.options.length;

  return (
    <section
      aria-label={data.title}
      className="overflow-hidden rounded-2xl border-[0.667px] border-[rgb(181_170_159/0.42)] bg-white"
    >
      <div className="bg-[#f4f1ec] px-4 py-4 font-body text-xs leading-4 font-semibold tracking-[0.12em] text-text-secondary uppercase">
        {data.title}
      </div>
      <div className="flex items-center justify-between px-4 py-4">
        <span className="font-body text-sm leading-[18px] font-bold tracking-[0.56px] text-text-secondary uppercase">
          Configure
        </span>
        <span className="rounded-pill bg-[#f4f1ec] px-2.5 py-0.5 font-body text-xs leading-5 text-text-secondary">{total} options</span>
      </div>

      <ConfigItem
        step={1}
        label="Upholstery Material"
        value={material.label}
        help={data.upholsteryHelp}
        open={!!open.material}
        onToggle={() => toggle("material")}
      >
        <div className="flex flex-col gap-4">
          <div role="radiogroup" aria-label="Upholstery type" className="flex flex-wrap gap-2">
            {data.upholsteryTypes.map((t) => (
              <SelectableChip key={t} label={t} selected={t === type} onClick={() => setType(t)} />
            ))}
          </div>
          <div role="radiogroup" aria-label="Material" className="no-scrollbar -mx-1 flex items-start gap-2.5 overflow-x-auto px-1.5 py-1.5 md:flex-wrap md:gap-y-3 md:overflow-visible">
            {data.materials.map((m) => (
              <MaterialSwatch key={m.id} m={m} selected={m.id === material.id} onClick={() => setMaterial(m)} />
            ))}
          </div>
          <div key={material.id + type} className="flex items-center gap-2.5 rounded-xl border border-[rgb(181_170_159/0.4)] bg-[#f4f1ec] px-3 py-2.5 motion-safe:animate-[fade-in_300ms_ease-out]">
            <span className="relative size-6 overflow-hidden rounded-md motion-safe:animate-[pop-in_400ms_cubic-bezier(0.34,1.56,0.64,1)]">
              <Image src={material.image} alt="" fill sizes="20px" className="object-cover" />
            </span>
            <span className="font-body text-sm leading-[18px] font-bold text-text-primary">{material.label}</span>
            <span className="font-body text-sm leading-4 text-text-secondary">· {type}</span>
          </div>
        </div>
      </ConfigItem>

      <ConfigItem step={2} label="Color" value={color.label} open={!!open.color} onToggle={() => toggle("color")}>
        <div role="radiogroup" aria-label="Color" className="flex flex-wrap gap-4 px-1.5 pt-3">
          {data.colors.map((c) => (
            <ColorSwatch key={c.id} c={c} selected={c.id === color.id} onClick={() => setColor(c)} />
          ))}
        </div>
      </ConfigItem>

      {data.options.map((o, i) => (
        <ConfigItem
          key={o.id}
          step={i + 3}
          label={o.label}
          value={choices[o.id]}
          help={o.help}
          open={!!open[o.id]}
          onToggle={() => toggle(o.id)}
        >
          <div role="radiogroup" aria-label={o.label} className="flex flex-wrap gap-2">
            {o.values.map((v) => (
              <SelectableChip
                key={v}
                label={v}
                selected={choices[o.id] === v}
                onClick={() => setChoices((c) => ({ ...c, [o.id]: v }))}
              />
            ))}
          </div>
        </ConfigItem>
      ))}
    </section>
  );
}
