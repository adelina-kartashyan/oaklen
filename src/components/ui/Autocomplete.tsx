"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";
import { FIELD_ICON } from "./TextField";

// Figma "Autocomplete" (Components page): input + dropdown panel overlay + list items.
//
// Field states: Default (search icon), Focus (1.4px dark border + 4px soft ring), Loading ("Loading…"
// and spinner), Suggestion list (chevron, panel open), Filled (value + clear X), Error, Warning, Info
// (message with icon above the field, coloured border, coloured ring on focus) and Disabled.
// List item states: Suggestion, Hover (keyboard or pointer), Selected (current value), Loading, Nothing found.
//
// Behaviour follows the WAI-ARIA combobox pattern: the panel opens on click or focus (recent and
// popular options before anything is typed), ↑/↓ move through options, Enter picks, Esc closes
// (a second Esc clears), and typing filters after a short debounce.

export type AutocompleteOption = { id: string; title: string; subtitle?: string };
export type FieldStatus = { tone: "error" | "warning" | "info"; message: string } | null;

const tones = {
  error: { text: "text-[#df3c3c]", border: "border-[#df3c3c]", ring: "shadow-[0_0_0_4px_rgb(255_217_217/0.78)]", icon: "ac-error" },
  warning: { text: "text-[#935031]", border: "border-[#c68c6d]", ring: "shadow-[0_0_0_4px_rgb(255_231_163/0.6)]", icon: "ac-warning" },
  info: { text: "text-[#298edc]", border: "border-[#4890d4]", ring: "shadow-[0_0_0_4px_rgb(218_233_244/0.65)]", icon: "ac-info" },
};

function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <strong className="font-semibold">{text.slice(i, i + query.length)}</strong>
      {text.slice(i + query.length)}
    </>
  );
}

