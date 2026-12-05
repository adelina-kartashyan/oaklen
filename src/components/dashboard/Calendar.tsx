"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

// Calendar (date picker), airy version: a soft 2xl card, the month in the heading font with the
// arrows grouped on the right, 40px round day cells. The picked days fill dark, the days between
// them sit on one continuous warm band, and while you choose the end date the band follows your
// pointer as a preview. Today is marked with a small gold dot. Arrow keys move by day and week,
// Page Up/Down by month, Home/End to the start or end of the week. Months slide in from their side.

const weekdays = [["Su", "Sunday"], ["Mo", "Monday"], ["Tu", "Tuesday"], ["We", "Wednesday"], ["Th", "Thursday"], ["Fr", "Friday"], ["Sa", "Saturday"]];
const monthName = (d: Date) => d.toLocaleDateString("en-US", { month: "long" });
const same = (a: Date | null | undefined, b: Date) =>
  !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const longDate = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

// The prototype's "today" sits in the orders' timeline (spring 2026).
export const prototypeToday = new Date(2026, 2, 1);

const navBtn =
  "flex size-11 items-center sm:size-9 justify-center rounded-full transition-[background-color,transform] duration-200 hover:bg-[rgb(237_209_170/0.35)] active:scale-90";

export function Calendar({
  selected,
  from,
  to,
  onPick,
  label = "Choose a date",
  className = "",
  header,
  footer,
  autoFocus,
}: {
  selected?: Date | null;
  from?: Date | null;
  to?: Date | null;
  onPick: (d: Date) => void;
  label?: string;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  /** Move focus to the picked day (or today) when the calendar opens. */
  autoFocus?: boolean;
}) {
  const start = selected ?? from ?? prototypeToday;
  const [month, setMonth] = useState(() => new Date(start.getFullYear(), start.getMonth(), 1));
  const [dir, setDir] = useState<0 | 1 | -1>(0);
  const [focus, setFocus] = useState<Date>(start);
  const [hover, setHover] = useState<Date | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const showMonth = (d: Date) => {
    const m = new Date(d.getFullYear(), d.getMonth(), 1);
    if (m.getTime() !== month.getTime()) {
      setDir(m > month ? 1 : -1);
      setMonth(m);
    }
  };
  const go = (n: 1 | -1) => {
    setDir(n);
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  };

  useEffect(() => {
    if (autoFocus) grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (from) showMonth(from);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from?.getTime()]);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(focus)}"]`)?.focus();
  }, [focus, month]);

  const lead = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  // Picking an end date: preview the band up to the hovered day.
  const end = to ?? (from && !selected && hover ? hover : null);
  const lo = from && end ? Math.min(dayKey(from), dayKey(end)) : null;
  const hi = from && end ? Math.max(dayKey(from), dayKey(end)) : null;
  const preview = !to && !!end;
  const tabDay = cells.some((c) => c && same(focus, c)) ? focus : (cells.find((c) => c && (same(selected, c) || same(from, c))) ?? cells.find(Boolean)!);

  const onKey = (e: React.KeyboardEvent, d: Date) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next: Date | null = null;
    if (e.key in step) next = addDays(d, step[e.key]);
    else if (e.key === "Home") next = addDays(d, -d.getDay());
    else if (e.key === "End") next = addDays(d, 6 - d.getDay());
    else if (e.key === "PageUp") next = new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), 28));
    else if (e.key === "PageDown") next = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28));
    if (!next) return;
    e.preventDefault();
    moved.current = true;
    setFocus(next);
    setHover(next);
    showMonth(next);
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav shadow-[0_16px_40px_rgb(47_39_34/0.12)] ${className}`}
    >
      <div className="flex flex-col gap-4 px-4 pt-5 pb-4 sm:px-5">
        {header}
        <div className="flex items-center justify-between gap-2 pl-1">
          <p key={month.getTime()} aria-live="polite" className={`font-heading text-lg leading-6 text-text-primary ${dir === 1 ? "motion-safe:animate-[drill-fwd_320ms_cubic-bezier(0.22,1,0.36,1)]" : dir === -1 ? "motion-safe:animate-[drill-back_320ms_cubic-bezier(0.22,1,0.36,1)]" : ""}`}>
            {monthName(month)} <span className="text-text-secondary">{month.getFullYear()}</span>
          </p>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Previous month" onClick={() => go(-1)} className={navBtn}>
              <Icon name="dash-cal-left" size={22} />
            </button>
            <button type="button" aria-label="Next month" onClick={() => go(1)} className={navBtn}>
              <Icon name="dash-cal-right" size={22} />
            </button>
          </div>
        </div>

        <div role="grid" aria-label={`${monthName(month)} ${month.getFullYear()}`} className="flex flex-col gap-4">
        <div role="row" className="grid grid-cols-7">
          {weekdays.map(([w, full]) => (
            <span key={w} role="columnheader" aria-label={full} className="text-center font-body text-xs leading-4 font-medium text-text-secondary">
              <abbr title={full} className="no-underline">{w}</abbr>
            </span>
          ))}
        </div>

        <div
          ref={grid}
          key={month.getTime()}
          onPointerLeave={() => setHover(null)}
          className={`flex flex-col gap-1 ${dir === 1 ? "motion-safe:animate-[drill-fwd_360ms_cubic-bezier(0.22,1,0.36,1)]" : dir === -1 ? "motion-safe:animate-[drill-back_360ms_cubic-bezier(0.22,1,0.36,1)]" : ""}`}
        >
          {weeks.map((week, w) => (
            <div key={w} role="row" className="grid grid-cols-7">
              {week.map((d, i) => {
                if (!d) return <span key={i} role="gridcell" className="h-11 sm:h-10" />;
                const k = dayKey(d);
                const picked = same(selected, d) || same(from, d) || same(to, d);
                const inRange = lo !== null && hi !== null && k > lo && k < hi;
                const edgeLo = lo !== null && hi !== null && lo !== hi && k === lo;
                const edgeHi = lo !== null && hi !== null && lo !== hi && k === hi;
                const today = same(prototypeToday, d);
                const band = preview ? "bg-[rgb(237_209_170/0.22)]" : "bg-[rgb(237_209_170/0.4)]";
                // Round the band at the ends of each week row too, so it never runs into the gutter.
                const rowL = i === 0 || d.getDate() === 1;
                const rowR = i === 6 || d.getDate() === days;
                return (
                  <span
                    key={i}
                    role="gridcell"
                    aria-selected={picked || inRange}
                    className={`relative flex h-11 items-center justify-center sm:h-10 ${
                      inRange ? `${band} ${rowL ? "rounded-l-full" : ""} ${rowR ? "rounded-r-full" : ""}` : ""
                    } ${edgeLo ? `rounded-l-full ${band}` : ""} ${edgeHi ? `rounded-r-full ${band}` : ""}`}
                  >
                    <button
                      type="button"
                      data-day={k}
                      tabIndex={same(tabDay, d) ? 0 : -1}
                      aria-label={`${longDate(d)}${edgeLo ? ", start of range" : edgeHi ? ", end of range" : inRange ? ", in range" : picked ? ", selected" : ""}`}
                      aria-pressed={picked}
                      aria-current={today ? "date" : undefined}
                      onClick={() => {
                        setFocus(d);
                        onPick(d);
                      }}
                      onPointerEnter={() => setHover(d)}
                      onKeyDown={(e) => onKey(e, d)}
                      className={`relative flex size-11 items-center justify-center rounded-full sm:size-10 font-body text-sm leading-5 tabular-nums transition-[background-color,color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 ${
                        picked
                          ? "bg-btn-primary font-medium text-text-inverse shadow-[0_4px_12px_rgb(47_39_34/0.22)]"
                          : (preview && hover && same(hover, d))
                            ? "bg-white font-medium text-text-primary shadow-[inset_0_0_0_1px_rgb(153_116_61/0.6)]"
                            : inRange
                              ? "text-text-primary hover:bg-white"
                              : `${today ? "font-semibold text-text-primary" : "text-text-secondary"} hover:bg-[rgb(237_209_170/0.35)] hover:text-text-primary`
                      }`}
                    >
                      {d.getDate()}
                      {today && !picked && <span aria-hidden="true" className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[#d29d47]" />}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        </div>
      </div>
      {footer && <div className="border-t border-[rgb(181_170_159/0.3)] px-5 py-4">{footer}</div>}
    </div>
  );
}

// mm/dd/yyyy helpers shared by the date fields.
export const fmt = (d: Date) =>
  `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;
export const parse = (s: string) => {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(+m[3], +m[1] - 1, +m[2]);
  // Reject dates that roll over, like 02/30 or 13/01.
  return d.getMonth() === +m[1] - 1 && d.getDate() === +m[2] ? d : null;
};

// Quick ranges, counted back from the prototype's today.
const presets: { label: string; range: () => [Date, Date] }[] = [
  { label: "Last 7 days", range: () => [addDays(prototypeToday, -6), prototypeToday] },
  { label: "Last 30 days", range: () => [addDays(prototypeToday, -29), prototypeToday] },
  { label: "Last 3 months", range: () => [new Date(2025, 11, 1), prototypeToday] },
  { label: "This year", range: () => [new Date(2026, 0, 1), prototypeToday] },
];

// "Date range" button with the Calendar dropping down under it: quick ranges on top, then the first
// tap sets the start and the second the end (in either order), and it closes. "Clear" resets it.
export function DateRangeButton({
  from,
  to,
  onChange,
  className,
  children,
}: {
  from: Date | null;
  to: Date | null;
  onChange: (from: Date | null, to: Date | null) => void;
  className: string;
  children: (label: string, open: boolean) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [draft, setDraft] = useState<Date | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const close = (refocus = false) => {
    setLeaving(true);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
      setDraft(null);
      if (refocus) trigger.current?.focus();
    }, 140);
  };
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const label = from && to ? `${short(from)} – ${short(to)}` : "Date range";
  const isPreset = (r: [Date, Date]) => !!from && !!to && same(from, r[0]) && same(to, r[1]);
  const [typed, setTyped] = useState({ from: "", to: "" });
  useEffect(() => {
    if (open) setTyped({ from: from ? fmt(from) : "", to: to ? fmt(to) : "" });
  }, [open, from, to]);
  const commitTyped = (next: { from: string; to: string }) => {
    const a = parse(next.from);
    const b = parse(next.to);
    if (a && b) onChange(a <= b ? a : b, a <= b ? b : a);
    else if (a) setDraft(a);
  };
  const badFrom = typed.from.length === 10 && !parse(typed.from);
  const badTo = typed.to.length === 10 && !parse(typed.to);

  return (
    <div ref={ref} className="relative">
      <button ref={trigger} type="button" aria-expanded={open} aria-haspopup="dialog" onClick={() => (open ? close() : setOpen(true))} className={`${className} w-full`}>
        {children(label, open)}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Choose a date range"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget !== trigger.current && e.relatedTarget) close();
          }}
          className={`absolute top-[calc(100%+10px)] left-0 z-30 origin-top-left ${
            leaving ? "motion-safe:animate-[menu-out_140ms_ease-in_forwards]" : "motion-safe:animate-[menu-pop_320ms_cubic-bezier(0.34,1.4,0.64,1)]"
          }`}
        >
          <Calendar
            autoFocus
            label="Choose a date range"
            header={
              <div className="grid grid-cols-2 gap-3">
                {(["from", "to"] as const).map((k) => {
                  const bad = k === "from" ? badFrom : badTo;
                  return (
                    <label key={k} className="flex flex-col gap-1">
                      <span className="font-body text-xs font-medium text-text-secondary">{k === "from" ? "From" : "To"}</span>
                      <input
                        inputMode="numeric"
                        placeholder="mm/dd/yyyy"
                        maxLength={10}
                        value={typed[k]}
                        aria-invalid={bad}
                        aria-describedby={bad ? "dr-err" : undefined}
                        onChange={(e) => {
                          const v = e.target.value.replace(/[^\d/]/g, "");
                          const next = { ...typed, [k]: v };
                          setTyped(next);
                          if (v.length === 10) commitTyped(next);
                        }}
                        onKeyDown={(e) => e.key === "Enter" && commitTyped(typed)}
                        className={`h-10 w-full min-w-0 rounded-xl border bg-white px-3 font-body text-sm text-text-primary tabular-nums outline-none transition-[border-color,box-shadow] placeholder:text-[rgb(93_80_71/0.6)] focus:border-text-accent focus:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)] ${
                          bad ? "border-[#df3c3c]" : "border-[rgb(181_170_159/0.7)] hover:border-text-secondary"
                        }`}
                      />
                    </label>
                  );
                })}
                {(badFrom || badTo) && (
                  <p id="dr-err" role="alert" className="col-span-2 font-body text-xs text-[#b42828]">
                    Enter a real date as mm/dd/yyyy.
                  </p>
                )}
              </div>
            }
            from={draft ?? from}
            to={draft ? null : to}
            onPick={(d) => {
              if (!draft) setDraft(d);
              else {
                const [a, b] = d < draft ? [d, draft] : [draft, d];
                onChange(a, b);
                window.setTimeout(() => close(true), 220);
              }
            }}
            footer={
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {presets.map((p) => {
                    const on = isPreset(p.range());
                    return (
                      <button
                        key={p.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          const [a, b] = p.range();
                          onChange(a, b);
                          window.setTimeout(() => close(true), 160);
                        }}
                        className={`h-8 rounded-full px-3 font-body text-[13px] font-medium transition-colors ${
                          on ? "bg-btn-primary text-text-inverse" : "bg-[rgb(121_114_103/0.07)] text-text-primary hover:bg-[rgb(237_209_170/0.4)]"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex min-h-8 items-center justify-between gap-3">
                  <p aria-live="polite" className="font-body text-[13px] leading-5 text-text-secondary">
                    {draft ? (
                      <>
                        <span className="font-medium text-text-primary">{short(draft)}</span> to … pick the end date
                      </>
                    ) : from && to ? (
                      <>
                        <span className="font-medium text-text-primary">{short(from)}</span> to <span className="font-medium text-text-primary">{short(to)}</span>
                      </>
                    ) : (
                      "Pick a start date"
                    )}
                  </p>
                  {(from || to || draft) && (
                    <button
                      type="button"
                      onClick={() => {
                        onChange(null, null);
                        close(true);
                      }}
                      className="h-8 rounded-full px-3 font-body text-[13px] font-medium text-text-primary transition-colors hover:bg-[rgb(237_209_170/0.35)]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            }
          />
        </div>
      )}
    </div>
  );
}
