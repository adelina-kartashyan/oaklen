"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/home/ProductCard";
import { Icon } from "@/components/ui/Icon";
import type { Product } from "@/lib/catalog";
import {
  CheckList,
  ColorSelector,
  FilterTrigger,
  PriceRange,
  RadioList,
  type ColorOption,
  type ListOption,
} from "./FilterControls";

export type ShopProduct = Product & {
  colors: string[];
  material: string;
  inStock: boolean;
  online: boolean;
  size: Record<string, number>;
};

type SizeGroup = { id: string; label: string; ranges: number[][] };

export type ShopData = {
  title: string;
  pieces: number;
  total: number;
  sort: string[];
  colors: ColorOption[];
  materials: ListOption[];
  availability: ListOption[];
  price: { min: number; max: number; step: number };
  sizes: SizeGroup[];
  products: ShopProduct[];
};

type Filters = {
  colors: string[];
  materials: string[];
  availability: string[];
  maxPrice: number;
  sizes: Record<string, string[]>; // group id -> range keys ("0-99")
};

type Key = "sort" | "color" | "price" | "availability" | "material" | "size";

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const rangeKey = (r: number[]) => `${r[0]}-${r[1]}`;
const rangeLabel = (r: number[]) => `${r[0]} - ${r[1]} cm`;

function sortProducts(list: ShopProduct[], sort: string, order: string[]) {
  const by = [...list];
  switch (sort) {
    case "Price: low to high":
      return by.sort((a, b) => a.price - b.price);
    case "Price: high to low":
      return by.sort((a, b) => b.price - a.price);
    case "Customer rating":
      return by.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case "Name":
      return by.sort((a, b) => a.name.localeCompare(b.name));
    case "Most popular":
    case "Best match":
      return by.sort((a, b) => b.reviews - a.reviews);
    default:
      return by.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }
}

// Filter panel: the same dropdown surface as Sort by (soft border, 12px radius, deep soft shadow)
// dropping in from the trigger. Sort is as wide as its trigger, or its longest option.
function Panel({ id, wide, tight, roomy, children }: { id: string; wide?: boolean; tight?: boolean; roomy?: boolean; children: React.ReactNode }) {
  return (
    <div
      id={id}
      className={`absolute top-full left-0 z-30 mt-2 origin-top rounded-xl border border-[rgb(181_170_159/0.45)] bg-white shadow-[0_16px_40px_rgb(47_39_34/0.12)] motion-safe:animate-[dropdown-in_220ms_cubic-bezier(0.2,0.8,0.2,1)] ${
        wide ? "w-[340px] p-3" : tight ? "w-max min-w-full p-1.5" : roomy ? "w-[320px] px-5 py-5" : "w-[300px] p-1.5"
      }`}
    >
      {children}
    </div>
  );
}

