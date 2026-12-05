"use client";
/* eslint-disable @next/next/no-img-element */

import { Logo } from "@/components/ui/Logo";
import { useEffect, useRef, useState } from "react";

const STEPS = ["Payment confirmed", "Reserving your items", "Preparing confirmation"];

// Figma "Payment processing": a 480px dialog (20px radius) over the dimmed page with the logo, a
// spinner, "Processing your order", three steps (✓ done, • in progress, ○ to do), a "don't close"
// note and the order number, item count and total. Steps advance on their own, then onDone runs.
export function ProcessingOverlay({ order, items, total, onDone }: { order: string; items: number; total: string; onDone: () => void }) {
  const [at, setAt] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    panel.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timers = [setTimeout(() => setAt(1), 900), setTimeout(() => setAt(2), 1900), setTimeout(() => done.current(), 2900)];
    return () => {
      timers.forEach(clearTimeout);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-[fade-in_300ms_ease-out] bg-[rgb(47_39_34/0.32)]" />
      <div
        ref={panel}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="processing-title"
        aria-describedby="processing-note"
        className="relative flex w-full max-w-[480px] animate-[fade-in_300ms_ease-out] flex-col items-center gap-8 overflow-hidden rounded-3xl border border-[rgb(181_170_159/0.35)] bg-white px-6 pt-14 pb-8 shadow-[0_24px_60px_rgb(47_39_34/0.18)] outline-none md:px-10"
      >
        <div className="flex w-full flex-col items-center gap-8">
          <Logo label="Oaklen" className="text-[36px]" />
          <img
            src="/icons/spinner-processing.svg"
            alt=""
            width={46}
            height={50}
            className="h-[49.68px] w-[46.22px] animate-spin [animation-duration:1.1s] [transform-origin:47.3%_44%]"
          />
          <div className="flex w-full max-w-[320px] flex-col gap-4">
            <h2 id="processing-title" className="font-heading text-2xl leading-[27px] text-text-primary">
              Processing your order
            </h2>
            <ul aria-live="polite" className="flex flex-col gap-3 font-body text-base leading-6 md:text-lg">
              {STEPS.map((s, i) => (
                <li
                  key={s}
                  className={`flex items-center gap-3 ${i < at ? "text-text-secondary" : i === at ? "text-text-primary" : "text-[#6d6561]"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                      i < at ? "bg-btn-primary" : i === at ? "border-[1.5px] border-text-primary" : "border-[1.5px] border-[rgb(181_170_159/0.6)]"
                    }`}
                  >
                    {i < at ? (
                      <span className="flex animate-[check-pop_350ms_cubic-bezier(0.34,1.56,0.64,1)]">
                        <img src="/icons/check-white.svg" alt="" width={14} height={14} />
                      </span>
                    ) : i === at ? (
                      <span className="size-2 animate-pulse rounded-full bg-text-primary" />
                    ) : null}
                  </span>
                  <span className="sr-only">{i < at ? "Done: " : i === at ? "In progress: " : "Next: "}</span>
                  {s}
                </li>
              ))}
            </ul>
            <p id="processing-note" className="rounded-xl bg-[rgb(237_209_170/0.22)] px-4 py-3 font-body text-sm leading-5 text-text-primary">
              Please don’t close this page.
            </p>
          </div>
        </div>
        <dl className="grid w-full grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1fr)] divide-x divide-[rgb(181_170_159/0.35)] rounded-2xl border border-[rgb(181_170_159/0.35)] bg-[#f4f1ec] py-3 text-center">
          {[
            ["Order", order],
            [items === 1 ? "Item" : "Items", String(items)],
            ["Total", total],
          ].map(([k, v]) => (
            <div key={k} className="flex min-w-0 flex-col gap-0.5 px-1.5">
              <dt className="font-body text-xs font-semibold tracking-[0.12em] text-text-secondary uppercase">{k}</dt>
              <dd className="font-heading text-sm whitespace-nowrap text-text-primary sm:text-base">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
