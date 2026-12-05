"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CarouselBar, useCarousel } from "@/components/ui/Carousel";
import { Icon } from "@/components/ui/Icon";
import { Stars } from "@/components/ui/Stars";

type Review = { name: string; city: string; avatar: string; rating: number; date: string; text: string };

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
};

// Closes a dropdown on outside click or Escape.
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

// Figma "Filter Select": trigger (closed) and dropdown (open) with
// "Filter select option" rows in default, hover and selected states.
export function FilterSelect({
  options,
  value,
  onChange,
  label,
  listLabel = "Sort reviews",
  align = "left",
  className = "",
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  label?: string;
  listLabel?: string;
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  return (
    <div ref={ref} className="relative w-fit">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`field-trigger flex h-12 shrink-0 items-center gap-2 px-4 whitespace-nowrap font-body text-base leading-6 text-text-primary ${className}`}
      >
        {label ?? `Sort by: ${value}`}
        <Icon name="chevron-down-24-dark" size={24} className={`transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={listLabel}
          className={`origin-top motion-safe:animate-[dropdown-in_200ms_cubic-bezier(0.2,0.8,0.2,1)] absolute top-full ${align === "right" ? "right-0" : "left-0"} z-20 mt-2 flex w-max min-w-full flex-col rounded-xl border border-[rgb(181_170_159/0.45)] bg-white p-1.5 shadow-[0_16px_40px_rgb(47_39_34/0.12)]`}
        >
          {options.map((o) => (
            <li key={o}>
              <button
                type="button"
                role="option"
                aria-selected={o === value}
                onClick={() => {
                  onChange(o);
                  close();
                }}
                className={`field-row flex h-11 w-full items-center gap-2 rounded-lg px-3 text-left font-body text-base leading-6 whitespace-nowrap text-text-primary transition-colors active:bg-[rgb(237_209_170/0.55)] ${
                  o === value ? "bg-[rgb(237_209_170/0.4)] font-medium" : "hover:bg-[rgb(237_209_170/0.22)]"
                }`}
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Checkbox mark in the Oaklen style: soft rounded square, dark fill with a white tick when on.
function Checkmark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors duration-200 ${
        checked ? "border-btn-primary bg-btn-primary" : "border-[#6d6561] bg-white group-hover/row:border-text-primary"
      }`}
    >
      {checked && <Icon name="check-box" size={14} />}
    </span>
  );
}

