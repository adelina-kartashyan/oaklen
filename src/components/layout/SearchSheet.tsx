"use client";

/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import shop from "@/data/shop.json";
import { catalog, formatPrice, type Product } from "@/lib/catalog";
import { navMenus } from "@/lib/navMenu";

// Everything searchable: products from Home and Shop, plus menu categories as suggestions.
const products: Product[] = [
  ...catalog.products,
  ...(shop.products as unknown as Product[]).filter((p) => !catalog.products.some((c) => c.id === p.id)),
];
const terms = Array.from(
  new Set(navMenus.filter((m) => m.kind !== "links").flatMap((m) => m.groups.flatMap((g) => [g.label, ...g.items.map((i) => i.label)]))),
).filter((t) => !/^All /.test(t));

export const searchIdeas = ["a linen sofa", "a reading chair", "warm oak lighting", "a dining set for six", "something bouclé"];
// Furniture-specific ways in: by material (swatches) and by room (photos).
const materials = [
  { label: "Oak", swatch: "linear-gradient(135deg,#d8b58a 0%,#c49a68 45%,#b8895a 100%)" },
  { label: "Walnut", swatch: "linear-gradient(135deg,#7a5238 0%,#5e3d29 50%,#4b2f20 100%)" },
  { label: "Linen", img: "/images/mat-linen.webp" },
  { label: "Bouclé", img: "/images/mat-boucle.webp" },
  { label: "Rattan", img: "/images/mat-woven.webp" },
  { label: "Leather", img: "/images/mat-leather.webp" },
];
const rooms = [
  { label: "Living room", img: "/images/room-living.webp" },
  { label: "Dining", img: "/images/room-dining.webp" },
  { label: "Home office", img: "/images/room-office.webp" },
  { label: "Outdoor", img: "/images/room-porch.webp" },
];
// Mock: which pieces show for each material swatch.
const byMaterial: Record<string, string[]> = {
  oak: ["oak-crest-dining-chair", "windsor-dining-chair", "danish-court-lounge", "linen-retreat-sofa"],
  walnut: ["elm-dining-chair", "cane-lounge-chair", "haven-lounge-chair", "olive-shell-chair"],
  linen: ["linen-retreat-sofa", "harbor-loveseat", "marlow-accent-chair", "willow-sofa"],
  "bouclé": ["sienna-accent-chair", "harbor-loveseat", "sienna-loveseat", "haven-lounge-chair"],
  rattan: ["cane-lounge-chair", "sienna-accent-chair", "danish-court-lounge"],
  leather: ["elm-dining-chair", "oak-crest-dining-chair", "olive-shell-chair"],
};
const fallbackTerms = ["Sofas", "Lounge chairs", "Pendant lights", "Dining chairs", "Linen", "Oak"];
const popularIds = ["linen-retreat-sofa", "danish-court-lounge", "solis-pendant-lamp", "sienna-accent-chair"];

// Types each idea out letter by letter, holds, deletes, moves on. Static with reduced motion.
export function useTypewriter(words: string[], active = true) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    let n = 0;
    let del = false;
    let t: number;
    const tick = () => {
      const w = words[i];
      n += del ? -1 : 1;
      setText(w.slice(0, n));
      let wait = del ? 35 : 75;
      if (!del && n === w.length) {
        del = true;
        wait = 1800;
      } else if (del && n === 0) {
        del = false;
        i = (i + 1) % words.length;
        wait = 300;
      }
      t = window.setTimeout(tick, wait);
    };
    n = 0;
    setText("");
    t = window.setTimeout(tick, 400);
    return () => window.clearTimeout(t);
  }, [words, active]);
  return text;
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-text-accent">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

const rowIn = (i: number) => ({ animationDelay: `${i * 45}ms` });
const rowCls = "motion-safe:animate-[ai-row-in_380ms_cubic-bezier(0.16,1,0.3,1)_both]";

