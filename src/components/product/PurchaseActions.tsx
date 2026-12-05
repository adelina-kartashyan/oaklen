"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { bag, selection } from "@/lib/store";
import { BagPanel } from "./BagPanel";
import { Stepper } from "./Stepper";

type Product = { id: string; name: string; price: number; compareAt?: number; image: string };
type Suggestion = { name: string; price: number; image: string; href?: string };

// Stepper + "Add to bag". Adding opens the "Added to bag" side panel.
// On phones a sticky "Add to bag" bar shows once the main button scrolls out of view (390 frame).
export function PurchaseActions({ product, suggestions }: { product: Product; suggestions: Suggestion[] }) {
  const [qty, setQty] = useState(1);
  const [showBar, setShowBar] = useState(false);
  const [panel, setPanel] = useState<{ open: boolean; key: string | null }>({ open: false, key: null });
  // "Add to bag" plays: label out, a bouncing dot while it adds, "Added ✓", then the panel opens.
  const [phase, setPhase] = useState<"idle" | "adding" | "added">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top > 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const add = () => {
    const s = selection.get();
    const key = [product.id, s.material, s.color, ...Object.values(s.options)].join("|");
    bag.set((items) => {
      const found = items.find((i) => i.key === key);
      if (found) return items.map((i) => (i.key === key ? { ...i, qty: Math.min(10, i.qty + qty) } : i));
      return [...items, { key, ...product, qty, material: s.material, color: s.color }];
    });
    return key;
  };
  const addAnimated = () => {
    if (phase !== "idle") return;
    setPhase("adding");
    // The bag updates right away so the top-bar badge animates while the button works.
    const key = add();
    timers.current = [setTimeout(() => setPhase("added"), 1100), setTimeout(() => setPanel({ open: true, key }), 1800)];
  };
  const addNow = () => setPanel({ open: true, key: add() });
  const close = useCallback(() => {
    setPanel((p) => ({ ...p, open: false }));
    setPhase("idle");
  }, []);
  const edit = () => {
    close();
    document.querySelector("[aria-label='Customize your chair']")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div ref={ref} className="flex flex-col gap-4 md:flex-row md:gap-6">
        <Stepper value={qty} onChange={setQty} className="md:min-w-[205px] md:shrink-0" />
        <AddToBagButton phase={phase} onClick={addAnimated} />
      </div>

      <div
        className={`fixed inset-x-0 bottom-0 z-30 bg-btn-primary p-2 transition-transform duration-300 md:hidden ${
          showBar && !panel.open ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showBar}
      >
        <button
          type="button"
          tabIndex={showBar ? 0 : -1}
          onClick={addNow}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-btn-accent font-heading text-lg text-text-inverse transition-colors active:bg-btn-primary"
        >
          Add to bag
          <Icon name="arrow-btn" size={24} />
        </button>
      </div>

      <BagPanel open={panel.open} onClose={close} itemKey={panel.key} suggestions={suggestions} onEdit={edit} />
    </>
  );
}

// Figma Button/UI primary (lg) with the liquid hover. While adding it holds the gold fill, the label
// lifts away, a white dot bounces, then "Added" settles in from spaced-out dots with a check.
function AddToBagButton({ phase, onClick }: { phase: "idle" | "adding" | "added"; onClick: () => void }) {
  const busy = phase !== "idle";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-busy={phase === "adding"}
      className={`btn-liquid relative inline-flex min-h-14 flex-1 items-center justify-center overflow-hidden rounded-full bg-btn-primary py-4 pr-6 pl-8 type-button whitespace-nowrap text-text-inverse desk:min-h-[72px] desk:rounded-btn desk:py-5 desk:text-lg ${
        busy ? "btn-liquid-hold" : ""
      }`}
    >
      <span
        className={`flex items-center gap-2 transition-[opacity,transform] duration-200 ease-out ${busy ? "-translate-y-3 opacity-0" : "opacity-100"}`}
      >
        Add to bag
        <Icon name="bag-btn" size={32} />
      </span>
      {phase === "adding" && (
        <span aria-hidden className="absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] size-1.5 rounded-full bg-text-inverse motion-safe:animate-[dot-bounce_360ms_cubic-bezier(0.4,0,0.6,1)_infinite_alternate]" />
      )}
      {phase === "added" && (
        <span className="absolute inset-0 flex items-center justify-center gap-2 motion-safe:animate-[added-in_420ms_cubic-bezier(0.2,0.8,0.2,1)]">
          Added
          <Icon name="check-white" size={20} />
        </span>
      )}
      <span className="sr-only" role="status">
        {phase === "adding" ? "Adding to bag" : phase === "added" ? "Added to bag" : ""}
      </span>
    </button>
  );
}
