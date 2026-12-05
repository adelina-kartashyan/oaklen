"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { StepButton } from "./Stepper";
import { bag, type BagItem } from "@/lib/store";

type Suggestion = { name: string; price: number; image: string; href?: string };
const money = (n: number) => `$${n}`;

// Figma "Stepper" (small): 24px icons, 8px button padding.
function SmallStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const btn = (kind: "minus" | "plus", disabled: boolean, next: number) => (
    <StepButton kind={kind} disabled={disabled} onClick={() => onChange(next)} size="sm" />
  );
  return (
    <div role="group" aria-label="Quantity" className="flex items-center rounded-[112px] border border-border-carousel bg-[#fffefc] p-1">
      {btn("minus", value <= 1, value - 1)}
      <output className="w-10 px-2.5 py-2 text-center font-body text-sm leading-[18px] text-text-secondary">{value}</output>
      {btn("plus", value >= 10, value + 1)}
    </div>
  );
}

// "You may also like": 140px cards with a dot carousel.
function Suggestions({ items }: { items: Suggestion[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const pages = Math.max(1, items.length - 1);
  const go = (i: number) => {
    const n = Math.min(Math.max(i, 0), pages - 1);
    ref.current?.scrollTo({ left: n * 152, behavior: "smooth" });
  };
  return (
    <div className="flex flex-col gap-3.5">
      <p className="font-heading text-lg leading-[18px] font-semibold text-text-primary">You may also like</p>
      <div
        ref={ref}
        onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / 152))}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto"
      >
        {items.map((s) => (
          <Link key={s.name} href={s.href ?? "#"} className="group flex w-[140px] shrink-0 snap-start flex-col gap-0.5">
            <span className="relative block size-[140px] overflow-hidden bg-listing">
              <Image src={s.image} alt="" fill sizes="140px" className="object-contain transition-transform duration-500 group-hover:scale-[1.04]" />
            </span>
            <span className="font-heading text-xs leading-[18px] font-medium text-text-secondary group-hover:text-text-primary">{s.name}</span>
            <span className="font-heading text-sm leading-[18px] text-text-primary">{money(s.price)}</span>
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4">
        <button type="button" aria-label="Previous" onClick={() => go(page - 1)} disabled={page === 0} className="disabled:opacity-40">
          <Icon name="chevron-left" size={24} />
        </button>
        <div className="flex items-center gap-[5px]">
          {Array.from({ length: Math.min(pages, 4) }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Page ${i + 1}`}
              onClick={() => go(i)}
              className={`h-2.5 rounded-full transition-all ${i === Math.min(page, 3) ? "w-[30px] bg-btn-primary" : "w-2.5 bg-[rgb(216_212_203/0.6)]"}`}
            />
          ))}
        </div>
        <button type="button" aria-label="Next" onClick={() => go(page + 1)} disabled={page >= pages - 1} className="disabled:opacity-40">
          <Icon name="chevron-right" size={24} />
        </button>
      </div>
    </div>
  );
}

// Figma "add to bag" side panel.
export function BagPanel({
  open,
  onClose,
  itemKey,
  suggestions,
  onEdit,
}: {
  open: boolean;
  onClose: () => void;
  itemKey: string | null;
  suggestions: Suggestion[];
  onEdit: () => void;
}) {
  const items = bag.use();
  const item: BagItem | undefined = items.find((i) => i.key === itemKey);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.price, 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const setQty = (qty: number) => bag.set((all) => all.map((i) => (i.key === itemKey ? { ...i, qty } : i)));
  const remove = () => bag.set((all) => all.filter((i) => i.key !== itemKey));

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[rgb(47_39_34/0.32)] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Added to bag"
        className={`absolute top-0 right-0 flex h-full w-full max-w-[411px] flex-col bg-white shadow-[0_4px_10.3px_rgb(130_115_103/0.27)] transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 border-b border-[rgb(181_170_159/0.42)] px-[18px] py-4">
          <div className="flex flex-1 items-center gap-2">
            <Icon name="check-circle" size={24} />
            <h2 className="font-heading text-xl leading-[27px] font-medium text-text-primary">Added to bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            aria-label="Close"
            className="flex size-12 items-center justify-center rounded-full transition-colors hover:bg-btn-secondary"
          >
            <Icon name="x" size={24} />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-8 overflow-y-auto px-6 pt-8 pb-6">
          <div className="flex flex-col gap-3.5 border-b border-border-mild">
            <p className="font-heading text-lg leading-[18px] font-semibold text-text-primary">
              {count} {count === 1 ? "item" : "items"} in your bag
            </p>
            {item ? (
              <div className="flex flex-col gap-2 pb-[22px]">
                <div className="flex items-start gap-3">
                  <span className="relative size-[140px] shrink-0 overflow-hidden bg-listing">
                    <Image src={item.image} alt="" fill sizes="140px" className="object-contain" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col">
                        {item.compareAt && (
                          <s className="font-heading text-2xl leading-6 tracking-[0.6px] text-[#6d6561]">{money(item.compareAt)}</s>
                        )}
                        <span className="font-heading text-2xl leading-6 font-semibold tracking-[0.6px] text-text-primary">{money(item.price)}</span>
                        <span className="font-body text-base leading-6 text-text-primary">{item.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={onEdit}
                        className="font-heading text-lg leading-6 tracking-[0.6px] text-text-primary underline underline-offset-2 hover:text-text-accent"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="font-body text-sm leading-[25px] text-text-primary">
                      <p>Qty: {item.qty}</p>
                      <p>Material: {item.material}</p>
                      <p>Color: {item.color}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3">
                  <SmallStepper value={item.qty} onChange={setQty} />
                  <button
                    type="button"
                    onClick={remove}
                    aria-label={`Remove ${item.name} from bag`}
                    className="flex size-12 items-center justify-center rounded-full border border-border-carousel bg-white transition-colors hover:bg-btn-secondary"
                  >
                    <Icon name="trash" size={24} />
                  </button>
                </div>
              </div>
            ) : (
              <p className="pb-[22px] font-body text-base leading-6 text-text-secondary">This item was removed from your bag.</p>
            )}
          </div>
          <Suggestions items={suggestions} />
        </div>

        <div className="flex flex-col gap-3 border-t border-[rgb(181_170_159/0.42)] bg-btn-primary px-3 pb-4 shadow-[0_6px_8.15px_rgb(130_115_103/0.27)]">
          <div className="flex items-center justify-between px-6 py-[18px]">
            <span className="font-body text-xl leading-[27px] font-bold text-text-inverse">Total (incl. tax)</span>
            <span className="font-heading text-[28px] leading-6 tracking-[0.6px] text-text-inverse">{money(total)}</span>
          </div>
          <div className="flex flex-col gap-4">
            <Link
              href="/bag"
              onClick={onClose}
              className="flex min-h-14 items-center justify-center gap-2 rounded-btn bg-btn-accent py-4 pr-6 pl-8 font-heading text-lg text-text-inverse transition-colors hover:bg-[#87652f] active:bg-[#6e5226]"
            >
              Go to shopping bag
              <Icon name="bag-inverse" size={24} className="w-[23px]" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="group flex min-h-14 items-center justify-center gap-2 rounded-btn border-[0.7px] border-[rgb(255_225_172/0.96)] py-4 pr-6 pl-8 font-heading text-lg text-[rgb(255_225_172/0.96)] transition-colors hover:bg-[rgb(255_225_172/0.08)]"
            >
              Continue Shopping
              <Icon name="arrow-accent-subtle" size={24} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