export function ShopListing({ data }: { data: ShopData }) {
  const empty: Filters = { colors: [], materials: [], availability: [], maxPrice: data.price.max, sizes: {} };
  const [filters, setFilters] = useState<Filters>(empty);
  const [sort, setSort] = useState(data.sort[0]);
  const [open, setOpen] = useState<Key | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const order = useMemo(() => data.products.map((p) => p.id), [data.products]);

  // Close a dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (bar.current && !bar.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const matches = useCallback(
    (p: ShopProduct, f: Filters, skip?: "colors") => {
      if (skip !== "colors" && f.colors.length && !p.colors.some((c) => f.colors.includes(c))) return false;
      if (f.materials.length && !f.materials.includes(p.material)) return false;
      if (f.availability.includes("inStock") && !p.inStock) return false;
      if (f.availability.includes("online") && !p.online) return false;
      if (f.maxPrice < data.price.max && p.price > f.maxPrice) return false;
      for (const g of data.sizes) {
        const keys = f.sizes[g.id] ?? [];
        if (!keys.length) continue;
        const v = p.size[g.id];
        if (!g.ranges.some((r) => keys.includes(rangeKey(r)) && v >= r[0] && v <= r[1])) return false;
      }
      return true;
    },
    [data.price.max, data.sizes],
  );

  const results = useMemo(
    () => sortProducts(data.products.filter((p) => matches(p, filters)), sort, order),
    [data.products, filters, sort, order, matches],
  );

  // Color counts reflect the other active filters, so a count is what you get by adding that color.
  const colorCounts = useMemo(() => {
    const base = data.products.filter((p) => matches(p, filters, "colors"));
    return Object.fromEntries(data.colors.map((c) => [c.id, base.filter((p) => p.colors.includes(c.id)).length]));
  }, [data.products, data.colors, filters, matches]);

  const sizeCount = Object.values(filters.sizes).reduce((n, k) => n + k.length, 0);
  const counts = {
    color: filters.colors.length,
    price: filters.maxPrice < data.price.max ? 1 : 0,
    availability: filters.availability.length,
    material: filters.materials.length,
    size: sizeCount,
  };
  const active = Object.values(counts).reduce((a, b) => a + b, 0);
  const clear = () => setFilters(empty);
  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const toggleSize = (group: string, key: string) =>
    setFilters((f) => ({ ...f, sizes: { ...f.sizes, [group]: toggle(f.sizes[group] ?? [], key) } }));
  const flip = (k: Key) => setOpen((o) => (o === k ? null : k));

  // The design shows 16 cards (4 columns) and 15 at 1200 (3 columns) out of 60.
  const filtered = active > 0;
  const shown = results.length;

  const sections = {
    sort: <RadioList name="sort" label="Sort by" options={data.sort} value={sort} onChange={setSort} />,
    color: (
      <ColorSelector
        colors={data.colors}
        counts={colorCounts}
        selected={filters.colors}
        onToggle={(id) => set({ colors: toggle(filters.colors, id) })}
      />
    ),
    price: (
      <PriceRange {...data.price} value={filters.maxPrice} onChange={(v) => set({ maxPrice: v })} />
    ),
    availability: (
      <CheckList
        options={data.availability}
        selected={filters.availability}
        onToggle={(id) => set({ availability: toggle(filters.availability, id) })}
      />
    ),
    material: (
      <CheckList
        strong
        options={data.materials}
        selected={filters.materials}
        onToggle={(id) => set({ materials: toggle(filters.materials, id) })}
      />
    ),
    size: (
      <div className="flex w-full flex-col gap-4">
        {data.sizes.map((g) => (
          <CheckList
            key={g.id}
            title={g.label}
            options={g.ranges.map((r) => ({ id: rangeKey(r), label: rangeLabel(r) }))}
            selected={filters.sizes[g.id] ?? []}
            onToggle={(k) => toggleSize(g.id, k)}
          />
        ))}
      </div>
    ),
  };

  const triggers: { key: Key; label: string; wide?: boolean; tight?: boolean }[] = [
    { key: "sort", label: sort === data.sort[0] ? "Featured" : sort, tight: true },
    { key: "color", label: "Color", wide: true },
    { key: "price", label: "Price" },
    { key: "availability", label: "Availability" },
    { key: "material", label: "Material" },
    { key: "size", label: "Size" },
  ];

  return (
    <>
      <div className="flex flex-col gap-10 md:gap-9">
        <div className="flex flex-col gap-4">
          <h1 className="type-page text-text-primary">{data.title}</h1>
          <p className="font-body text-xl leading-[27px] text-text-primary">{data.pieces} pieces</p>
        </div>

        <div ref={bar} className="flex flex-wrap items-center gap-6">
          {triggers.map((t) => (
            <div key={t.key} className="relative hidden lg:block">
              <FilterTrigger
                label={t.label}
                open={open === t.key}
                count={t.key === "sort" ? 0 : counts[t.key]}
                controls={`filter-${t.key}`}
                onClick={() => flip(t.key)}
              />
              {open === t.key && (
                <Panel id={`filter-${t.key}`} wide={t.wide} tight={t.tight} roomy={t.key === "price"}>
                  {sections[t.key]}
                </Panel>
              )}
            </div>
          ))}
          <FilterTrigger
            label="All filters"
            icon="filter-simple"
            count={active}
            onClick={() => {
              setOpen(null);
              setDrawer(true);
            }}
          />
          {filtered && (
            <button
              type="button"
              onClick={clear}
              className="font-body text-base leading-6 text-text-secondary underline underline-offset-4 hover:text-text-primary"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <section aria-label="Products" className="flex flex-col items-center gap-8 pt-10">
        <p className="sr-only" aria-live="polite">
          {shown} {shown === 1 ? "piece" : "pieces"} shown
        </p>
        {shown > 0 ? (
          <div className="grid w-full grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2 md:gap-y-10 lg:grid-cols-3 desk:grid-cols-4">
            {results.map((p, i) => (
              <div key={p.id} className={!filtered && !expanded && i === 15 ? "lg:max-desk:hidden" : undefined}>
                <ProductCard product={p} imageClassName="aspect-[355/310] md:aspect-[332/310]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-4 bg-listing px-6 py-16 text-center">
            <p className="type-h6 text-text-primary">No pieces match these filters</p>
            <p className="font-body text-base text-text-secondary">Try removing a filter or widening the price range.</p>
            <button
              type="button"
              onClick={clear}
              className="mt-2 min-h-12 rounded-btn bg-btn-primary px-6 font-heading text-base text-text-inverse btn-liquid"
            >
              Clear all filters
            </button>
          </div>
        )}

        {shown > 0 && (
          <div className="flex w-full max-w-[321px] flex-col items-center gap-10">
            <div className="flex flex-col items-center gap-[15px]">
              <p className="font-body text-[10px] leading-[18px] text-text-primary">
                {filtered ? (
                  <>
                    Showing {shown} of {shown} results
                  </>
                ) : (
                  <>
                    Showing{" "}
                    <span className={expanded ? "" : "lg:max-desk:hidden"}>{shown}</span>
                    {!expanded && <span className="hidden lg:max-desk:inline">{shown - 1}</span>} of {data.total} results
                  </>
                )}
              </p>
              <div className="relative h-0.5 w-[236px] rounded-full bg-[rgb(229_224_213/0.87)]">
                <div
                  className="absolute top-0 left-0 h-0.5 rounded-full bg-btn-primary"
                  style={{ width: `${Math.max(10, (filtered ? 1 : shown / data.total) * 100)}%` }}
                />
              </div>
            </div>
            {!filtered && (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="flex min-h-14 w-full items-center justify-center rounded-btn bg-btn-secondary pr-6 pl-8 type-button text-text-secondary transition-colors hover:bg-btn-accent hover:text-text-inverse active:bg-btn-primary active:text-text-inverse"
              >
                Show all
              </button>
            )}
          </div>
        )}
      </section>

      <AllFilters
        open={drawer}
        onClose={() => setDrawer(false)}
        onClear={clear}
        count={shown}
        active={active}
        sections={[
          { key: "sort", label: "Sort by", value: sort, body: sections.sort },
          { key: "color", label: "Color", count: counts.color, body: sections.color },
          { key: "price", label: "Price", count: counts.price, body: sections.price },
          { key: "availability", label: "Availability", count: counts.availability, body: sections.availability },
          { key: "material", label: "Material", count: counts.material, body: sections.material },
          { key: "size", label: "Size", count: counts.size, body: sections.size },
        ]}
      />
    </>
  );
}

// "All filters" side panel: every filter as a collapsible section, with
// "Clear all" and "Show N results" at the bottom. Phones and tablets only get this.
function AllFilters({
  open,
  onClose,
  onClear,
  count,
  active,
  sections,
}: {
  open: boolean;
  onClose: () => void;
  onClear: () => void;
  count: number;
  active: number;
  sections: { key: string; label: string; count?: number; value?: string; body: React.ReactNode }[];
}) {
  const [expanded, setExpanded] = useState<string[]>(["sort", "color"]);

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

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[rgb(47_39_34/0.32)] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="All filters"
        className={`absolute top-0 right-0 flex h-full w-full max-w-[423px] flex-col bg-white shadow-[0_4px_10.3px_rgb(130_115_103/0.27)] transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[rgb(181_170_159/0.42)] px-8 pt-6 pb-2 md:px-10">
          <h2 className="font-body text-xl leading-[27px] text-text-primary">All filters</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-12 items-center justify-center rounded-full bg-btn-secondary transition-colors hover:bg-[rgb(216_212_203/0.6)]"
          >
            <Icon name="x" size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 md:px-10">
          {sections.map((s) => {
            const on = expanded.includes(s.key);
            return (
              <div key={s.key} className="border-b-[0.7px] border-border-mild">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`all-${s.key}`}
                  onClick={() => setExpanded((e) => toggle(e, s.key))}
                  className="flex w-full items-center justify-between gap-3 py-5 text-left font-heading text-lg text-text-primary transition-colors hover:text-text-accent"
                >
                  <span className="flex items-center gap-2">
                    {s.label}
                    {!!s.count && (
                      <span className="flex h-6 min-w-6 items-center justify-center rounded-2xl bg-[#d29d47] px-2 font-body text-[10px] text-white">
                        {s.count}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    {s.value && <span className="font-body text-base text-text-secondary">{s.value}</span>}
                    <Icon name={on ? "chevron-filter-up" : "chevron-filter-down"} size={24} />
                  </span>
                </button>
                {on && (
                  <div id={`all-${s.key}`} className="-mx-4 pb-5 [&_.grid]:mx-auto [&_.grid]:max-w-[336px]">
                    <div className={s.key === "price" ? "px-4" : ""}>{s.body}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3 border-t border-[rgb(181_170_159/0.42)] px-8 py-5 md:px-10">
          <button
            type="button"
            onClick={onClear}
            disabled={!active}
            className="min-h-12 flex-1 rounded-btn border border-border-carousel bg-white px-4 font-heading text-base text-text-secondary transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] hover:text-text-primary disabled:pointer-events-none disabled:opacity-50"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 flex-[1.4] rounded-btn bg-btn-primary px-4 font-heading text-base text-text-inverse btn-liquid"
          >
            Show {count} {count === 1 ? "result" : "results"}
          </button>
        </div>
      </aside>
    </div>
  );
}
