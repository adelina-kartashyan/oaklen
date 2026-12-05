"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { btn } from "@/components/ui/buttons";

// Shared pieces for the "Personal & Security" pages (Account details, Manage emails, ...).

export function AccountPageHead({ crumb, title, mobileTitle, sub, trail = ["Account", "Personal & Security"] }: { crumb: string; title: string; mobileTitle?: string; sub: string; trail?: string[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {trail.map((label) => (
            <li key={label} className="flex items-center">
              <Link href="/account/details" className="text-border-input hover:text-text-primary hover:underline">
                {label}
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            {crumb}
          </li>
        </ol>
      </nav>
      <header className="md:mt-10">
        <h1 className="type-page text-text-primary">
          {mobileTitle ? (
            <>
              <span className="md:hidden">{mobileTitle}</span>
              <span className="hidden md:inline">{title}</span>
            </>
          ) : (
            title
          )}
        </h1>
        <p className="mt-3 hidden font-body text-xl leading-[27px] text-text-secondary md:block">{sub}</p>
      </header>
    </>
  );
}

export const pagePad = "dash-rise mx-auto w-full desk:max-w-[1720px] min-[2200px]:max-w-[1880px] px-[18px] pt-4 pb-6 md:px-10 md:pt-6 md:pb-10 desk:px-[clamp(32px,4vw,80px)]";

// One switch for the whole site. Off: a white track with a clear border and a grey knob (both pass 3:1
// against the page). On: a dark track with a white knob that carries a check, so the state never relies
// on colour alone. The knob grows as it slides across, and the hit area is 44px tall.
export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`switch group/sw relative block h-8 w-[52px] shrink-0 rounded-full border-[1.5px] transition-[background-color,border-color] duration-300 before:absolute before:-inset-x-1 before:-inset-y-2 before:content-[''] disabled:cursor-not-allowed disabled:opacity-50 ${
        on ? "border-btn-primary bg-btn-primary hover:border-[#4a3f38] hover:bg-[#4a3f38]" : "border-[#6d6561] bg-white hover:border-text-primary"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full transition-[left,width,height,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          on ? "left-[23px] size-[22px] bg-white shadow-[0_1px_3px_rgb(47_39_34/0.25)]" : "left-[5px] size-[18px] bg-[#6d6561] group-hover/sw:bg-text-primary group-active/sw:w-[22px]"
        }`}
      >
        <svg viewBox="0 0 12 12" className={`size-3 transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`} fill="none" stroke="#2f2722" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 6.2 5 8.5l4.5-5" />
        </svg>
      </span>
    </button>
  );
}

// A short confirmation that floats above the tab bar.
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const say = useCallback((m: string) => {
    window.clearTimeout(timer.current);
    setMsg(m);
    timer.current = window.setTimeout(() => setMsg(null), 2600);
  }, []);
  const node = (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[92px] z-50 flex justify-center px-4 md:bottom-8">
      {msg && (
        <p key={msg} className="flex animate-[pop-in_250ms_cubic-bezier(0.34,1.56,0.64,1)] items-center gap-2 rounded-full bg-btn-primary px-5 py-3 font-body text-base text-text-inverse shadow-[0_8px_24px_rgb(47_39_34/0.25)]">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#76b8a0]" />
          {msg}
        </p>
      )}
    </div>
  );
  return { say, toast: node };
}

// Modal on tablet and desktop, bottom sheet on the phone.
export function Dialog({ title, onClose, children, icon, narrow, wide }: { title: string; onClose: () => void; children: React.ReactNode; icon?: React.ReactNode; narrow?: boolean; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  // Read during the first render, before a field inside the dialog takes focus.
  const [opener] = useState(() => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null)));
  useEffect(() => {
    const panel = box.current;
    // Start on the first field if the dialog has one (autoFocus handles most), otherwise on the panel.
    if (panel && !panel.contains(document.activeElement)) panel.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab" || !panel) return;
      // Keep Tab inside the dialog.
      const items = [...panel.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),textarea,select,[tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = o;
      // Hand focus back to whatever opened the dialog.
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [opener]);
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="absolute inset-0 animate-[fade-in_200ms_ease-out] bg-[rgb(47_39_34/0.4)] backdrop-blur-[2px]" />
      <div
        ref={box}
        tabIndex={-1}
        className={`dlg-panel relative max-h-[92dvh] w-full ${wide ? "max-w-[620px]" : narrow ? "max-w-[416px]" : "max-w-[480px]"} animate-[sheet-up_320ms_cubic-bezier(0.16,1,0.3,1)] overflow-y-auto overscroll-contain rounded-t-3xl bg-nav px-6 pt-6 shadow-[0_20px_60px_rgb(47_39_34/0.3)] outline-none md:animate-[pop-in_250ms_ease-out] md:rounded-2xl ${wide ? "md:px-12 md:pt-11" : narrow ? "md:px-10 md:pt-10" : "md:px-8 md:pt-8"}`}
      >
        <span aria-hidden="true" className="mx-auto -mt-3 mb-3 block h-1 w-10 rounded-full bg-[rgb(166_162_158/0.5)] md:hidden" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-[rgb(216_212_203/0.6)] hover:text-text-primary md:top-5 md:right-5"
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        {icon}
        <h2 id="dlg-title" className={`pr-10 font-heading text-2xl text-text-primary ${icon ? "mt-4" : ""}`}>
          {title}
        </h2>
        {children}
        <div aria-hidden="true" className="h-8" />
      </div>
    </div>,
    document.body,
  );
}

export const ghostBtn = btn("secondary", "md");

/** Dark dialog/form action. Disabled reads as a quiet grey fill rather than a faded dark button. */
export const primaryBtn = btn("primary", "md");

/** Small spinner for buttons that are working. */
export function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />;
}
