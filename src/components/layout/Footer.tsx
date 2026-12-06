"use client";

/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/ui/Logo";
import { SmartLink as Link } from "@/components/ui/SmartLink";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Flag } from "@/components/ui/Flag";
import { catalog } from "@/lib/catalog";
import { ChatLauncher } from "./ChatPanel";

const payments = [
  { name: "discover", w: 90, h: 14, label: "Discover" },
  { name: "klarna", w: 57, h: 32, label: "Klarna" },
  { name: "paypal", w: 90, h: 21, label: "PayPal" },
  { name: "visa", w: 60, h: 18, label: "Visa" },
  { name: "mastercard", w: 35, h: 32, label: "Mastercard" },
  { name: "googlepay", w: 59, h: 28, label: "Google Pay" },
];
const socials = [
  { icon: "social-youtube", label: "Oaklen on YouTube" },
  { icon: "social-x", label: "Oaklen on X" },
  { icon: "social-pinterest", label: "Oaklen on Pinterest" },
  { icon: "social-facebook", label: "Oaklen on Facebook" },
  { icon: "social-instagram", label: "Oaklen on Instagram" },
];
// Links that have a real page in the prototype; the rest stay placeholders.
const hrefs: Record<string, string> = {
  "Delivery information": "/help",
  "Returns & refunds": "/account/returns",
  "Contact support": "/account/help",
  "Assembly & care": "/help",
  Warranty: "/help",
  "The Journal": "/journal",
  "Help & support": "/help",
  "Buying Guides": "/journal",
  "Size Guides": "/journal/sofa-size-guide",
  "Inspiration Gallery": "/journal",
  "Design Consult": "/design#session",
  "Room Planner": "/design#quiz",
};

/**
 * Site footer, airy version. Newsletter with a visible label and an announced confirmation;
 * link columns are headings on desktop and accordions on phones and tablets; links draw an
 * accent underline on hover. Language select, chat and back-to-top use the shared pill styles.
 */