export function Autocomplete({
  label,
  hint,
  placeholder = "Search",
  selected,
  onSelect,
  search,
  initialOptions,
  recent = [],
  onRemoveRecent,
  status,
  onBlurEmpty,
  disabled,
}: {
  label: string;
  hint?: string;
  placeholder?: string;
  /** The option currently chosen (shown as the field value, and as "Selected" in the list). */
  selected: AutocompleteOption | null;
  onSelect: (o: AutocompleteOption | null) => void;
  /** Returns matches for a query (async, like a places API). */
  search: (q: string) => Promise<AutocompleteOption[]>;
  /** Shown when the field is opened with nothing typed. */
  initialOptions: AutocompleteOption[];
  /** Recent picks, listed first with an X to remove them. */
  recent?: AutocompleteOption[];
  onRemoveRecent?: (o: AutocompleteOption) => void;
  status?: FieldStatus;
  /** Called when the person leaves the field with text that wasn't picked from the list. */
  onBlurEmpty?: (typed: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(selected ? selected.title : "");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AutocompleteOption[]>([]);
  const [active, setActive] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const req = useRef(0);

  useEffect(() => setQuery(selected ? selected.title : ""), [selected]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const typing = !!query && query !== selected?.title;
  const recentIds = new Set(recent.map((r) => r.id));
  const list: (AutocompleteOption & { recent?: boolean })[] = typing
    ? results
    : [...recent.map((r) => ({ ...r, recent: true })), ...initialOptions.filter((o) => !recentIds.has(o.id))].slice(0, 5);
  const showPanel = open && !disabled;
  const nothing = typing && !loading && results.length === 0;

  const runSearch = (q: string) => {
    clearTimeout(timer.current);
    if (!q.trim()) {
      setLoading(false);
      setResults([]);
      return;
    }
    setLoading(true);
    const n = ++req.current;
    timer.current = setTimeout(async () => {
      const r = await search(q.trim());
      if (n !== req.current) return; // a newer query is in flight
      setResults(r);
      setLoading(false);
      setActive(r.length ? 0 : -1);
    }, 350);
  };

  const pick = (o: AutocompleteOption) => {
    onSelect(o);
    setQuery(o.title);
    setOpen(false);
    setActive(-1);
  };
  const clear = () => {
    onSelect(null);
    setQuery("");
    setResults([]);
    setOpen(true);
    inputRef.current?.focus();
  };

  const tone = status ? tones[status.tone] : null;
  const border = disabled
    ? "border-[0.8px] border-[rgb(181_170_159/0.65)]"
    : tone
      ? `${focused ? "border-[1.4px]" : "border-[0.8px]"} ${tone.border} ${focused ? tone.ring : ""}`
      : focused || showPanel
        ? "border-[1.4px] border-text-accent shadow-[0_0_0_4px_rgb(237_209_170/0.55)]"
        : "border-[0.8px] border-border-input hover:border-text-secondary";

  // Right side of the field: spinner while loading, chevron with the list open, X when filled, else search.
  const right =
    loading && typing ? (
      <span role="status" className="flex shrink-0 items-center gap-3.5 font-body text-base leading-6 text-[#6d6561]">
        <span className="hidden sm:inline">Loading…</span>
        <span className="sr-only sm:hidden">Loading</span>
        <Icon name="ac-spinner" size={24} className="animate-spin [animation-duration:1.2s]" />
      </span>
    ) : showPanel && list.length > 0 ? (
      <button type="button" tabIndex={-1} aria-label="Close suggestions" onClick={() => setOpen(false)} className="shrink-0">
        <Icon name="ac-chevron" size={24} tint={FIELD_ICON} />
      </button>
    ) : query && !disabled ? (
      <button type="button" aria-label={`Clear ${label.toLowerCase()}`} onClick={clear} className="shrink-0 rounded-full hover:bg-listing">
        <Icon name="x-24" size={24} />
      </button>
    ) : (
      <Icon name={disabled ? "ac-search-disabled" : "ac-search"} size={24} tint={disabled ? undefined : FIELD_ICON} />
    );

  const optionId = (i: number) => `${id}-opt-${i}`;

  return (
    <div
      className="relative flex flex-col gap-2"
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setFocused(false);
        setOpen(false);
        if (typing) onBlurEmpty?.(query);
      }}
    >
      <label htmlFor={id} className={`font-heading text-base leading-6 tracking-[0.6px] ${disabled ? "text-[rgb(166_162_158/0.82)]" : "text-text-secondary"}`}>
        {label}
      </label>

      {status ? (
        <p id={`${id}-msg`} className={`flex items-center gap-2 font-body text-xs leading-[18px] ${tone!.text}`} role={status.tone === "error" ? "alert" : undefined}>
          <Icon name={tone!.icon} size={24} className="h-6" />
          {status.message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-msg`} className="font-body text-xs leading-[18px] text-text-secondary">
            {hint}
          </p>
        )
      )}

      <div
        onClick={() => !disabled && (inputRef.current?.focus(), setOpen(true))}
        className={`flex h-14 items-center justify-between gap-3 rounded-xl bg-white pr-4 pl-4 transition-[border-color,box-shadow] duration-200 ease-out ${border} ${
          disabled ? "cursor-not-allowed" : "cursor-text"
        }`}
      >
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-describedby={hint || status ? `${id}-msg` : undefined}
          aria-invalid={status?.tone === "error"}
          aria-activedescendant={showPanel && active >= 0 ? optionId(active) : undefined}
          value={query}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          onFocus={() => {
            setFocused(true);
            setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
            if (selected) onSelect(null);
            runSearch(e.target.value);
          }}
          onKeyDown={(e) => {
            const n = loading && typing ? 0 : list.length;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              if (n) setActive((a) => (a + 1) % n);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              if (n) setActive((a) => (a <= 0 ? n - 1 : a - 1));
            } else if (e.key === "Enter" && showPanel && active >= 0 && list[active]) {
              e.preventDefault();
              pick(list[active]);
            } else if (e.key === "Escape") {
              if (showPanel) setOpen(false);
              else clear();
            }
          }}
          className="min-w-0 flex-1 bg-transparent font-body text-base leading-6 text-text-primary outline-none placeholder:text-[#6d6561] disabled:text-[rgb(166_162_158/0.82)] disabled:placeholder:text-[rgb(166_162_158/0.82)]"
        />
        {right}
      </div>

      {showPanel && (loading && typing ? true : list.length > 0 || nothing) && (
        <div className="origin-top motion-safe:animate-[dropdown-in_200ms_cubic-bezier(0.2,0.8,0.2,1)] absolute top-full right-0 left-0 z-20 mt-2 rounded-[8px] border-[0.8px] border-btn-primary bg-white px-2.5 py-3 shadow-[0_12px_32px_rgb(47_39_34/0.12)]">
          <ul id={`${id}-list`} role="listbox" aria-label={`${label} suggestions`}>
            {loading && typing ? (
              <li role="option" aria-selected={false} aria-disabled="true" className="flex h-12 items-center rounded-md px-4 font-body text-base leading-6 text-text-primary">
                Loading...
              </li>
            ) : nothing ? (
              <li role="option" aria-selected={false} aria-disabled="true" className="flex h-12 items-center justify-between rounded-md px-4 font-body text-base leading-6 text-text-primary">
                Nothing found
                <button type="button" aria-label="Close suggestions" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
                  <Icon name="ac-x" size={24} />
                </button>
              </li>
            ) : (
              list.map((o, i) => {
                const isSel = selected?.id === o.id;
                return (
                  <li
                    key={o.id}
                    id={optionId(i)}
                    role="option"
                    aria-selected={isSel}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(o)}
                    onMouseMove={() => setActive(i)}
                    data-active={i === active}
                    data-selected={isSel}
                    className="hover-wash flex h-12 cursor-pointer items-center gap-2 rounded-[8px] px-4"
                  >
                    <span className="flex min-w-0 flex-1 items-start gap-2">
                      <span className="pt-0.5">
                        <Icon name="ac-location" size={20} className="wash-arrow" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-body text-base leading-6 text-text-primary">
                          <Highlight text={o.title} query={typing ? query.trim() : ""} />
                        </span>
                        {o.subtitle && <span className="truncate font-body text-[11px] leading-[18px] text-text-primary">{o.subtitle}</span>}
                      </span>
                    </span>
                    {o.recent && onRemoveRecent && (
                      <button
                        type="button"
                        aria-label={`Remove ${o.title} from recent`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveRecent(o);
                        }}
                        className="shrink-0 rounded-full hover:bg-[rgb(121_114_103/0.1)]"
                      >
                        <Icon name="ac-x" size={24} />
                      </button>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