export function SearchSheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const query = q.trim();

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);

  // A short shimmer while "searching", the same rhythm as the Help AI suggestions.
  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 380);
    return () => clearTimeout(t);
  }, [query]);

  const { sugg, hits } = useMemo(() => {
    const k = query.toLowerCase();
    if (!k) return { sugg: [], hits: [] };
    const words = k.split(/\s+/);
    const sugg = terms.filter((t) => t.toLowerCase().includes(k)).slice(0, 5);
    const mat = byMaterial[k];
    const hits = mat
      ? (mat.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[])
      : products
      .filter((p) => words.every((w) => `${p.name} ${p.category} ${(p as Product & { material?: string }).material ?? ""}`.toLowerCase().includes(w.replace(/s$/, ""))))
      .slice(0, 8);
    return { sugg, hits };
  }, [query]);

  const popular = popularIds.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-[60]">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-[rgb(47_39_34/0.32)] backdrop-blur-[2px] motion-safe:animate-[fade-in_240ms_ease-out]" />

      <div className="relative max-h-dvh overflow-y-auto bg-nav shadow-[0_24px_48px_-16px_rgb(47_39_34/0.28)] max-lg:h-dvh motion-safe:animate-[mega-in_420ms_cubic-bezier(0.16,1,0.3,1)]">
        <div className="container-page relative flex flex-col gap-8 pt-6 pb-10 md:gap-10 lg:pt-10 lg:pb-14">
          <div className="flex items-center justify-between">
            <Logo label="Oaklen" className="text-[28px] md:text-[32px]" />
            <button
              type="button"
              aria-label="Close search"
              onClick={onClose}
              className="flex size-12 items-center justify-center rounded-pill bg-btn-secondary transition-[background-color,transform] duration-300 hover:rotate-90 hover:bg-[rgb(216_212_203/0.6)]"
            >
              <Icon name="x" size={24} />
            </button>
          </div>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              go(hits[0] && hits.length === 1 ? `/products/${hits[0].id}` : "/shop");
            }}
            className="group/f relative"
          >
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <div className="relative flex items-end gap-4 border-b border-[rgb(181_170_159/0.35)] pb-3 transition-[border-color] duration-300 focus-within:border-[rgb(181_170_159/0.6)] md:pb-4">
              <div className="relative min-w-0 flex-1">
                <input
                  ref={inputRef}
                  id="site-search"
                  type="search"
                  autoComplete="off"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="w-full bg-transparent font-heading text-[32px] leading-10 font-medium tracking-[-0.5px] text-text-primary caret-text-accent outline-none md:text-5xl md:leading-[56px] desk:text-[64px] desk:leading-[72px] [&::-webkit-search-cancel-button]:hidden"
                />
                {!q && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 flex items-center truncate font-heading text-[28px] leading-10 tracking-[-0.5px] text-placeholder/70 md:text-[40px] md:leading-[56px] desk:text-[52px] desk:leading-[72px]"
                  >
                    <span className="md:hidden">Sofas, oak, linen…</span>
                    <span className="max-md:hidden">Search sofas, oak tables, linen…</span>
                  </span>
                )}
              </div>
              {q ? (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    inputRef.current?.focus();
                  }}
                  className="mb-1 shrink-0 font-body text-sm leading-5 text-text-secondary underline underline-offset-4 hover:text-text-primary md:mb-3"
                >
                  Clear
                </button>
              ) : null}
              <button
                type="submit"
                aria-label="Search"
                className="mb-0.5 flex size-12 shrink-0 items-center justify-center rounded-pill bg-btn-primary transition-transform duration-300 hover:scale-105 active:scale-95 md:mb-1 md:size-14"
              >
                <Icon name="arrow-right" size={24} />
              </button>
            </div>
            {/* Accent line draws across while the field has focus. */}
            <span
              aria-hidden
              className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[rgb(153_116_61/0.35)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-focus-within/f:scale-x-100"
            />
          </form>

          {!query ? (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div className="flex flex-col gap-10">
                <section className="flex flex-col gap-4">
                  <h2 className="type-h8 text-text-primary">Shop by material</h2>
                  <ul className="grid grid-cols-6 gap-1 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-4">
                    {materials.map((m, i) => (
                      <li key={m.label} style={rowIn(i)} className={rowCls}>
                        <button type="button" onClick={() => setQ(m.label)} className="group/m flex w-full flex-col items-center gap-2 outline-none sm:w-16">
                          <span className="relative block size-11 overflow-hidden rounded-full sm:size-14 ring-1 ring-border-mild ring-offset-2 ring-offset-nav transition-[box-shadow,transform] duration-300 group-hover/m:-translate-y-0.5 group-hover/m:ring-text-accent group-focus-visible/m:ring-2 group-focus-visible/m:ring-text-accent">
                            {m.img ? (
                              <img src={m.img} alt="" className="size-full scale-[1.6] object-cover transition-transform duration-500 group-hover/m:scale-[1.8]" />
                            ) : (
                              <span className="block size-full" style={{ background: m.swatch }} />
                            )}
                          </span>
                          <span className="font-body text-xs text-text-secondary transition-colors group-hover/m:text-text-primary sm:text-sm">{m.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="flex flex-col gap-4">
                  <h2 className="type-h8 text-text-primary">Shop by room</h2>
                  <ul className="grid grid-cols-2 gap-3">
                    {rooms.map((r, i) => (
                      <li key={r.label} style={rowIn(i + 2)} className={rowCls}>
                        <button
                          type="button"
                          onClick={() => go("/#rooms")}
                          className="group/r flex w-full items-center gap-3 rounded-xl border border-border-mild/70 p-1.5 pr-3 text-left transition-[border-color,background-color] duration-300 hover:border-text-secondary hover:bg-listing"
                        >
                          <span className="block size-11 shrink-0 overflow-hidden rounded-lg">
                            <img src={r.img} alt="" className="size-full object-cover transition-transform duration-500 group-hover/r:scale-110" />
                          </span>
                          <span className="font-heading text-base leading-5 text-text-primary">{r.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
              <section className="flex flex-col gap-5">
                <h2 className="type-h8 text-text-primary">Loved this week</h2>
                <ProductGrid items={popular} q="" go={go} />
              </section>
            </div>
          ) : loading ? (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16" aria-live="polite">
              <span className="sr-only">Searching…</span>
              <div className="flex flex-col gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="ai-skeleton h-6 rounded-md" style={{ width: `${80 - i * 12}%` }} />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`ai-skeleton aspect-square rounded-lg ${i > 1 ? "max-md:hidden" : ""}`} />
                ))}
              </div>
            </div>
          ) : sugg.length + hits.length === 0 ? (
            <div className="flex flex-col gap-6" aria-live="polite">
              <p className="font-heading text-2xl leading-8 text-text-primary md:text-[28px] md:leading-9">
                Nothing for “{query}” yet. <span className="text-text-secondary">Try one of these:</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {fallbackTerms.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQ(t)}
                    className="rounded-pill border border-[rgb(166_162_158/0.82)] px-4 py-2 font-body text-base text-text-primary transition-colors hover:border-text-secondary hover:bg-listing"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={`grid gap-10 lg:gap-16 ${sugg.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : ""}`} aria-live="polite">
              {sugg.length > 0 && <section className="flex flex-col gap-3">
                <h2 className="type-h8 text-text-primary">Suggestions</h2>
                {sugg.length ? (
                  <ul className="flex flex-col">
                    {sugg.map((s, i) => (
                      <li key={s} style={rowIn(i)} className={rowCls}>
                        <button
                          type="button"
                          onClick={() => go("/shop")}
                          className="hover-wash flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left font-body text-lg leading-6 text-text-primary"
                        >
                          <Icon name="search" size={20} className="wash-arrow" />
                          <span>
                            <Highlight text={s} q={query} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>}
              <section className="flex flex-col gap-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="type-h8 text-text-primary">
                    {hits.length} {hits.length === 1 ? "piece" : "pieces"} for “{query}”
                  </h2>
                  <Link href="/shop" onClick={onClose} className="font-body text-base text-text-primary underline underline-offset-4">
                    See all
                  </Link>
                </div>
                {hits.length ? <ProductGrid items={hits} q={query} go={go} /> : <p className="font-body text-base text-text-secondary">No pieces match, try a category.</p>}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductGrid({ items, q, go }: { items: Product[]; q: string; go: (href: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
      {items.map((p, i) => (
        <li key={p.id} style={rowIn(i + 1)} className={rowCls}>
          <button type="button" onClick={() => go(`/products/${p.id}`)} className="group/p flex w-full flex-col gap-3 text-left">
            <span className="relative block aspect-square overflow-hidden rounded-lg bg-listing">
              <img
                src={p.images[0]}
                alt=""
                className="size-full object-contain p-3 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/p:scale-[1.06] group-hover/p:-rotate-1"
              />
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-heading text-base leading-5 font-medium text-text-primary">
                <Highlight text={p.name} q={q} />
              </span>
              <span className="font-heading text-sm leading-5 text-text-secondary">{formatPrice(p.price)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
