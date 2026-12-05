"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { Collapse } from "@/components/ui/Collapse";
import { Icon } from "@/components/ui/Icon";
import { aiAnswers, aiChips, careQuestions, categories, commonQuestions, nestedGroups, popular, suggestFor, topics, trust, type Qa, type Topic } from "./helpData";
import { btn } from "@/components/ui/buttons";
import { cardLift } from "@/components/dashboard/cardKit";
import { ChatLauncher } from "@/components/layout/ChatPanel";

// Figma "Button/UI" Type=Accent: default #99743d, hover #d29d47, press #99743d (with a small squeeze),
// disabled rgba(121,114,103,.13) with a muted label and icon. Plus the gold outline button on dark banners.
export const accentBtn = btn("accent", "lg");

// Figma "Suggestion chips" (rounded, no icon): #fffefc, 0.7px mild border, 40px radius. Hover: subtle warm fill.
const chipCls =
  "inline-flex h-10 items-center rounded-full border border-[rgb(181_170_159/0.55)] bg-white px-4 font-body text-sm text-text-primary transition-[background-color,border-color,transform] duration-200 hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] motion-safe:active:scale-[0.97] outline-none focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)]";

export function Chip({ label, href, onClick }: { label: string; href?: string; onClick?: () => void }) {
  if (href)
    return (
      <a href={href} className={chipCls}>
        {label}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={chipCls}>
      {label}
    </button>
  );
}

const scrollTo = (id: string, focus?: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
  if (focus) setTimeout(() => (document.getElementById(focus) as HTMLElement | null)?.focus({ preventScroll: true }), 450);
};

// Hero search: 60px pill on desktop (48px on the phone) with the 32px search icon on the right.
export function HelpSearch() {
  const [q, setQ] = useState("");
  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          scrollTo("faq");
        }}
        className="search-field flex h-12 items-center gap-2 rounded-full border-[0.8px] border-border-input bg-white pr-3 pl-5 md:h-14 md:pl-6"
      >
        <label htmlFor="help-search" className="sr-only">
          Search help
        </label>
        <input
          id="help-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for assembly, returns, care, shipping..."
          className="min-w-0 flex-1 bg-transparent font-body text-base leading-6 text-text-primary outline-none placeholder:text-placeholder"
        />
        <button type="submit" aria-label="Search" className="search-icon flex shrink-0 items-center justify-center rounded-full p-1 hover:bg-[rgb(121_114_103/0.1)]">
          <Icon name="help-search32" size={32} tint="currentColor" className="max-md:size-6" />
        </button>
      </form>
      <div className="flex flex-wrap items-center gap-3 md:gap-2">
        <span className="mr-1 hidden font-body text-base text-text-secondary md:inline">Popular:</span>
        {popular.map((p) => (
          <Chip key={p.label} label={p.label} href={p.href} />
        ))}
      </div>
    </div>
  );
}

