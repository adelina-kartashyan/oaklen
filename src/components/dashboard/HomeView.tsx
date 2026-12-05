"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CarouselBar, useCarousel } from "@/components/ui/Carousel";
import { Collapse } from "@/components/ui/Collapse";
import { Icon } from "@/components/ui/Icon";
import { orders } from "@/lib/orders";
import { useIsPhone } from "./BottomSheet";
import { SearchField } from "./SearchField";
import { emptyFilters, FilterPanel, matchFilters, type Filters } from "./Filters";
import {
  Check,
  compactCols,
  CompactRow,
  ListFooter,
  Menu,
  OrderCard,
  orderSuggestions,
  recentOrderSearches,
  secondaryBtn,
  StatusBadge,
  wideCols,
  WideRow,
} from "./parts";

// Figma "User dashboard_home" (desktop 1920, tablet 1200, mobile 390).
// Desktop (main area ≥ 1380px): Overview and Quick actions side by side, Recent orders as the full table.
// Tablet: Quick actions turns into a swipeable row of cards under Overview; Recent orders is the compact table.
// Phone: everything stacks, extra tracking steps fold away, filters open in a bottom sheet, orders are cards.

const order = orders[0]; // #89746, the delivery being tracked
const recent = orders.slice(0, 3);

// Shortcuts: each one is a link to the page that explains the number.
const infoChips = [
  { label: "Last purchase", value: "2 months ago", icon: "dash-bag16", href: "/account/orders", phoneOrder: 0 },
  { label: "Wishlist", value: "12 items", icon: "heart", href: "/account/wishlist", phoneOrder: 1 },
  { label: "Active orders", value: "1 on the way", icon: "dash-chip-truck", href: "/account/tracking", phoneOrder: 2 },
];
const deskChips = [infoChips[1], infoChips[0], infoChips[2]];

// Starts its animation once it scrolls into view (and only once).
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

// Counts up from 0 to `to` while `run` is true.
function useCount(to: number, run: boolean, ms = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run, ms]);
  return n;
}

const card = "rounded-2xl border border-[rgb(181_170_159/0.5)] bg-nav";

export function HomeView() {
  return (
    <div className="dash-rise mx-auto flex w-full desk:max-w-[1760px] flex-col gap-4 px-4 pt-5 pb-6 md:gap-8 md:px-10 md:pt-[30px] md:pb-10">
      <header className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="type-page text-text-primary">
            <span className="md:hidden">Welcome Jerome</span>
            <span className="hidden md:inline">Welcome back Jerome</span>
          </h1>
          <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">
            See what&apos;s going on
          </p>
        </div>
        <ul className="hidden flex-wrap gap-2 md:flex">
          {deskChips.map((c) => (
            <li key={c.label}>
              <InfoChip {...c} />
            </li>
          ))}
        </ul>
      </header>

      <div className="relative z-20 flex flex-col gap-4 md:gap-8 @min-[1380px]/main:flex-row @min-[1380px]/main:items-stretch">
        <Overview />
        <QuickActions />
      </div>

      <RecentOrders />
    </div>
  );
}

function InfoChip({ label, value, icon, href }: { label: string; value: string; icon: string; href: string }) {
  return (
    <Link
      href={href}
      aria-label={`${label}: ${value}`}
      className="group/ic flex items-center gap-2.5 rounded-pill border border-[rgb(181_170_159/0.45)] bg-nav py-1.5 pr-3 pl-1.5 whitespace-nowrap transition-[border-color,background-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:border-[rgb(153_116_61/0.55)] hover:bg-white hover:shadow-[0_8px_18px_rgb(130_115_103/0.14)] focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:border-text-accent active:scale-95"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.4)] transition-colors duration-300 group-hover/ic:bg-[rgb(237_209_170/0.7)]">
        <Icon name={icon} size={16} />
      </span>
      <span className="font-body text-sm leading-5 text-text-secondary">{label}</span>
      <span className="font-heading text-sm leading-5 font-medium text-text-primary">{value}</span>
      <span className="-ml-1 w-0 overflow-hidden opacity-0 transition-[width,opacity,margin] duration-300 group-hover/ic:ml-0 group-hover/ic:w-4 group-hover/ic:opacity-100 group-focus-visible/ic:ml-0 group-focus-visible/ic:w-4 group-focus-visible/ic:opacity-100">
        <Icon name="dash-arrow-right" size={16} />
      </span>
    </Link>
  );
}