export function Footer() {
  const [open, setOpen] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const id = useId();
  const year = 2026;

  return (
    <footer className="border-t border-[rgb(181_170_159/0.35)] bg-nav">
        {/* Newsletter: a full-width greige band (content on the page grid) with a Seasons headline, a pill field and an announced confirmation */}
        <section aria-labelledby={`${id}-nl`} className="border-b border-[rgb(181_170_159/0.35)] bg-[#f4f1ec]">
          <div className="container-page py-12 md:py-16 desk:py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
            <div className="flex flex-col lg:col-span-6">
              <p className="flex items-center gap-3 font-body text-xs font-semibold tracking-[0.16em] text-text-accent uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-text-accent" />
                The Oaklen letter
              </p>
              <h2 id={`${id}-nl`} className="mt-4 font-display text-[32px] leading-[40px] font-normal tracking-[-0.01em] text-balance text-text-primary md:text-[40px] md:leading-[48px] desk:text-[46px] desk:leading-[54px]">
                Thoughtful updates,{" "}
                <span className="text-text-accent not-italic">about once a month.</span>
              </h2>
              <p className="mt-4 max-w-[460px] font-body text-base leading-7 text-text-secondary md:text-lg md:leading-7">
                New pieces, care tips and stories from the workshop.
              </p>
            </div>
            <div className="w-full lg:col-span-5 lg:col-start-8">
              {subscribed ? (
                <p role="status" className="flex min-h-16 items-center gap-3 rounded-2xl bg-[#e9e3da] px-5 font-body text-base text-[#10654d] shadow-[0_0_0_1px_rgb(16_101_77/0.25)]">
                  <Icon name="check" size={20} tint="currentColor" />
                  Thanks, you’re subscribed. Watch your inbox.
                </p>
              ) : (
                <form
                  className="flex flex-col gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (email) setSubscribed(true);
                  }}
                >
                  <label htmlFor={`${id}-email`} className="pl-1 font-body text-sm font-medium text-text-primary">
                    Email address
                  </label>
                  <div className="flex h-16 items-center gap-2 rounded-2xl border border-[rgb(181_170_159/0.7)] bg-[#e9e3da] p-1.5 pl-5 transition-[border-color,box-shadow,background-color] focus-within:border-text-accent focus-within:bg-[#efeae3] focus-within:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] hover:border-text-secondary">
                    <input
                      id={`${id}-email`}
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-full min-w-0 flex-1 bg-transparent font-body text-base text-text-primary outline-none placeholder:text-placeholder"
                    />
                    <button
                      type="submit"
                      className="btn-liquid group inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-btn-primary px-5 font-heading text-base text-text-inverse transition-transform active:scale-[0.97] md:px-7 md:text-lg"
                    >
                      Subscribe
                      <Icon name="arrow-inverse" size={20} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </div>
                  <p className="pl-1 font-body text-sm leading-5 text-text-secondary">No spam. Unsubscribe anytime.</p>
                </form>
              )}
            </div>
          </div>
          </div>
        </section>
      <div className="container-page flex flex-col gap-10 pt-12 pb-10 desk:gap-14 desk:pt-20 desk:pb-12">

        {/* Brand line */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <Logo label="Oaklen" className="text-[72px] leading-[0.85] md:text-[96px] desk:text-[120px]" />
          <p className="max-w-[440px] font-display text-[22px] leading-[30px] md:pb-2 md:text-right desk:text-[26px] desk:leading-[34px] font-normal text-balance text-text-primary">
            Furniture made slowly, <span className="text-text-accent not-italic">to live with for a long time.</span>
          </p>
        </div>

        {/* Link columns */}
        <nav aria-label="Footer" className="grid grid-cols-1 border-t border-[rgb(181_170_159/0.35)] desk:grid-cols-4 desk:gap-10 desk:pt-10">
          {catalog.footer.columns.map((col, idx) => {
            const isOpen = open === idx;
            const listId = `${id}-col-${idx}`;
            return (
              <div key={col.title} className="border-b border-[rgb(181_170_159/0.35)] desk:border-0">
                <h2 className="font-heading text-base text-text-primary desk:pb-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={listId}
                    onClick={() => setOpen(isOpen ? null : idx)}
                    className="flex min-h-14 w-full items-center justify-between rounded-lg text-left transition-colors hover:text-text-accent desk:hidden"
                  >
                    {col.title}
                    <Icon name="chevron-down" size={24} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <span className="hidden font-heading text-lg leading-6 text-text-primary desk:block">{col.title}</span>
                </h2>
                <ul id={listId} className={`${isOpen ? "flex" : "hidden"} flex-col gap-3.5 pb-6 desk:flex desk:pb-0`}>
                  {col.links.map((l) => (
                    <li key={l}>
                      <Link href={hrefs[l] ?? "#"} className="link-draw font-body text-base leading-6 text-text-primary">
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Language, socials, chat and back to top */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <LanguagePicker />
            <ul className="flex items-center gap-1.5" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.icon}>
                  <Link
                    href="#"
                    aria-label={s.label}
                    className="group/so flex size-11 items-center justify-center rounded-full transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:bg-[rgb(70_58_50/0.08)] focus-visible:bg-[rgb(70_58_50/0.08)] focus-visible:shadow-[0_0_0_3px_rgb(237_209_170/0.7)] focus-visible:outline-none active:scale-95 active:bg-[rgb(70_58_50/0.14)]"
                  >
                    <Icon name={s.icon} size={64} className="size-11" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-3">
            <ChatLauncher className="btn-liquid inline-flex h-12 items-center gap-2 rounded-full bg-btn-primary pr-5 pl-3 font-heading text-base text-text-inverse transition-transform active:scale-[0.97]" />
            <button
              type="button"
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
              className="group flex size-12 items-center justify-center rounded-full border border-[rgb(181_170_159/0.55)] bg-white transition-[border-color,transform] duration-300 hover:border-text-primary focus-visible:border-text-primary focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none"
            >
              <Icon name="chevron-right-lg" size={28} className="-rotate-90" />
            </button>
          </div>
        </div>

        {/* Legal and payments */}
        <div className="flex flex-col gap-6 border-t border-[rgb(181_170_159/0.35)] pt-8 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-col gap-2 font-body text-sm text-text-secondary md:flex-row md:items-center md:gap-8">
            <li>© {year} Oaklen. All rights reserved.</li>
            <li>
              <Link href="#" className="link-draw">Privacy policy</Link>
            </li>
            <li>
              <Link href="#" className="link-draw">Terms and conditions</Link>
            </li>
            <li>
              <Link href="#" className="link-draw">Accessibility</Link>
            </li>
          </ul>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-4" aria-label="We accept">
            {payments.map((p) => (
              <li key={p.name}>
                <img src={`/icons/${p.name}.svg`} alt={p.label} width={p.w} height={p.h} style={{ height: Math.round(p.h * 0.85) }} className="w-auto" />
              </li>
            ))}
          </ul>
        </div>
      </div>

    </footer>
  );
}

const languages = [
  { label: "English (US)", region: "United States" },
  { label: "English (UK)", region: "United Kingdom" },
  { label: "Deutsch", region: "Deutschland" },
  { label: "Français", region: "France" },
  { label: "Español", region: "España" },
];

/**
 * Language picker: a pill button that opens a short list above it (the footer sits at the bottom
 * of the page). Same disclosure pattern as the account menu: ↓/↑ open and move, Home/End jump,
 * Escape closes and returns focus, clicking outside or tabbing away closes it.
 */
function LanguagePicker() {
  const [lang, setLang] = useState(languages[0].label);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLUListElement>(null);
  const id = useId();
  const items = () => [...(panel.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
  const focusAt = (i: number) => {
    const all = items();
    all[(i + all.length) % all.length]?.focus();
  };
  const openList = () => {
    setOpen(true);
    requestAnimationFrame(() => focusAt(Math.max(0, languages.findIndex((l) => l.label === lang))));
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={`flex h-12 min-w-[208px] items-center gap-2.5 rounded-full border bg-white pr-4 pl-4 font-body text-sm text-text-primary transition-[background-color,border-color,box-shadow] duration-200 ${
          open ? "border-text-accent shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]" : "border-border-input hover:border-text-secondary"
        }`}
      >
        <Flag key={lang} country={languages.find((l) => l.label === lang)?.region ?? ""} className="motion-safe:animate-[fade-in_250ms_ease-out]" />
        <span className="sr-only">Language: </span>
        <span className="flex-1 text-left whitespace-nowrap">{lang}</span>
        <Icon name="chevron-down" size={20} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        ref={panel}
        id={id}
        hidden={!open}
        aria-label="Language"
        onKeyDown={(e) => {
          const i = items().indexOf(document.activeElement as HTMLButtonElement);
          const to = (n: number) => (e.preventDefault(), focusAt(n));
          if (e.key === "Escape") return (e.preventDefault(), close());
          if (e.key === "ArrowDown") to(i + 1);
          if (e.key === "ArrowUp") to(i - 1);
          if (e.key === "Home") to(0);
          if (e.key === "End") to(languages.length - 1);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget !== btn.current) setOpen(false);
        }}
        className="absolute bottom-[calc(100%+8px)] left-0 z-30 w-[260px] origin-bottom-left rounded-2xl border border-[rgb(181_170_159/0.45)] bg-white p-1.5 shadow-[0_16px_40px_rgb(47_39_34/0.14)] motion-safe:animate-[dropdown-in_200ms_ease-out]"
      >
        {languages.map((l) => {
          const on = l.label === lang;
          return (
            <li key={l.label}>
              <button
                type="button"
                aria-current={on ? "true" : undefined}
                onClick={() => {
                  setLang(l.label);
                  close();
                }}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left transition-colors hover:bg-[rgb(237_209_170/0.22)] focus-visible:bg-[rgb(237_209_170/0.3)] ${on ? "bg-[rgb(237_209_170/0.35)]" : ""}`}
              >
                <Flag country={l.region} />
                <span className="flex-1">
                  <span className={`block font-body text-sm text-text-primary ${on ? "font-semibold" : ""}`}>{l.label}</span>
                  <span className="block font-body text-xs text-text-secondary">{l.region}</span>
                </span>
                {on && <Icon name="check" size={18} tint="#99743d" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
