"use client";

import { useRef, useState } from "react";

// Plus and minus share one drawing: same box, same line length and weight, so both buttons read as equal.
// Hover: plus turns a quarter, minus stretches. Click: the button squeezes and a soft ring ripples out.
export function StepGlyph({ kind, px, stroke }: { kind: "minus" | "plus"; px: number; stroke: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="block shrink-0" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round">
      <path d="M6.5 12h11" className={kind === "minus" ? "origin-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] [transform-box:fill-box] group-hover/step:scale-x-[1.18] group-disabled/step:scale-x-100" : ""} />
      {kind === "plus" && (
        <path d="M12 6.5v11" className="origin-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] [transform-box:fill-box] group-hover/step:scale-y-[1.18] group-disabled/step:scale-y-100" />
      )}
    </svg>
  );
}

export function StepButton({
  kind,
  disabled,
  onClick,
  size,
}: {
  kind: "minus" | "plus";
  disabled: boolean;
  onClick: () => void;
  size: "lg" | "md" | "sm";
}) {
  const [pulse, setPulse] = useState(0);
  const px = size === "lg" ? 32 : 24;
  const stroke = size === "lg" ? 2.25 : size === "md" ? 1.75 : 1.5;
  const pad = size === "lg" ? "size-14" : size === "md" ? "size-[38px] md:size-12" : "size-10";
  return (
    <button
      type="button"
      onClick={() => {
        setPulse((n) => n + 1);
        onClick();
      }}
      disabled={disabled}
      aria-label={kind === "minus" ? "Decrease quantity" : "Increase quantity"}
      className={`group/step relative isolate flex shrink-0 items-center justify-center rounded-full bg-[rgb(238_227_206/0.63)] text-[#463a32] outline-none transition-[background-color,transform,box-shadow,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-[rgb(225_169_91/0.32)] hover:text-[#2f2722] focus-visible:shadow-[inset_0_0_0_1px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)] active:scale-[0.88] active:duration-100 disabled:scale-100 disabled:bg-[rgb(216_212_203/0.31)] disabled:text-[#a6a29e] ${pad}`}
    >
      {pulse > 0 && (
        <span
          key={pulse}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[rgb(225_169_91/0.45)] motion-safe:animate-[step-ripple_520ms_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:hidden"
        />
      )}
      <span key={`g${pulse}`} className={`block ${pulse > 0 ? (kind === "plus" ? "motion-safe:animate-[step-spin_420ms_cubic-bezier(0.34,1.56,0.64,1)]" : "motion-safe:animate-[step-nudge_380ms_cubic-bezier(0.34,1.56,0.64,1)]") : ""}`}>
        <StepGlyph kind={kind} px={px} stroke={stroke} />
      </span>
    </button>
  );
}

// Figma "Stepper" (large)
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 10,
  className = "",
  size = "lg",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  className?: string;
  size?: "lg" | "md";
}) {
  // The number rolls up when it grows and down when it shrinks.
  const prev = useRef(value);
  const dir = value > prev.current ? "up" : value < prev.current ? "down" : "";
  prev.current = value;
  return (
    <div
      className={`flex items-center justify-between rounded-[112px] border border-[rgb(181_170_159/0.55)] bg-[#fffefc] transition-[border-color] duration-200 hover:border-text-primary focus-within:border-text-primary ${size === "md" ? "p-[3px] md:p-1.5" : "px-1.5 py-1"} ${className}`}
      role="group"
      aria-label="Quantity"
    >
      <StepButton kind="minus" disabled={value <= min} onClick={() => onChange(value - 1)} size={size} />
      <output
        aria-live="polite"
        className={`shrink-0 overflow-hidden font-body leading-none text-text-primary tabular-nums ${size === "md" ? "min-w-10 px-1 text-center text-base font-medium md:min-w-11 md:text-[26px] md:font-normal" : "min-w-14 px-3 text-center text-[28px]"}`}
      >
        <span key={value} className={`inline-block ${dir === "up" ? "motion-safe:animate-[num-up_320ms_cubic-bezier(0.34,1.56,0.64,1)]" : dir === "down" ? "motion-safe:animate-[num-down_320ms_cubic-bezier(0.34,1.56,0.64,1)]" : ""}`}>
          {value}
        </span>
      </output>
      <StepButton kind="plus" disabled={value >= max} onClick={() => onChange(value + 1)} size={size} />
    </div>
  );
}
