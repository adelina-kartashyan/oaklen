"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

// Figma Button/UI primary, full width (56px).
export function StepButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="submit"
      data-step-cta
      className="flex min-h-14 w-full items-center justify-center rounded-btn bg-btn-primary px-7 py-3 font-heading text-lg text-text-inverse btn-liquid active:scale-[0.98]"
    >
      {children}
    </button>
  );
}

// Figma "Checkout Steps": numbered indicator (64px), uppercase title, bottom rule.
export function StepIndicator({ n, state }: { n: number; state: "active" | "done" | "todo" }) {
  const base = "flex size-10 shrink-0 items-center justify-center rounded-full font-heading text-lg transition-colors duration-300 md:size-12";
  if (state === "done")
    return (
      <span className={`${base} bg-btn-primary`}>
        <Icon name="check-step" size={20} className="h-[21px] motion-safe:animate-[check-pop_380ms_cubic-bezier(0.34,1.56,0.64,1)]" alt={`Step ${n} complete`} />
      </span>
    );
  return (
    <span
      className={`${base} ${
        state === "active" ? "border-[1.5px] border-text-primary bg-white text-text-primary" : "bg-[rgb(121_114_103/0.08)] text-[rgb(166_162_158/0.95)]"
      }`}
    >
      {n}
    </span>
  );
}

export function StepTitle({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <h2
      className={`min-w-0 flex-1 font-heading text-2xl leading-8 md:text-[28px] md:leading-9 ${
        muted ? "text-[rgb(166_162_158/0.82)]" : "text-text-primary"
      }`}
    >
      {children}
    </h2>
  );
}

export function EditLink({ onClick }: { onClick: () => void }) {
  return <StepLink onClick={onClick}>Edit</StepLink>;
}


// Figma "Inline message" (neutral, large, sharp): soft fill, info icon, 14px muted text.
export function InlineMessage({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex min-h-14 items-center gap-2.5 rounded-xl bg-[rgb(237_209_170/0.22)] px-5 py-3.5 font-body text-sm leading-5 text-text-secondary">
      <Icon name="info-muted" size={24} />
      {children}
    </p>
  );
}

// Text link used in a step header (Figma "Edit" / "Show all").
export function StepLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center rounded-pill border border-[rgb(181_170_159/0.55)] bg-white px-4 font-heading text-base whitespace-nowrap text-text-primary transition-[border-color,transform] duration-200 hover:border-text-primary active:scale-[0.97]"
    >
      {children}
    </button>
  );
}

// Figma "Tooltip": dark bubble with 18px inverse text, opened by hover, focus or tap on a help icon.
export function HelpTip({
  label,
  text,
  icon = "question-circle",
  size = 20,
  align = "left",
}: {
  label: string;
  text: string;
  icon?: string;
  size?: number;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative flex">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        className="rounded-full"
      >
        <Icon name={icon} size={size} />
      </button>
      {open && (
        <span
          role="tooltip"
          className={`absolute bottom-[calc(100%+14px)] z-10 w-max max-w-[min(300px,80vw)] rounded-sm bg-text-primary px-5 py-4 font-body text-base leading-6 text-text-inverse md:max-w-none md:text-lg ${
            align === "left" ? "-left-4" : "-right-4"
          }`}
        >
          {text}
          <span aria-hidden="true" className={`absolute -bottom-2 size-4 rotate-45 bg-text-primary ${align === "left" ? "left-5" : "right-5"}`} />
        </span>
      )}
    </span>
  );
}