/* ---------------------------------------------------------------- Overview */

const chipIcons: Record<string, string> = {
  Latest: "dash-chip-check",
  Checking: "dash-chip-check-circle",
  "In transit": "dash-chip-truck",
  Delivered: "dash-chip-check",
};
const startChips = ["Latest", "Checking", "In transit"];

function Overview() {
  const [chips, setChips] = useState(startChips);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const matches = orders.filter((o) => matchFilters(o, filters)).length;

  const remove = (c: string) => {
    setLeaving(c);
    window.setTimeout(() => {
      setChips((l) => l.filter((x) => x !== c));
      setLeaving(null);
    }, 200);
  };
  const apply = (f: Filters) => {
    setFilters(f);
    setChips([
      "Latest",
      ...(f.status !== "All" ? [f.status] : []),
      ...(f.delivery !== "All" ? [f.delivery] : []),
    ]);
  };

  const filterTrigger = (p: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "dialog" }) => (
    <button type="button" {...p} aria-label="Filters" className={`${secondaryBtn} size-10 px-0`}>
      <Icon name="dash-filter-simple" size={20} tint="currentColor" />
    </button>
  );

  return (
    <section aria-labelledby="overview-title" className={`${card} relative z-20 min-w-0 flex-1 p-4 md:p-8`}>
      <div className="-mx-4 -mt-4 flex items-center justify-between gap-4 border-b border-[rgb(181_170_159/0.42)] px-4 py-3 md:mx-0 md:mt-0 md:border-0 md:p-0">
        <h2 id="overview-title" className="font-heading text-xl leading-7 font-medium text-text-primary md:text-[28px] md:leading-9 md:font-normal">
          Overview
        </h2>
        <Menu
          label="Overview settings"
          align="right"
          trigger={(p) => (
            <button type="button" {...p} aria-label="Overview settings" className={`${secondaryBtn} size-10 px-0`}>
              <Icon
                name="dash-settings"
                size={20}
                tint="currentColor"
                className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:rotate-45 group-data-open:rotate-90"
              />
            </button>
          )}
          items={[
            { label: "Customise overview" },
            { label: "Delivery notifications" },
            { label: "Hide tracking" },
          ]}
        />
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-sm leading-[18px] text-text-secondary md:mt-2">
        <span>Order</span>
        <span className="inline-flex items-center gap-1 text-[#298edc]">
          <Icon name="dash-truck16" size={16} className="md:hidden" />
          <Icon name="dash-truck24" size={24} className="hidden md:block" />
          In transit
        </span>
        <span className="ml-1">Last updated</span>
        <span className="inline-flex items-center gap-1.5 rounded-lg border-[0.667px] border-[#5aa17d] bg-[rgb(185_228_198/0.28)] px-2 py-[2.667px] text-xs text-[#10654d]">
          <span aria-hidden="true" className="relative flex size-1.5">
            <span className="absolute inset-0 animate-[ping-soft_1.8s_ease-out_infinite] rounded-full bg-[#10654d]" />
            <span className="relative size-1.5 rounded-full bg-[#10654d]" />
          </span>
          2 min ago
        </span>
      </p>

      {/* Phone: the summary chips scroll sideways inside the card */}
      <ul className="no-scrollbar -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 md:hidden">
        {infoChips.map((c) => (
          <li key={c.label} className="snap-start">
            <InfoChip {...c} />
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-col gap-4 md:mt-8 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <SearchField
          id="orders-search"
          label="Search orders"
          placeholder="Search..."
          recent={recentOrderSearches}
          suggest={orderSuggestions}
          className="w-full md:w-[354px]"
        />

        <div className="hidden flex-wrap items-center gap-[19px] md:flex">
          <ul className="flex flex-wrap items-center gap-[19px]" aria-label="Applied filters">
            {chips.map((c) => (
              <li
                key={c}
                className={
                  leaving === c
                    ? "animate-[chip-out_200ms_ease-in_forwards]"
                    : "animate-[pop-in_320ms_cubic-bezier(0.34,1.56,0.64,1)]"
                }
              >
                <span className="flex items-center gap-1.5 rounded-full border border-[rgb(181_170_159/0.55)] bg-nav py-1.5 pr-1.5 pl-3 font-body text-sm leading-6 font-medium text-text-primary">
                  <Icon name={chipIcons[c] ?? "dash-chip-check-circle"} size={20} />
                  {c}
                  <button
                    type="button"
                    aria-label={`Remove ${c} filter`}
                    onClick={() => remove(c)}
                    className="flex size-7 items-center justify-center rounded-full transition-[background-color,transform] duration-200 hover:rotate-90 hover:bg-[rgb(237_209_170/0.45)] active:scale-75"
                  >
                    <Icon name="dash-x20" size={20} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <FilterPanel value={filters} onApply={apply} trigger={filterTrigger} />
        </div>

        {/* Phone: Sort opens the Filters bottom sheet */}
        <div className="md:hidden">
          <FilterPanel
            value={filters}
            onApply={apply}
            trigger={(p) => (
              <button
                type="button"
                {...p}
                className="inline-flex items-center gap-1 rounded-full border border-[rgb(166_162_158/0.82)] bg-nav p-3 font-body text-base leading-6 text-text-primary transition-[border-color,transform] duration-200 active:scale-95 aria-expanded:border-text-accent"
              >
                <Icon name="dash-filter24" size={24} />
                Sort
                <span
                  key={matches}
                  className="flex h-6 min-w-6 animate-[pop-in_300ms_cubic-bezier(0.34,1.56,0.64,1)] items-center justify-center rounded-2xl bg-[#d29d47] px-2 font-body text-[10px] text-white"
                >
                  {matches}
                </span>
              </button>
            )}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-6 border-t border-[rgb(181_170_159/0.42)] pt-6 md:mt-8 md:flex-row md:gap-0">
        <ProductInfo />
        <OrderInfo />
      </div>
    </section>
  );
}

// Order number (tap to copy) and quantity, as soft pills. The status sits on the tracking side.
function OrderMeta() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(order.id).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copy}
        aria-label={`Order number ${order.id}. Copy`}
        className="group/oc inline-flex h-9 items-center gap-2 rounded-pill border border-[rgb(181_170_159/0.45)] bg-nav pr-3 pl-1 font-body text-sm text-text-primary transition-[border-color,background-color] duration-200 hover:border-[rgb(153_116_61/0.55)] hover:bg-white focus-visible:outline-none focus-visible:border-text-accent focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)]"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-[rgb(237_209_170/0.4)]">
          <Icon name="dash-bag16" size={16} />
        </span>
        <span className="text-text-secondary">Order</span>
        <span className="font-heading font-medium tabular-nums">#{order.id}</span>
        <span className={`text-xs transition-colors duration-200 ${copied ? "text-[#10654d]" : "text-text-secondary group-hover/oc:text-text-accent"}`}>{copied ? "Copied" : "Copy"}</span>
      </button>
      <span className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-[rgb(181_170_159/0.45)] bg-nav px-3 font-body text-sm text-text-secondary">
        Qty <span className="font-heading font-medium text-text-primary">2</span>
      </span>
      <span role="status" className="sr-only">{copied ? "Order number copied" : ""}</span>
    </div>
  );
}

function ProductInfo() {
  return (
    <div className="flex flex-col gap-4 md:w-[372px] md:shrink-0 md:pr-[30px]">
      <OrderMeta />
      <Link
        href={`/products/${order.productId}`}
        aria-label={`View ${order.name}`}
        className="group/img relative flex h-[366px] items-center justify-center overflow-hidden rounded-xl bg-btn-secondary"
      >
        <img
          src="/images/p-danish.webp"
          alt=""
          className="w-[92%] max-w-none object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-[1.06] group-hover/img:-rotate-1"
        />
      </Link>
      <div className="flex flex-col gap-1 border-t border-[rgb(181_170_159/0.42)] pt-4">
        <p className="font-body text-xl leading-[27px] text-text-primary">Wingback Lounge Chair</p>
        <p className="font-body text-base leading-6 text-text-secondary">Quantity: 2</p>
        <p className="mt-1 font-heading text-2xl leading-8 font-medium text-text-primary">$1300</p>
      </div>
      <Link
        href="/account/orders"
        className="btn-liquid group/btn inline-flex min-h-14 items-center justify-center gap-2 rounded-btn bg-btn-primary px-6 font-heading text-lg text-text-inverse"
      >
        View Order Details
        <Icon
          name="dash-arrow-right-white"
          size={24}
          className="transition-transform duration-300 group-hover/btn:translate-x-1"
        />
      </Link>
    </div>
  );
}

const steps = [
  { title: "Departed", desc: "Order picked up from warehouse", time: "25 March · 11:42", state: "done", icon: "dash-tl-check" },
  { title: "In transit", desc: "Phoenix Distribution Center, AZ", time: "28 March · 09:06", state: "active", icon: "dash-tl-truck" },
  { title: "Out for delivery", desc: "Order picked up from warehouse", time: "30 March · 04:45PM", state: "todo", icon: "dash-tl-arrow" },
  { title: "Delivered", desc: "Estimated arrival 2:45PM", time: "30 March · 02:45PM", state: "todo", icon: "dash-tl-home" },
] as const;

const stepTone = {
  done: { box: "bg-[rgb(185_228_198/0.28)]", title: "text-[#10654d]", text: "text-text-secondary" },
  active: { box: "bg-[rgb(205_230_247/0.41)]", title: "text-[#298edc]", text: "text-text-secondary" },
  todo: { box: "bg-[rgb(121_114_103/0.13)]", title: "text-[#8a827b]", text: "text-[#8a827b]" },
};

function Step({ s, i, last, seen }: { s: (typeof steps)[number]; i: number; last: boolean; seen: boolean }) {
  const t = stepTone[s.state];
  return (
    <li
      className={`relative flex gap-3 ${seen ? "animate-[rise-in_500ms_cubic-bezier(0.22,1,0.36,1)_both]" : "opacity-0"}`}
      style={{ animationDelay: `${150 + i * 110}ms` }}
    >
      {!last && (
        <span
          aria-hidden="true"
          className="absolute top-10 -bottom-4 left-5 border-l border-dashed border-[rgb(166_162_158/0.82)]"
        />
      )}
      <span className={`relative flex size-10 shrink-0 items-center justify-center rounded-xl ${t.box}`}>
        {s.state === "active" && (
          <span aria-hidden="true" className="absolute inset-0 animate-[ping-soft_2s_ease-out_infinite] rounded-[10px] bg-[rgb(72_144_212/0.3)]" />
        )}
        <Icon name={s.icon} size={22} className="relative" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`font-body text-base leading-6 font-semibold ${t.title}`}>{s.title}</span>
        <span className={`font-body text-sm leading-5 ${t.text}`}>{s.desc}</span>
        <span className={`font-body text-xs leading-4 ${s.state === "todo" ? t.text : "text-text-secondary"}`}>{s.time}</span>
      </span>
      {s.state === "todo" && <span className="font-body text-xs text-[rgb(166_162_158/0.82)]">-</span>}
    </li>
  );
}

function OrderInfo() {
  const phone = useIsPhone();
  const [full, setFull] = useState(false);
  const [ref, seen] = useInView<HTMLDivElement>();
  const route = useCount(87, seen);
  const done = useCount(87.7, seen, 1600);

  const rest = (
    <ol className="flex flex-col gap-5 pt-5">
      {steps.slice(2).map((s, i) => (
        <Step key={s.title} s={s} i={i + 2} last={i === 1} seen={seen} />
      ))}
    </ol>
  );

  return (
    <div ref={ref} className="flex min-w-0 flex-1 flex-col gap-6 md:border-l md:border-[rgb(181_170_159/0.42)] md:pl-[30px]">
      <div className="flex items-center justify-between gap-3">
        <p className="font-body text-base leading-6 whitespace-pre text-text-primary">Order ID:   #{order.id}</p>
        <StatusBadge s="transit" />
      </div>

      {/* Route: NYC → Los Angeles */}
      <div className="@container/route rounded-[14px] border-[0.667px] border-[rgb(166_162_158/0.82)] bg-listing">
        <div className="hidden items-center gap-3 px-6 pt-[30px] pb-3 @min-[480px]/route:flex">
          <RouteIcon name="dash-route-truck" />
          <City name="NYC" date="25 March 2026" />
          <Track pct={83} label={`${Math.round(route)}%`} seen={seen} />
          <City name="Los Angeles" date="07 April 2026" right />
          <RouteIcon name="dash-route-location" />
        </div>
        <div className="flex flex-col gap-3 px-4 pt-12 pb-4 @min-[480px]/route:hidden">
          <Track pct={83} label={`${Math.round(route)}%`} seen={seen} knob />
          <div className="flex justify-between">
            <City name="NYC" date="25 March 2026" small />
            <City name="Los Angeles" date="07 April 2026" right small />
          </div>
        </div>
      </div>

      <ol className="flex flex-col gap-5">
        {steps.slice(0, 2).map((s, i) => (
          <Step key={s.title} s={s} i={i} last={phone ? !full && i === 1 : false} seen={seen} />
        ))}
      </ol>
      <div className="-mt-6">
        {phone ? (
          <>
            <Collapse open={full} id="full-tracking">
              {rest}
            </Collapse>
            <button
              type="button"
              aria-expanded={full}
              aria-controls="full-tracking"
              onClick={() => setFull((v) => !v)}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border-[0.667px] border-[rgb(166_162_158/0.82)] bg-listing font-heading text-base text-text-primary transition-[background-color,transform] duration-200 hover:bg-[rgb(237_209_170/0.3)] active:scale-[0.98]"
            >
              {full ? "Hide full tracking" : "View full tracking"}
              <Icon
                name="dash-chevron-btn"
                size={20}
                tint="#99743d"
                className={`transition-transform duration-300 ${full ? "rotate-180" : ""}`}
              />
            </button>
          </>
        ) : (
          rest
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-base leading-6 font-medium text-text-primary">Delivery Progress</h3>
        <div className="flex flex-col gap-3 rounded-[14px] border-[0.667px] border-[rgb(166_162_158/0.82)] bg-listing p-4">
          <p className="font-body text-sm leading-5 font-semibold text-text-secondary">
            <span className="text-[#d29d47] md:text-text-secondary">{done.toFixed(1)}%</span> complete • ~300 miles to Los Angeles
          </p>
          <span className="relative block h-2 overflow-hidden rounded-full bg-[rgb(229_224_213/0.87)]">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-[#d29d47] transition-[width] duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: seen ? "75.41%" : 0 }}
            />
          </span>
        </div>
      </div>
    </div>
  );
}

// Figma "Media container" (subtle: no fill, warm grey edge): truck at the starting point, location pin at the destination.
function RouteIcon({ name }: { name: string }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[rgb(166_162_158/0.82)] bg-transparent">
      <Icon name={name} size={24} />
    </span>
  );
}

function City({ name, date, right, small }: { name: string; date: string; right?: boolean; small?: boolean }) {
  return (
    <span className={`flex shrink-0 flex-col ${right ? "text-right" : ""}`}>
      <span className={`font-body font-semibold text-text-primary ${small ? "text-sm uppercase" : "text-base"}`}>{name}</span>
      <span className={`font-body text-text-secondary ${small ? "text-xs uppercase" : "text-sm"}`}>{date}</span>
    </span>
  );
}

// Progress bar that fills when it comes into view, with the percentage riding above its end.
function Track({ pct, label, seen, knob }: { pct: number; label: string; seen: boolean; knob?: boolean }) {
  const w = seen ? `${pct}%` : "0%";
  const ease = "duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <span className={`relative block h-2 min-w-0 rounded-full bg-[rgb(229_224_213/0.87)] ${knob ? "w-full shrink-0" : "flex-1"}`}>
      <span className={`absolute inset-y-0 left-0 rounded-full bg-[#d29d47] transition-[width] ${ease}`} style={{ width: w }} />
      {knob && (
        <span
          aria-hidden="true"
          className={`absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-nav bg-[#d29d47] shadow-[0_2px_6px_rgb(130_115_103/0.4)] transition-[left] ${ease}`}
          style={{ left: w }}
        />
      )}
      <span className={`absolute bottom-[calc(100%+10px)] transition-[left] ${ease}`} style={{ left: w }}>
        <span
          className={`relative block rounded-[10px] bg-btn-primary p-2 font-body text-base leading-4 text-white tabular-nums ${seen ? "animate-[tip-bob_2.4s_ease-in-out_1.5s_infinite]" : ""}`}
          style={{ transform: "translateX(-50%)" }}
        >
          {label}
          <span aria-hidden="true" className="absolute top-full left-1/2 size-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-btn-primary" />
        </span>
      </span>
    </span>
  );
}

/* ----------------------------------------------------------- Quick actions */

const actions = [
  { title: "Track deliveries", desc: "4 active • Next: Tomorrow 2PM", icon: "dash-qa-tracking", tone: "bg-[rgb(211_242_254/0.7)]", cta: "Manage all", href: "/account/tracking" },
  { title: "Start return", desc: "Return an item from your order", icon: "dash-qa-return", tone: "bg-[rgb(217_215_252/0.73)]", cta: "Start", href: "/account/returns?start=1" },
  { title: "Design your space", desc: "Room quiz, a free designer session and ideas", icon: "dash-qa-palette", tone: "bg-[rgb(159_224_110/0.23)]", cta: "Start designing", href: "/design" },
  { title: "Reorder", desc: "Buy delivered pieces again", icon: "dash-qa-repeat", tone: "bg-[rgb(255_231_163/0.41)]", cta: "See delivered", href: "/account/orders?status=Delivered" },
];

function QuickActions() {
  const [active, setActive] = useState(0);
  const { ref: scroller, state: bar, step, dragProps, dragClass } = useCarousel();

  return (
    <section
      aria-labelledby="qa-title"
      className={`${card} min-w-0 px-4 pt-0 pb-4 md:px-[30px] md:py-8 @min-[1380px]/main:w-[420px] @min-[1700px]/main:w-[520px] @min-[1380px]/main:shrink-0`}
    >
      <h2
        id="qa-title"
        className="-mx-4 border-b border-[rgb(181_170_159/0.42)] px-4 py-4 font-heading text-xl leading-7 font-medium text-text-primary md:mx-0 md:border-0 md:p-0 md:text-[28px] md:leading-9 md:font-normal"
      >
        Quick actions
      </h2>
      <div
        ref={scroller}
        {...dragProps}
        className={`${dragClass} no-scrollbar -mx-2 mt-4 flex snap-x snap-mandatory scroll-px-2 gap-3.5 overflow-x-auto px-2 py-2 md:mt-6 @min-[1380px]/main:mx-0 @min-[1380px]/main:flex-col @min-[1380px]/main:overflow-visible @min-[1380px]/main:px-0`}
      >
        {actions.map((a, i) => {
          const on = active === i;
          return (
            <article
              key={a.title}
              onMouseEnter={() => setActive(i)}
              onFocusCapture={() => setActive(i)}
              className={`group flex w-full shrink-0 snap-start flex-col gap-3.5 rounded-xl border bg-nav px-5 py-9 transition-[border-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] md:w-[340px] @min-[960px]/main:w-[380px] @min-[1380px]/main:w-full ${
                on
                  ? "-translate-y-0.5 border-[#d29d47] shadow-[0_4px_5.15px_rgb(130_115_103/0.27)]"
                  : "border-[rgb(181_170_159/0.42)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex shrink-0 items-center justify-center rounded-xl p-3 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${a.tone} ${on ? "scale-105 -rotate-6" : ""}`}
                >
                  <Icon name={a.icon} size={24} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="font-body text-xl leading-[27px] text-text-primary">{a.title}</span>
                  <span className="font-body text-xs leading-4 text-text-secondary uppercase">{a.desc}</span>
                </span>
              </div>
              <Link
                href={a.href}
                className={`group/cta relative inline-flex h-10 items-center justify-center gap-1 overflow-hidden rounded-btn border font-heading text-base transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.97] ${
                  on
                    ? "border-btn-primary bg-btn-primary text-text-inverse"
                    : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary"
                }`}
              >
                {a.cta}
                <Icon
                  name="dash-qa-arrow"
                  size={20}
                  tint="currentColor"
                  className="transition-transform duration-300 group-hover/cta:translate-x-1"
                />
              </Link>
            </article>
          );
        })}
      </div>

      {/* Tablet and phone: the site's carousel bar */}
      <CarouselBar state={bar} onStep={step} label="action" className="mt-3 @min-[1380px]/main:hidden" />
    </section>
  );
}

/* ----------------------------------------------------------- Recent orders */

function RecentOrders() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(["45697"]));
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allOn = recent.every((o) => selected.has(o.id));
  const toggleAll = () => setSelected(allOn ? new Set() : new Set(recent.map((o) => o.id)));
  const rowProps = { selected, toggle, expanded, setExpanded };

  return (
    <section aria-labelledby="recent-title" className={card}>
      <div className="px-4 pt-6 md:px-[18px]">
        <div className="flex items-center justify-between gap-4">
          <Link href="/account/orders" className="group/t inline-flex items-center gap-1.5">
            <h2 id="recent-title" className="font-heading text-xl leading-7 font-medium text-placeholder transition-colors group-hover/t:text-text-primary">
              Recent orders
            </h2>
            <Icon
              name="dash-arrow-up-right"
              size={24}
              className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/t:translate-x-0.5 group-hover/t:-translate-y-0.5"
            />
          </Link>
          <Link
            href="/account/orders"
            className="group/v inline-flex items-center gap-1 rounded-lg px-2 py-1 font-heading text-sm text-text-secondary transition-colors hover:text-text-primary md:text-base"
          >
            View all
            <Icon name="arrow-dark" size={16} className="opacity-70 transition-transform duration-300 group-hover/v:translate-x-0.5" />
          </Link>
        </div>

        {/* Desktop: every column */}
        <div className="hidden @min-[1380px]/main:block">
          <div className="mt-6 py-2">
            <div className={`${wideCols} h-14 rounded-xl border border-border-mild bg-btn-secondary pr-4 pl-7`}>
              <span className="p-2">
                <Check on={allOn} onChange={toggleAll} label="Select all recent orders" />
              </span>
              {["Product", "Order No", "Date", "Status", "Delivery status", "Arrival date", "Quantity", "Price", "Reorder"].map((h) => (
                <span key={h} className="font-body text-base leading-6 text-text-secondary">
                  {h}
                </span>
              ))}
              <span className="pl-5 font-body text-base leading-6 text-text-secondary">Actions</span>
            </div>
          </div>
          <ul className="mt-2.5">
            {recent.map((o) => (
              <WideRow key={o.id} o={o} {...rowProps} />
            ))}
          </ul>
        </div>

        {/* Tablet */}
        <div className="hidden md:block @min-[1380px]/main:hidden">
          <div className="mt-6 py-2">
            <div className={`${compactCols} h-[59px] rounded-xl border border-border-mild bg-btn-secondary pr-4 pl-7`}>
              <span className="p-2">
                <Check on={allOn} onChange={toggleAll} label="Select all recent orders" />
              </span>
              {["Product", "Status", "Arrival date", "Price", "Actions"].map((h) => (
                <span key={h} className="font-body text-base leading-6 text-text-secondary">
                  {h}
                </span>
              ))}
              <span />
            </div>
          </div>
          <ul className="mt-2.5">
            {recent.map((o) => (
              <CompactRow key={o.id} o={o} {...rowProps} />
            ))}
          </ul>
        </div>

        {/* Phone */}
        <ul className="mt-4 flex flex-col gap-2.5 pb-4 md:hidden">
          {recent.slice(0, 2).map((o) => (
            <OrderCard key={o.id} o={o} on={selected.has(o.id)} toggle={() => toggle(o.id)} />
          ))}
        </ul>
      </div>
      <ListFooter shown={8} page={page} setPage={setPage} phoneCount />
    </section>
  );
}