// Rating filter: the trigger keeps the stars and works like the Sort by select (same field,
// hover, focus and open states). The menu drops below it with checkbox rows in the dropdown style.
function RatingFilter({
  counts,
  selected,
  onToggle,
  onClear,
}: {
  counts: Record<string, number>;
  selected: Set<string>;
  onToggle: (k: string) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const rows = ["5", "4", "3", "2", "1", "none"];
  const n = selected.size;
  return (
    <div ref={ref} className="relative w-fit">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="rating-filter-menu"
        aria-label={n ? `Filter by rating, ${n} selected` : "Filter by rating"}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "Escape") trigger.current?.focus();
        }}
        className="field-trigger flex h-12 w-[228px] items-center gap-3 px-4"
      >
        <Stars value={4.5} size={20} gap={0} className="flex-1 justify-between" />
        {n > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-btn-primary px-1.5 font-body text-xs leading-4 font-semibold text-white tabular-nums">
            {n}
          </span>
        )}
        <Icon
          name="chevron-down-24-dark"
          size={24}
          className={`transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          id="rating-filter-menu"
          role="group"
          aria-label="Ratings"
          onKeyDown={(e) => {
            if (e.key === "Escape") trigger.current?.focus();
          }}
          className="origin-top motion-safe:animate-[dropdown-in_200ms_cubic-bezier(0.2,0.8,0.2,1)] absolute top-full right-0 left-0 z-20 mt-2 flex flex-col rounded-xl border border-[rgb(181_170_159/0.45)] bg-white p-1.5 shadow-[0_16px_40px_rgb(47_39_34/0.12)]"
        >
          {rows.map((k) => {
            const on = selected.has(k);
            return (
              <button
                key={k}
                type="button"
                role="checkbox"
                aria-checked={on}
                aria-label={k === "none" ? `No rating, ${counts.none ?? 0} reviews` : `${k} stars, ${counts[k] ?? 0} reviews`}
                onClick={() => onToggle(k)}
                className={`field-row group/row flex h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-left transition-colors active:bg-[rgb(237_209_170/0.55)] ${
                  on ? "bg-[rgb(237_209_170/0.4)]" : "hover:bg-[rgb(237_209_170/0.22)]"
                }`}
              >
                <Checkmark checked={on} />
                {k === "none" ? (
                  <span className={`flex-1 font-body text-base leading-6 ${on ? "font-medium text-text-primary" : "text-text-secondary"}`}>No rating</span>
                ) : (
                  <span className="flex-1">
                    <Stars value={Number(k)} size={20} gap={4} />
                  </span>
                )}
                <span className={`font-body text-sm leading-5 tabular-nums ${on ? "font-medium text-text-primary" : "text-text-secondary"}`}>
                  {counts[k] ?? 0}
                </span>
              </button>
            );
          })}
          {n > 0 && (
            <div className="mt-1 flex justify-end border-t border-[rgb(181_170_159/0.35)] pt-1.5">
              <button
                type="button"
                onClick={onClear}
                className="field-row h-10 rounded-pill px-4 font-heading text-sm leading-5 text-text-secondary transition-colors hover:bg-[rgb(237_209_170/0.22)] hover:text-text-primary"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Figma "Testimonial"
function Testimonial({ r }: { r: Review }) {
  return (
    <article className="flex flex-col gap-5">
      <div className="flex items-center gap-[29px]">
        <span className="relative size-[72px] shrink-0 overflow-hidden rounded-full bg-btn-secondary">
          <Image src={r.avatar} alt="" fill sizes="72px" className="object-cover" />
        </span>
        <div className="flex flex-col">
          <p className="font-body text-xl leading-[27px] text-text-primary">{r.name}</p>
          <p className="font-body text-base leading-6 text-text-primary">{r.city}</p>
        </div>
      </div>
      <div className="flex items-end justify-between gap-4">
        <Stars value={r.rating} size={24} gap={6} />
        <time dateTime={r.date} className="font-body text-xl leading-[27px] text-text-primary">
          {formatDate(r.date)}
        </time>
      </div>
      <p className="font-body text-base leading-6 text-text-primary">{r.text}</p>
    </article>
  );
}

// Figma "Customer reviews": rating header, filters, testimonials and "Show more".
export function Reviews({
  average,
  count,
  sortOptions,
  ratingCounts,
  items,
}: {
  average: string;
  count: number;
  sortOptions: string[];
  ratingCounts: Record<string, number>;
  items: Review[];
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(sortOptions[0]);
  const [ratings, setRatings] = useState<Set<string>>(new Set());
  const { ref: list, state: bar, step, dragProps, dragClass } = useCarousel();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = items.filter(
      (r) =>
        (!q || `${r.name} ${r.city} ${r.text}`.toLowerCase().includes(q)) &&
        (ratings.size === 0 || ratings.has(String(Math.floor(r.rating)))),
    );
    if (sort === "Newest") out = [...out].sort((a, b) => b.date.localeCompare(a.date));
    if (sort === "Oldest") out = [...out].sort((a, b) => a.date.localeCompare(b.date));
    if (sort === "Highest rated") out = [...out].sort((a, b) => b.rating - a.rating);
    return out;
  }, [items, query, ratings, sort]);

  // Re-measure when filters change the list, and go back to the first review.
  useEffect(() => {
    list.current?.scrollTo({ left: 0 });
    dragProps.onScroll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  const toggleRating = (k: string) =>
    setRatings((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const remaining = count - items.length;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="flex scroll-mt-28 flex-col gap-8 desk:gap-9">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 id="reviews-title" className="type-h2 text-text-primary">
            Customer Reviews
          </h2>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2">
              <Icon name="star-32" size={32} />
              <span className="font-heading text-4xl leading-[48px] font-semibold text-text-primary">{average}</span>
            </span>
            <span className="font-body text-xl leading-[27px] text-text-primary">({count} reviews)</span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-5 md:flex-row md:items-center">
          <label className="search-field flex h-12 w-full items-center justify-between rounded-xl border-[0.8px] border-border-input bg-white py-2 pr-3 pl-4 md:w-[354px]">
            <span className="sr-only">Search reviews</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="min-w-0 flex-1 bg-transparent font-body text-sm leading-[18px] text-text-primary outline-none placeholder:text-placeholder"
            />
            <span className="search-icon p-1">
              <Icon name="search" size={24} tint="currentColor" />
            </span>
          </label>
          <div className="max-md:order-2">
            <FilterSelect options={sortOptions} value={sort} onChange={setSort} />
          </div>
          <div className="max-md:order-1">
            <RatingFilter counts={ratingCounts} selected={ratings} onToggle={toggleRating} onClear={() => setRatings(new Set())} />
          </div>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="font-body text-base leading-6 text-text-secondary">No reviews match these filters.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <div
            ref={list}
            {...dragProps}
            className={`${dragClass} md:cursor-auto no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-6 overflow-x-auto px-[var(--gutter)] md:mx-0 md:flex-col md:overflow-visible md:px-0 desk:grid desk:grid-cols-2 desk:gap-x-20 desk:gap-y-16`}
          >
            {shown.map((r) => (
              <div key={r.name} className="w-[85%] shrink-0 snap-start md:w-auto">
                <Testimonial r={r} />
              </div>
            ))}
          </div>
          <CarouselBar state={bar} onStep={step} label="review" className="md:hidden" />
        </div>
      )}

      {remaining > 0 && (
        <button
          type="button"
          className="flex min-h-14 w-full items-center justify-center rounded-btn border border-border-mild bg-white px-7 py-4 font-heading text-lg text-text-secondary transition-colors hover:border-btn-accent hover:bg-btn-accent hover:text-text-inverse active:border-btn-primary active:bg-btn-primary active:text-text-inverse md:w-[262px] desk:min-h-[65px] desk:border-transparent desk:bg-btn-secondary"
        >
          Show {remaining} more
        </button>
      )}
    </section>
  );
}