// Figma "card trust": 4px radius, #fffefc, 1px mild border, 56px tinted icon tile with an arrow.
export function TrustCards() {
  return (
    <section aria-label="Why customers trust us" className="flex flex-col gap-4 md:block">
      <h2 className="type-h2 text-text-primary md:sr-only">Trusted by 50,000+ customers</h2>
      <ul className="grid grid-cols-1 gap-2.5 md:gap-2 lg:grid-cols-3">
        {trust.map((t) => (
          <li
            key={t.title}
            className="flex items-center gap-4 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav px-6 py-6 desk:gap-5 desk:px-7"
          >
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${t.tile}`}>
              <Icon name={t.icon} size={24} />
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-heading text-xl leading-7 text-text-primary">{t.title}</span>
                {t.stars && (
                  <span className="flex gap-1 md:gap-2" role="img" aria-label="5 stars">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Icon key={i} name="help-star20" size={20} />
                    ))}
                  </span>
                )}
              </span>
              <span className="font-body text-sm leading-5 text-text-secondary">{t.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Figma "Track order banner": dark #2f2722 panel. Desktop: text left with a divider, field + Track right.
// Phone: stacked card with a full-width field and button. The field has default, hover, focus, error and
// success states; a valid 8-digit number shows a mock delivery status.
export function TrackOrder() {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "error" | "found">("idle");
  const digits = value.replace(/\D/g, "");
  const eta = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  })();

  return (
    <section
      id="track"
      aria-labelledby="track-title"
      className="scroll-mt-28 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-nav px-6 py-8 md:p-10 lg:flex lg:items-center lg:px-12"
    >
      <div className="flex flex-col gap-2 border-b border-[rgb(181_170_159/0.35)] pb-6 lg:w-[42%] lg:shrink-0 lg:border-r lg:border-b-0 lg:pr-10 lg:pb-0">
        <h2 id="track-title" className="font-heading text-[28px] leading-9 text-text-primary">
          Track your order
        </h2>
        <p className="font-body text-base leading-6 text-text-secondary md:text-lg">
          Enter your order number and email to track delivery status and estimated arrival.
        </p>
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setState(digits.length === 8 ? "found" : "error");
        }}
        className="flex flex-1 flex-col gap-3 pt-6 lg:pt-0 lg:pl-10"
      >
        <div className="flex flex-col gap-4 md:flex-row md:gap-3">
          <label htmlFor="track-input" className="sr-only">
            Order number
          </label>
          <input
            id="track-input"
            inputMode="numeric"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/[^\d\s-]/g, "").slice(0, 12));
              if (state !== "idle") setState("idle");
            }}
            placeholder="e.g. 12345678"
            aria-invalid={state === "error"}
            aria-describedby="track-msg"
            className={`h-12 w-full min-w-0 rounded-xl border-[0.8px] bg-white px-5 font-body text-base text-text-primary outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-placeholder md:flex-1 ${
              state === "error"
                ? "border-[#df3c3c] shadow-[inset_0_0_0_1.2px_#df3c3c,0_0_0_4px_rgb(255_217_217/0.78)]"
                : state === "found"
                  ? "border-[#10654d] shadow-[0_0_0_4px_rgb(185_228_198/0.5)]"
                  : "border-border-input hover:border-text-secondary focus:border-text-accent focus:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]"
            }`}
          />
          <button type="submit" disabled={!digits} className={`${btn("primary", "md")} md:w-[140px]`}>
            Track
          </button>
        </div>
        <p id="track-msg" aria-live="polite" className="font-body text-sm leading-6 text-text-secondary">
          {state === "error" ? (
            <span className="text-[#b42828]">Enter the 8-digit number from your confirmation email.</span>
          ) : state === "found" ? (
            <span className="text-[#10654d]">
              Order <span className="font-semibold">#{digits}</span> is on its way. Estimated arrival {eta}.
            </span>
          ) : (
            <>
              Don&rsquo;t have your order number? Find it in your{" "}
              <a href="#" className="link-draw text-text-primary">
                confirmation email
              </a>
            </>
          )}
        </p>
      </form>
    </section>
  );
}

// Figma "card-browse" large: 4px radius, 225px image, overline / title / description.
// Hover and pressed: gold #99743d border with the raised shadow; the image eases in slightly.
export function TopicCards() {
  return (
    <section id="topics" aria-labelledby="topics-title" className="flex scroll-mt-28 flex-col gap-2.5 md:gap-6 desk:gap-8">
      <h2 id="topics-title" className="type-h2 text-text-primary">
        Most visited topics
      </h2>

      {/* Phone: card-browse small, a list with icon tile, overline, two lines and an arrow. */}
      <ul className="flex flex-col gap-2.5 md:hidden">
        {topics.map((t) => (
          <li key={t.title}>
            <a
              href="#"
              className="group flex items-center gap-4 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav p-3 transition-colors duration-200 hover:bg-[rgb(237_209_170/0.22)]"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.32)]">
                <Icon name={t.mobile.icon} size={24} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-heading text-base leading-5 text-text-primary">{t.mobileOverline ?? t.overline}</span>
                <span className="font-body text-sm leading-5 text-text-secondary">{t.mobile.text}</span>
                <span className="font-body text-sm leading-5 text-text-secondary">
                  <span className="text-[#10654d]">✔</span> {t.mobile.check}
                </span>
              </span>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:translate-x-1">
                <Icon name="help-m-arrow" size={24} />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <ul className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4">
        {topics.map((t) => (
          <li key={t.title}>
            <a
              href="#"
              className={`group flex h-full flex-col gap-4 overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav pb-6 ${cardLift}`}
            >
              <span className="relative block h-[200px] overflow-hidden lg:h-[180px] desk:h-[225px]">
                <img
                  src={t.image}
                  alt=""
                  className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.04] group-active:-translate-y-1"
                />
                {t.video && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <img src="/icons/help-play.svg" alt="Play video" width={64} height={64} className="transition-transform duration-300 group-hover:scale-110" />
                  </span>
                )}
              </span>
              <span className="flex flex-col gap-0.5 px-6">
                <span className="font-body text-sm text-text-accent">{t.overline.charAt(0) + t.overline.slice(1).toLowerCase()}</span>
                <span className="mt-1 font-heading text-xl leading-7 font-medium text-text-primary">{t.title}</span>
                <span className="font-body text-base leading-6 text-text-secondary">{t.text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Figma "AI assistance": title + AI-Assisted badge, "80% answered" note, the ask field, Ask button and
// suggested questions. Picking a chip fills the field; Ask shows a short answer for the known topics.
export function AiAssist() {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<{ q: string; a: string } | null>(null);
  const [thinking, setThinking] = useState(false);
  const [more, setMore] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return input.current?.focus();
    const hit = aiAnswers.find(([re]) => re.test(t));
    // A short "thinking" pause so the answer card shows its loading state first.
    setThinking(true);
    setAnswer({ q: t, a: "" });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setThinking(false);
      setAnswer({ q: t, a: hit ? hit[1] : "I couldn’t find a quick answer for that. Our team replies in under 2 hours, use Contact us below and we’ll pick it up." });
    }, 900);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  // The phone shows three suggestions plus "Show more" (390 frame order).
  const phoneChips = [aiChips[2], aiChips[1], aiChips[0]];

  const [vote, setVote] = useState<"up" | "down" | null>(null);

  return (
    <section
      id="ask"
      aria-labelledby="ai-title"
      aria-describedby="ai-about"
      className="scroll-mt-28 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-[linear-gradient(135deg,rgb(237_209_170/0.22),rgb(255_254_252)_55%)] p-6 md:p-10"
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-btn-primary">
            <Icon name="help-ai-sparkle24" size={24} tint="#fffefc" />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="ai-title" className="font-heading text-[26px] leading-8 text-text-primary md:text-[28px] md:leading-9">
                Ask our AI assistant
              </h2>
              <span className="inline-flex items-center rounded-full bg-[rgb(237_209_170/0.45)] px-3 py-1 font-body text-xs font-medium text-text-primary">AI-assisted</span>
            </div>
            <p id="ai-about" className="max-w-[640px] font-body text-base leading-6 text-text-secondary">
              Instant answers from our help articles and policies, any time of day. It answers about 8 in 10 questions on the spot. It can make mistakes, so a person is always one click away.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
          className="flex flex-col gap-2"
        >
          <label htmlFor="ai-input" className="font-body text-sm font-medium text-text-primary">
            Your question
          </label>
          <div className="flex flex-col gap-3 md:flex-row md:gap-2">
            <AskField q={q} setQ={setQ} inputRef={input} onPick={(s) => (setQ(s), ask(s))} />
            <button type="submit" className={`${btn("primary", "md")} md:w-[120px]`}>
              Ask
            </button>
          </div>
          <p id="ai-hint" className="font-body text-sm text-text-secondary">
            Press Enter to ask. Use the up and down arrow keys to choose a suggestion.
          </p>
        </form>

        <Collapse open={!!answer}>
          {answer && (
            <div role="status" aria-busy={thinking} className="flex flex-col gap-3 rounded-2xl border border-[rgb(181_170_159/0.45)] bg-white p-5">
              <p className="flex items-center gap-2 font-body text-sm text-text-secondary">
                <Icon name={thinking ? "help-ai-loading" : "help-ai-sparkle24"} size={18} className={thinking ? "motion-safe:animate-[ai-pulse_1.2s_ease-in-out_infinite]" : ""} />
                {thinking ? "Finding an answer…" : "AI answer"}
                <span aria-hidden="true">·</span>
                <span className="truncate">You asked: {answer.q}</span>
              </p>
              {thinking ? (
                <span className="flex flex-col gap-2" aria-hidden="true">
                  <span className="ai-skeleton h-[18px] w-[min(520px,90%)] rounded-full" />
                  <span className="ai-skeleton h-[18px] w-[min(380px,70%)] rounded-full" />
                </span>
              ) : (
                <>
                  <p className="font-body text-base leading-7 text-text-primary motion-safe:animate-[added-in_420ms_cubic-bezier(0.2,0.8,0.2,1)]">{answer.a}</p>
                  <div className="flex flex-wrap items-center gap-2 border-t border-[rgb(181_170_159/0.35)] pt-3">
                    <span className="mr-1 font-body text-sm text-text-secondary">{vote ? "Thanks for telling us." : "Was this helpful?"}</span>
                    {!vote && (
                      <>
                        <button type="button" onClick={() => setVote("up")} className={btn("secondary", "sm")}>
                          Yes
                        </button>
                        <button type="button" onClick={() => setVote("down")} className={btn("secondary", "sm")}>
                          No
                        </button>
                      </>
                    )}
                    <ChatLauncher icon={false} label="Talk to a person" className={`${btn("quiet", "sm")} ml-auto`} />
                  </div>
                </>
              )}
            </div>
          )}
        </Collapse>

        <div className="flex flex-col gap-2">
          <p id="ai-try" className="font-body text-sm text-text-secondary">
            Try asking
          </p>
          <ul aria-labelledby="ai-try" className="flex flex-wrap gap-2">
            {(more ? aiChips : phoneChips).map((c) => (
              <li key={c}>
                <Chip label={c} onClick={() => (setQ(c), setVote(null), ask(c))} />
              </li>
            ))}
            {!more && (
              <li>
                <Chip label="More questions" onClick={() => setMore(true)} />
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Bold the words of the suggestion that match what was typed.
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        words.includes(part.toLowerCase()) ? (
          <mark key={i} className="bg-transparent font-semibold text-text-primary">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

const topicOf = (s: string) => {
  const t = s.toLowerCase();
  if (/return|refund|exchange/.test(t)) return "Returns";
  if (/deliver|ship|track|arriv/.test(t)) return "Delivery";
  if (/warrant|damage|repair/.test(t)) return "Warranty";
  if (/assembl|instruction|tool/.test(t)) return "Assembly";
  if (/clean|care|fabric|wood|stain/.test(t)) return "Care";
  if (/order|cancel|change|pay/.test(t)) return "Orders";
  return "Help";
};

// Figma "Ai assited": the ask field opens a menu under it. While a query is being matched it shows
// "Loading results..." with shimmering placeholder rows and "View search history"; then "AI suggestions"
// with up to five questions (hover / keyboard-active row tinted) and "Browse all help topics".
function AskField({
  q,
  setQ,
  inputRef,
  onPick,
}: {
  q: string;
  setQ: (v: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onPick: (s: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = (v: string) => {
    setOpen(true);
    setLoading(true);
    setActive(-1);
    clearTimeout(t.current);
    t.current = setTimeout(() => {
      setList(suggestFor(v));
      setLoading(false);
    }, 650);
  };
  useEffect(() => {
    const onDown = (e: PointerEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      clearTimeout(t.current);
    };
  }, []);
  const pick = (s: string) => {
    setOpen(false);
    onPick(s);
  };

  return (
    <div ref={wrap} className="relative md:flex-1">
      <div className="flex h-12 items-center gap-3 rounded-xl border-[0.8px] border-border-input bg-white px-4 transition-[border-color,box-shadow] duration-200 hover:border-text-secondary focus-within:border-text-accent focus-within:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]">
        <Icon name="help-ai-sparkle24" size={20} />
        <input
          ref={inputRef}
          id="ai-input"
          role="combobox"
          aria-expanded={open}
          aria-controls="ai-menu"
          aria-autocomplete="list"
          aria-describedby="ai-hint"
          aria-activedescendant={open && !loading && active >= 0 ? `ai-opt-${active}` : undefined}
          autoComplete="off"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            load(e.target.value);
          }}
          onFocus={() => !open && load(q)}
          onKeyDown={(e) => {
            if (e.key === "Escape") return setOpen(false);
            if (!open || loading) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const n = list.length;
              setActive((a) => (e.key === "ArrowDown" ? (a + 1) % n : (a - 1 + n) % n));
            } else if (e.key === "Enter" && active >= 0) {
              e.preventDefault();
              pick(list[active]);
            }
          }}
          placeholder="For example: how do I clean a linen sofa?"
          className="min-w-0 flex-1 bg-transparent font-body text-base leading-6 text-text-primary outline-none placeholder:text-placeholder"
        />
      </div>

      <div
        id="ai-menu"
        className={`absolute inset-x-0 top-full z-20 mt-2 origin-top overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.45)] bg-white shadow-[0_16px_40px_rgb(47_39_34/0.12)] transition-[opacity,transform] duration-200 ease-out ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between gap-3 bg-[linear-gradient(90deg,rgb(237_209_170/0.3),transparent)] px-4 py-3">
          <p className="flex items-center gap-2 font-body text-sm font-medium text-text-primary">
            <span className="flex size-6 items-center justify-center rounded-full bg-btn-primary">
              <Icon name="help-ai-sparkle24" size={14} tint="#fffefc" className={loading ? "motion-safe:animate-[ai-pulse_1.2s_ease-in-out_infinite]" : ""} />
            </span>
            {loading ? "Looking for answers…" : q.trim() ? "Suggested questions" : "Popular questions"}
          </p>
          <span className="font-body text-xs text-text-secondary">AI-assisted</span>
        </div>
        {/* Screen readers hear how many suggestions there are, once they've loaded. */}
        <p className="sr-only" aria-live="polite">
          {open && !loading ? `${list.length} suggestions. Use the up and down arrow keys to choose.` : ""}
        </p>
        {loading ? (
          <ul aria-hidden="true" className="flex flex-col gap-1 p-2">
            {[72, 58, 66].map((w, i) => (
              <li key={i} className="flex h-12 items-center gap-3 rounded-xl px-3">
                <span className="ai-skeleton size-5 rounded-full" style={{ animationDelay: `${i * 90}ms` }} />
                <span className="ai-skeleton h-3.5 rounded-full" style={{ width: `${w}%`, animationDelay: `${i * 90}ms` }} />
              </li>
            ))}
          </ul>
        ) : (
          <ul role="listbox" aria-label="Suggested questions" className="flex flex-col gap-0.5 p-2">
            {list.map((s, i) => {
              const on = active === i;
              return (
                <li
                  key={s}
                  id={`ai-opt-${i}`}
                  role="option"
                  aria-selected={on}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(s);
                  }}
                  className={`relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 font-body text-base leading-6 text-text-primary transition-colors duration-150 motion-safe:animate-[ai-row-in_320ms_cubic-bezier(0.2,0.8,0.2,1)_both] ${
                    on ? "bg-[rgb(237_209_170/0.35)]" : ""
                  }`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span aria-hidden="true" className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-text-accent transition-opacity ${on ? "opacity-100" : "opacity-0"}`} />
                  <Icon name="help-ai-search20" size={18} />
                  <span className="min-w-0 flex-1">
                    <Highlight text={s} query={q} />
                  </span>
                  <span className="hidden shrink-0 rounded-full bg-[rgb(121_114_103/0.08)] px-2.5 py-0.5 font-body text-xs text-text-secondary sm:inline">{topicOf(s)}</span>
                  <kbd aria-hidden="true" className={`hidden shrink-0 rounded-md border border-[rgb(181_170_159/0.55)] px-1.5 font-body text-xs text-text-secondary md:inline ${on ? "visible" : "invisible"}`}>
                    Enter
                  </kbd>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-[rgb(181_170_159/0.35)] px-4 py-3">
          <a href="#topics" onClick={() => setOpen(false)} className="link-draw font-body text-sm font-medium text-text-primary">
            Browse all help topics
          </a>
          <span aria-hidden="true" className="hidden font-body text-xs text-text-secondary md:inline">
            ↑ ↓ to move · Enter to choose · Esc to close
          </span>
        </div>
      </div>
    </div>
  );
}

// Figma "Revealing information" accordion: closed, hover (gold question), open (tinted panel, gold
// question, gold disclosure button with the plus turned into an x).
function QaItem({ qa, open, onToggle, id }: { qa: Qa; open: boolean; onToggle: () => void; id: string }) {
  // Becomes true once the open state changes after mount, so the pop doesn't play on page load.
  const [touched, setTouched] = useState(false);
  const first = useRef(open);
  useEffect(() => {
    if (open !== first.current) setTouched(true);
  }, [open]);
  return (
    <div className="border-b border-[rgb(181_170_159/0.35)]">
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-btn`}
          onClick={onToggle}
          className={`field-row group flex w-full items-center justify-between gap-4 rounded-xl px-3 text-left transition-colors duration-300 active:bg-[rgb(237_209_170/0.45)] ${open ? "bg-[rgb(237_209_170/0.32)]" : "hover:bg-[rgb(237_209_170/0.22)]"}`}
        >
          <span className={`flex-1 py-5 font-body text-lg leading-[27px] text-text-primary md:text-xl ${open ? "font-medium" : ""}`}>{qa.q}</span>
          {/* The plus spins round on a springy curve until it lands as an x (and spins back when closing),
              while the button squashes and pops. The pop only plays after a click, not on page load. */}
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color] duration-300 ${
              open ? "border-btn-primary bg-btn-primary" : "border-[rgb(181_170_159/0.55)] bg-white group-hover:border-text-primary"
            } ${touched ? (open ? "motion-safe:animate-[plus-pop-open_560ms_cubic-bezier(0.2,0.8,0.2,1)]" : "motion-safe:animate-[plus-pop-close_560ms_cubic-bezier(0.2,0.8,0.2,1)]") : ""}`}
          >
            <span
              className={`block transition-transform duration-[650ms] ease-[cubic-bezier(0.34,1.7,0.5,1)] motion-reduce:duration-0 ${open ? "rotate-[225deg]" : "rotate-0"}`}
            >
              <Icon name="help-plus20" size={18} tint={open ? "#ffffff" : "#2f2722"} />
            </span>
          </span>
        </button>
      </h4>
      <Collapse open={open} id={`${id}-panel`} className="px-3 pt-4 pb-5">
        <p role="region" aria-labelledby={`${id}-btn`} className="font-body text-base leading-6 text-text-secondary md:pr-12">
          {qa.a}
        </p>
      </Collapse>
    </div>
  );
}

function QaList({ items, prefix, first }: { items: Qa[]; prefix: string; first?: boolean }) {
  const [open, setOpen] = useState<number | null>(first ? 0 : null);
  return (
    <div className="flex flex-col">
      {items.map((qa, i) => (
        <QaItem key={qa.q} qa={qa} id={`${prefix}-${i}`} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
      ))}
    </div>
  );
}

function QaColumn({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 lg:gap-10">
      <div className="flex flex-col gap-1 pl-3">
        <h3 className="font-heading text-[28px] leading-9 text-text-primary desk:text-[32px]">{title}</h3>
        <p className="font-body text-lg leading-6 text-text-secondary">{text}</p>
      </div>
      {children}
    </div>
  );
}

// Phone "accordion-nested": a bordered category row (icon tile, title, subtitle, chevron) that opens
// onto that category's questions.
function NestedGroup({ g, i }: { g: (typeof nestedGroups)[number]; i: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`rounded-2xl border border-[rgb(181_170_159/0.45)] transition-[background-color,box-shadow] duration-300 ${open ? "bg-white shadow-[0_14px_36px_rgb(47_39_34/0.08)]" : "bg-nav"}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`nested-${i}`}
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-center gap-4 rounded-2xl p-3 text-left transition-colors duration-200 hover:bg-[rgb(237_209_170/0.22)]"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.32)]">
          <Icon name={g.icon} size={24} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-heading text-base leading-5 text-text-primary">{g.title.charAt(0) + g.title.slice(1).toLowerCase()}</span>
          <span className="font-body text-sm leading-5 text-text-secondary">{g.text}</span>
        </span>
        <span className={`flex size-10 shrink-0 items-center justify-center transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
          <Icon name="help-m-chev20" size={20} />
        </span>
      </button>
      <Collapse open={open} id={`nested-${i}`} className="px-1 pb-2">
        <QaList items={g.items} prefix={`n${i}`} />
      </Collapse>
    </div>
  );
}

export function CommonQuestions() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-28">
      {/* Phone: header + nested category accordions */}
      <div className="flex flex-col gap-4 md:hidden">
        <div className="flex flex-col gap-1 border-b border-[#f5efeb] pb-3">
          <h2 id="faq-title" className="type-h2 text-text-primary">
            Common questions
          </h2>
          <p className="font-body text-base leading-6 text-text-secondary">Answers to what most customers ask before contacting support.</p>
        </div>
        <div className="flex flex-col gap-3">
          {nestedGroups.map((g, i) => (
            <NestedGroup key={g.title} g={g} i={i} />
          ))}
        </div>
      </div>

      {/* Tablet up: two columns on the warm grey panel */}
      <div className="hidden gap-10 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-nav p-8 md:grid md:grid-cols-2 lg:p-10 desk:p-12">
        <QaColumn title="Common questions" text="Answers to what most customers ask before contacting support.">
          <QaList items={commonQuestions} prefix="cq" first />
        </QaColumn>
        <QaColumn title="Care & maintenance" text="Keep your Oaklen pieces looking their best for years to come.">
          <QaList items={careQuestions} prefix="cm" />
        </QaColumn>
      </div>
    </section>
  );
}

// Figma "card-topics": white, 4px radius, 1px warm border, 56px icon tile, title, body and a tertiary link.
// Hover: gold border + soft shadow, tile turns #d29d47 with a white icon, link darkens and its arrow nudges.
// Press: tile #99743d.
function TopicCard({ t }: { t: Topic }) {
  return (
    <a
      href="#"
      className={`group flex h-full flex-col gap-1 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav px-6 py-6 ${cardLift}`}
    >
      <span className="flex flex-col gap-3">
        <span className="flex items-center gap-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.32)]">
            <Icon name={t.icon} size={24} tint="#2f2722" />
          </span>
          <span className="font-heading text-lg leading-6 text-text-primary">{t.title}</span>
        </span>
        <span className="font-body text-base leading-6 text-text-secondary">{t.text}</span>
      </span>
      <span className="mt-3 self-start font-heading text-base text-text-primary link-draw">{t.link}</span>
    </a>
  );
}

// "Browse all help categories". Desktop: grouped, three across. 1200 frame: two columns of cards.
// Phone: a collapsible bar (default, hover, pressed/open) that opens onto the grouped cards.
export function BrowseCategories() {
  const [open, setOpen] = useState(false);
  const groups = (
    <div className="flex flex-col gap-8">
      {categories.map((c) => (
        <div key={c.title} className="flex flex-col gap-4 desk:gap-5">
          <h3 className="font-heading text-xl leading-7 text-text-primary">{c.title}</h3>
          <ul className="flex flex-col gap-4">
            {c.cards.map((t) => (
              <li key={t.title}>
                <TopicCard t={t} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
  return (
    <section aria-labelledby="browse-title">
      <div className="md:hidden">
        <h2 id="browse-title" className="sr-only">
          Browse all help categories
        </h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="browse-panel"
          onClick={() => setOpen((o) => !o)}
          className={`flex w-full items-center gap-2.5 rounded-2xl border border-[rgb(181_170_159/0.45)] px-4 py-4 text-left transition-colors duration-200 ${
            open ? "bg-[rgb(237_209_170/0.32)]" : "bg-nav hover:bg-[rgb(237_209_170/0.22)]"
          }`}
        >
          <span className="flex-1 font-body text-lg leading-6 text-text-primary">Browse all help categories</span>
          <Icon name="help-m-chev24" size={24} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
        <Collapse open={open} id="browse-panel" className="pt-8">
          {groups}
        </Collapse>
      </div>

      <div className="hidden flex-col gap-6 md:flex desk:gap-8">
        <h2 className="type-h2 text-text-primary">Browse all help categories</h2>
        {/* 1200 frame: two columns without group titles */}
        <ul className="grid grid-cols-2 gap-4 desk:hidden">
          {categories.flatMap((c) => c.cards).map((t) => (
            <li key={t.title}>
              <TopicCard t={t} />
            </li>
          ))}
        </ul>
        <div className="hidden flex-col gap-6 desk:flex">
          {categories.map((c) => (
            <div key={c.title} className="flex flex-col gap-5">
              <h3 className="font-heading text-xl leading-7 text-text-primary">{c.title}</h3>
              <ul className="grid grid-cols-3 gap-4">
                {c.cards.map((t) => (
                  <li key={t.title}>
                    <TopicCard t={t} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Contact options, as on the account Help page: live chat, email and phone.
export function ContactCards() {
  const card = `flex flex-col items-center gap-4 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav px-6 py-8 text-center ${cardLift}`;
  const tile = "flex size-14 items-center justify-center rounded-full";
  return (
    <section aria-labelledby="contact-title" className="flex flex-col gap-6">
      <h2 id="contact-title" className="type-h2 text-text-primary">
        Talk to us
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        <li className={card}>
          <span className={`${tile} bg-[rgb(255_231_163/0.45)]`}>
            <Icon name="message-help" size={28} />
          </span>
          <span className="flex flex-col items-center gap-1">
            <span className="font-heading text-xl leading-7 text-text-primary">Live chat</span>
            <span className="flex items-center gap-2 font-body text-sm text-[#99743d]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#d29d47]" />
              Online now · about 2 min reply
            </span>
          </span>
          <ChatLauncher icon={false} label="Start chat" className={`${btn("primary", "sm")} min-w-[160px]`} />
        </li>
        <li className={card}>
          <span className={`${tile} bg-[rgb(168_222_245/0.4)]`}>
            <Icon name="email-help" size={28} />
          </span>
          <span className="flex flex-col items-center gap-1">
            <span className="font-heading text-xl leading-7 text-text-primary">Email us</span>
            <span className="font-body text-sm text-text-secondary">Reply within 24 hours</span>
          </span>
          <a href="mailto:help@oaklen.com" className={`${btn("secondary", "sm")} min-w-[160px]`}>
            Write to us
          </a>
        </li>
        <li className={card}>
          <span className={`${tile} bg-[rgb(185_228_198/0.45)]`}>
            <Icon name="phone" size={28} />
          </span>
          <span className="flex flex-col items-center gap-1">
            <span className="font-heading text-xl leading-7 text-text-primary">Call us</span>
            <span className="font-body text-sm text-text-secondary">Mon–Sat, 9 am – 7 pm</span>
          </span>
          <a href="tel:+18005550142" aria-label="Call us on +1 (800) 555-0142" className={`${btn("secondary", "sm")} min-w-[160px]`}>
            +1 (800) 555-0142
          </a>
        </li>
      </ul>
    </section>
  );
}

// A quiet closing line instead of a dark banner.
export function StillNeedHelp() {
  return (
    <section aria-labelledby="still-title" className="flex flex-col items-start gap-5 border-t border-[rgb(181_170_159/0.45)] pt-8 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <h2 id="still-title" className="type-h8 leading-6 text-text-primary">
          Still need help?
        </h2>
        <p className="font-body text-base text-text-secondary">Our team is here Monday to Saturday, 9 am to 6 pm, and usually replies within 2 hours.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href="#faq" className={btn("secondary", "md")}>
          Browse FAQ
        </a>
        <a href="mailto:help@oaklen.com" className={btn("primary", "md")}>
          Contact us
        </a>
      </div>
    </section>
  );
}

// Phone frame: a dark bar pinned to the bottom with Track and Ask us.
export function MobileHelpBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[rgb(181_170_159/0.45)] bg-nav/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="flex gap-2">
        <button type="button" onClick={() => scrollTo("track", "track-input")} className={`${btn("secondary", "md")} flex-1`}>
          Track an order
        </button>
        <button type="button" onClick={() => scrollTo("ask", "ai-input")} className={`${btn("primary", "md")} flex-1`}>
          Ask us
        </button>
      </div>
    </div>
  );
}
