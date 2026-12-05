"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

// Dashboard search pill with all its states:
// default · hover (darker edge, warmer fill) · focus (white fill, gold edge and glow, gold icon) ·
// filled (a clear button pops in) · suggestions while typing (matches in bold) · empty result.
// When the field is focused and empty it offers recent searches.

export type Suggestion = { label: string; hint?: string; href?: string; img?: string };

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  id,
  big,
  recent = [],
  suggest,
  className = "",
}: {
  value?: string;
  onChange?: (v: string) => void;
  placeholder: string;
  label: string;
  id?: string;
  big?: boolean;
  recent?: string[];
  suggest?: (q: string) => Suggestion[];
  className?: string;
}) {
  const [own, setOwn] = useState("");
  const q = value ?? own;
  const set = (v: string) => (onChange ? onChange(v) : setOwn(v));
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  const term = q.trim();
  const items: Suggestion[] = term
    ? (suggest?.(term) ?? [])
    : recent.map((r) => ({ label: r, hint: "Recent" }));
  const open = focused && (term ? !!suggest : items.length > 0);

  useEffect(() => setActive(-1), [term]);
  useEffect(() => {
    if (!focused) return;
    const off = (e: PointerEvent) =>
      !wrap.current?.contains(e.target as Node) && setFocused(false);
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [focused]);

  const pick = (s: Suggestion) => {
    set(s.label);
    setFocused(false);
    input.current?.blur();
  };

  return (
    <div ref={wrap} id={id} className={`relative scroll-mt-24 ${className}`}>
      <label
        className={`group/s flex items-center rounded-pill border-[0.8px] transition-[background-color,border-color,box-shadow] duration-300 ${
          big ? "h-11 pr-3 pl-6 lg:h-14 lg:pl-[30px]" : "h-[42px] pr-2 pl-4 md:h-12"
        } ${
          focused
            ? "border-[#d29d47] bg-nav shadow-[0_0_0_4px_rgb(210_157_71/0.16),0_6px_18px_rgb(130_115_103/0.12)]"
            : q
              ? "border-text-secondary bg-white hover:bg-white"
              : "border-border-input bg-white hover:border-text-primary"
        }`}
      >
        <span className="sr-only">{label}</span>
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={q}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            set(e.target.value);
            setFocused(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (q) set("");
              else input.current?.blur();
              setFocused(false);
            } else if (e.key === "ArrowDown" && items.length) {
              e.preventDefault();
              setActive((i) => (i + 1) % items.length);
            } else if (e.key === "ArrowUp" && items.length) {
              e.preventDefault();
              setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
            } else if (e.key === "Enter" && active >= 0 && items[active]) {
              e.preventDefault();
              pick(items[active]);
            }
          }}
          className={`min-w-0 flex-1 bg-transparent font-body text-sm text-text-primary caret-[#d29d47] outline-none placeholder:text-placeholder placeholder:transition-opacity focus:placeholder:opacity-60 [&::-webkit-search-cancel-button]:hidden ${big ? "lg:text-base" : ""}`}
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              set("");
              input.current?.focus();
            }}
            className="mr-1 flex size-7 shrink-0 animate-[pop-in_250ms_cubic-bezier(0.34,1.56,0.64,1)] items-center justify-center rounded-full text-text-secondary transition-[background-color,color,transform] duration-200 hover:rotate-90 hover:bg-[rgb(237_209_170/0.5)] hover:text-text-primary active:scale-75"
          >
            <Icon name="dash-x20" size={18} tint="currentColor" />
          </button>
        )}
        <span
          className={`flex shrink-0 transition-[color,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            focused ? "scale-110 text-text-primary" : "text-text-primary group-hover/s:scale-105"
          }`}
        >
          <Icon
            name={big ? "dash-search32" : "dash-search24"}
            size={big ? 32 : 24}
            tint="currentColor"
            className={big ? "size-7 lg:size-8" : ""}
          />
        </span>
      </label>

      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={term ? "Suggestions" : "Recent searches"}
          className="menu-stagger absolute inset-x-0 top-[calc(100%+8px)] z-40 origin-top animate-[menu-pop_280ms_cubic-bezier(0.34,1.4,0.64,1)] overflow-hidden rounded-2xl border border-border-mild bg-nav p-2 shadow-[0_16px_36px_rgb(47_39_34/0.16)]"
        >
          {!term && (
            <p className="px-3 pt-1 pb-2 font-body text-xs tracking-[0.4px] text-text-secondary uppercase">
              Recent searches
            </p>
          )}
          {items.map((s, i) => {
            const body = (
              <>
                {s.img ? (
                  <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-listing">
                    <img src={s.img} alt="" className="size-full object-contain" />
                  </span>
                ) : (
                  <Icon
                    name="dash-search24"
                    size={20}
                    tint="rgb(93 80 71 / 0.6)"
                    className="shrink-0"
                  />
                )}
                <span className="wash-arrow min-w-0 flex-1 truncate">
                  <Highlight text={s.label} term={term} />
                </span>
                {s.hint && (
                  <span className="shrink-0 font-body text-xs text-text-secondary">{s.hint}</span>
                )}
              </>
            );
            const cls =
              "hover-wash flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-body text-sm text-text-primary";
            return s.href ? (
              <Link
                key={s.label}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={active === i}
                data-active={active === i ? "true" : undefined}
                href={s.href}
                onClick={() => setFocused(false)}
                className={cls}
              >
                {body}
              </Link>
            ) : (
              <button
                key={s.label}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={active === i}
                data-active={active === i ? "true" : undefined}
                type="button"
                onClick={() => pick(s)}
                className={cls}
              >
                {body}
              </button>
            );
          })}
          {term && items.length === 0 && (
            <div className="flex flex-col items-center gap-1 px-4 py-6 text-center">
              <p className="font-heading text-base text-text-primary">
                Nothing found for “{term}”
              </p>
              <p className="font-body text-xs text-text-secondary">
                Check the spelling or try an order number.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Highlight({ text, term }: { text: string; term: string }) {
  if (!term) return <>{text}</>;
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <strong className="font-semibold text-text-primary">{text.slice(i, i + term.length)}</strong>
      {text.slice(i + term.length)}
    </>
  );
}
