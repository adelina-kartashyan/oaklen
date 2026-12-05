"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { Collapse } from "@/components/ui/Collapse";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "./cardKit";
import { SearchField, type Suggestion } from "./SearchField";
import { Menu, secondaryBtn } from "./parts";
import type { OrderStatus } from "@/lib/orders";
import mapData from "@/data/trackMap.json";

// Figma "User dashboard_tracking" (desktop 1920, tablet 1200, mobile 390).
// Desktop (1440+, side menu open): order cards on the left with their own scroll track, live map on
// the right. Tablet: map on top (can be hidden), cards below. Phone: a List / Map switch.

type TrackStatus = "transit" | "progress" | "prep" | "upcoming";
type StepState = "done" | "active" | "todo";
type Step = { title: string; desc: string; date: string; icon: string; state: StepState };
type TrackOrder = {
  id: string;
  name: string;
  img: string;
  color: string;
  eta: string;
  status: TrackStatus;
  pin: keyof typeof pins;
  steps: Step[];
};

// Status badges are the Orders page ones (StatusBadge); "In preparation" uses its neutral style.
const badge: Record<TrackStatus, { label: string; as: OrderStatus }> = {
  transit: { label: "In transit", as: "transit" },
  progress: { label: "In progress", as: "progress" },
  prep: { label: "In preparation", as: "upcoming" },
  upcoming: { label: "Upcoming", as: "upcoming" },
};

const chipTone: Record<TrackStatus, "info" | "warn" | "muted" | "ok"> = { transit: "info", progress: "warn", prep: "muted", upcoming: "muted" };

const stepsFor = (active: number, place: string, dates: string[], arrival: string): Step[] => {
  const base = [
    { title: "Departed", desc: "Order picked up from warehouse", icon: "trk-tl-check" },
    { title: "In transit", desc: place, icon: "trk-tl-truck" },
    { title: "Out for delivery", desc: "With your local courier", icon: "trk-tl-arrow" },
    { title: "Delivered", desc: `Estimated arrival ${arrival}`, icon: "trk-tl-home" },
  ];
  return base.map((s, i) => ({
    ...s,
    date: dates[i],
    state: i < active ? "done" : i === active ? "active" : "todo",
  }));
};

const trackOrders: TrackOrder[] = [
  {
    id: "89746",
    name: "Danish court lounge",
    img: "trk-chair-danish",
    color: "#ffc832",
    eta: "April 07 · 2:45 PM",
    status: "transit",
    pin: "la",
    steps: stepsFor(1, "Pittsburgh, PA", ["25 March · 11:42", "26 March · 08:00", "30 March · 08:00", "07 April · 08:00"], "2:45PM"),
  },
  {
    id: "45698",
    name: "Lumi armchair",
    img: "trk-chair-yellow",
    color: "#806fde",
    eta: "April 12 · 4:40 PM",
    status: "progress",
    pin: "sf",
    steps: stepsFor(0, "Reno, NV", ["02 April · 09:10", "04 April · 08:00", "11 April · 08:00", "12 April · 08:00"], "4:40PM"),
  },
  {
    id: "35697",
    name: "Cream lounge chair",
    img: "trk-chair-cream",
    color: "#3fc7df",
    eta: "April 11 · 3:40 PM",
    status: "prep",
    pin: "det",
    steps: stepsFor(-1, "Toledo, OH", ["06 April · 10:00", "08 April · 08:00", "10 April · 08:00", "11 April · 08:00"], "3:40PM"),
  },
  {
    id: "25696",
    name: "Rattan armchair",
    img: "trk-chair-rattan",
    color: "#fd5fe6",
    eta: "April 27 · 4:45 PM",
    status: "upcoming",
    pin: "dal",
    steps: stepsFor(-1, "Little Rock, AR", ["21 April · 10:00", "23 April · 08:00", "26 April · 08:00", "27 April · 08:00"], "4:45PM"),
  },
];

// Pins on the map; their positions come from real coordinates (scripts/build-map.mjs).
const pins = {
  sf: { city: "San Francisco", icon: "trk-pin-sf" },
  la: { city: "Los Angeles", icon: "trk-pin-la" },
  det: { city: "Detroit", icon: "trk-pin-det" },
  nyc: { city: "New York", icon: "trk-pin-nyc" },
  dal: { city: "Dallas", icon: "trk-pin-dal" },
};
const pinCities = new Set(Object.values(pins).map((p) => p.city));
const aspect = +(mapData.h / mapData.w).toFixed(4);

const periods = ["Today", "This week", "This month", "All time"] as const;
const sorts = ["Arrival date", "Order date", "Status"] as const;
const statusOrder: TrackStatus[] = ["transit", "progress", "prep", "upcoming"];

function useMedia(q: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return on;
}

export function TrackingView() {
  const desk = useMedia("(min-width: 1440px)");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<TrackStatus | null>(null);
  const [period, setPeriod] = useState<(typeof periods)[number]>("This week");
  const [sort, setSort] = useState<(typeof sorts)[number]>("Arrival date");
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [open, setOpen] = useState<string | null>("89746");
  const [showMap, setShowMap] = useState(true);
  const [phoneView, setPhoneView] = useState<"list" | "map">("list");
  const [flash, setFlash] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase().replace("#", "");
    let l = trackOrders.filter(
      (o) => (!status || o.status === status) && (!q || o.id.includes(q) || o.name.toLowerCase().includes(q)),
    );
    if (sort === "Status") l = [...l].sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status));
    if (sort === "Order date") l = [...l].reverse();
    if (sort === "Arrival date") {
      const t = (o: TrackOrder) => new Date(`${o.eta.split(" · ")[0]} 2026`).getTime();
      l = [...l].sort((a, b) => t(a) - t(b));
    }
    return l;
  }, [query, status, sort]);

  const count = (s: TrackStatus) => trackOrders.filter((o) => o.status === s).length;
  const allOn = list.length > 0 && list.every((o) => selected.has(o.id));
  const toggleAll = () => setSelected(allOn ? new Set() : new Set(list.map((o) => o.id)));
  const suggest = (q: string): Suggestion[] =>
    trackOrders
      .filter((o) => o.id.includes(q.replace("#", "")) || o.name.toLowerCase().includes(q.toLowerCase()))
      .map((o) => ({ label: `#${o.id}`, hint: o.name, img: `/images/${o.img}.webp` }));

  // A pin on the map opens its order card and brings it into view.
  const focusOrder = (id: string) => {
    setOpen(id);
    setFlash(id);
    setPhoneView("list");
    window.setTimeout(() => {
      document.getElementById(`trk-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
    window.setTimeout(() => setFlash(null), 1400);
  };

  const controls = (
    <>
      <button type="button" onClick={toggleAll} aria-pressed={allOn} className={`${secondaryBtn} shrink-0 gap-1.5`}>
        {allOn ? "Clear all" : "Select all"}
        <Icon name="trk-chevron-down" size={20} tint="currentColor" />
      </button>
      <Menu
        label="Period"
        trigger={(p) => (
          <button type="button" {...p} className={`${secondaryBtn} shrink-0 gap-1.5`}>
            <Icon name="trk-calendar" size={20} tint="currentColor" />
            {period}
            <Icon name="trk-arrow" size={20} tint="currentColor" />
          </button>
        )}
        items={periods.map((l) => ({ label: l, on: period === l, onSelect: () => setPeriod(l) }))}
      />
      <Menu
        label="Status"
        trigger={(p) => (
          <button type="button" {...p} className={`${secondaryBtn} shrink-0 gap-1 px-3 font-medium md:min-w-[120px]`}>
            <span aria-hidden="true" className="size-2 rounded-full border-[1.5px] border-nav bg-[#76b8a0]" />
            <span className="text-sm leading-6 tracking-[0.6px]">{status ? badge[status].label : "Status"}</span>
            <Icon name="trk-arrow2" size={20} tint="currentColor" />
          </button>
        )}
        items={[
          { label: "All statuses", on: !status, onSelect: () => setStatus(null) },
          ...statusOrder.map((k) => ({ label: badge[k].label, on: status === k, onSelect: () => setStatus(k) })),
        ]}
      />
      <Menu
        label="Sort by"
        align="right"
        trigger={(p) => (
          <button type="button" {...p} className={`${secondaryBtn} shrink-0 gap-1.5`}>
            <Icon name="trk-location" size={20} tint="currentColor" />
            Sort by: {sort}
            <Icon name="trk-chevron" size={20} tint="currentColor" />
          </button>
        )}
        items={sorts.map((l) => ({ label: l, on: sort === l, onSelect: () => setSort(l) }))}
      />
    </>
  );

  const cards = (
    <ul className="flex flex-col gap-4">
      {list.map((o) => (
        <li key={o.id} id={`trk-${o.id}`}>
          <TrackCard
            o={o}
            open={open === o.id}
            onToggle={() => setOpen(open === o.id ? null : o.id)}
            selected={selected.has(o.id)}
            flash={flash === o.id}
            fullByDefault={desk}
          />
        </li>
      ))}
      {list.length === 0 && (
        <li className="rounded-xl border border-dashed border-[rgb(181_170_159/0.6)] px-6 py-10 text-center font-body text-base text-text-secondary">
          No deliveries match.{" "}
          <button
            type="button"
            className="font-medium text-text-primary underline"
            onClick={() => {
              setQuery("");
              setStatus(null);
            }}
          >
            Clear filters
          </button>
        </li>
      )}
    </ul>
  );

  return (
    <div className="dash-rise mx-auto w-full desk:max-w-[1760px] px-[18px] pt-4 pb-6 md:px-10 md:pt-6 md:pb-10">
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {["Orders", "Shopping & Security"].map((label) => (
            <li key={label} className="flex items-center">
              <a href="/account/orders" className="text-border-input hover:text-text-primary hover:underline">
                {label}
              </a>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            Track Deliveries
          </li>
        </ol>
      </nav>

      {/* Page head */}
      <section className="relative z-20 md:mt-10 md:flex md:flex-col md:gap-5 md:rounded-2xl md:border md:border-[rgb(181_170_159/0.35)] md:bg-nav md:p-8 desk:flex-row desk:items-center desk:justify-between desk:gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="type-page text-text-primary">
            <span className="md:hidden">Track</span>
            <span className="hidden md:inline">Tracking deliveries</span>
          </h1>
          <p className="mt-3 hidden font-body text-base leading-6 text-text-secondary md:block">
            Here&rsquo;s where you can track your orders
          </p>
        </div>
        <div className="-mx-[18px] mt-3 flex items-center gap-2.5 overflow-x-auto px-[18px] pb-1 [scrollbar-width:none] md:mx-0 md:mt-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 desk:justify-end">
          {controls}
          <ViewToggle map={showMap} setMap={setShowMap} />
        </div>
        {/* Phone: List / Map switch */}
        <div role="tablist" aria-label="View" className="relative mt-4 grid grid-cols-2 rounded-full bg-[rgb(121_114_103/0.13)] p-1 md:hidden">
          <span
            aria-hidden="true"
            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-nav shadow-[0_2px_8px_rgb(47_39_34/0.12)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${phoneView === "map" ? "translate-x-full" : ""}`}
          />
          {(["list", "map"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={phoneView === v}
              onClick={() => setPhoneView(v)}
              className={`relative flex h-12 items-center justify-center gap-2 font-heading text-base transition-colors ${phoneView === v ? "text-text-primary" : "text-text-secondary"}`}
            >
              <Icon name={v === "list" ? "trk-list" : "trk-map"} size={22} tint="currentColor" />
              {v === "list" ? "List" : "Map"}
            </button>
          ))}
        </div>
      </section>

      {/* Deliveries */}
      <section className="relative z-10 mt-4 md:mt-6 md:rounded-2xl md:border md:border-[rgb(181_170_159/0.35)] md:bg-nav md:p-8">
        <div className="hidden flex-wrap items-center gap-3 md:flex">
          <SearchField
            label="Search deliveries"
            placeholder="Search..."
            value={query}
            onChange={setQuery}
            suggest={suggest}
            recent={["#89746", "Lumi armchair"]}
            className="w-full lg:w-[260px] desk:w-[294px]"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <FilterChip on={!status} onClick={() => setStatus(null)} label="All" count={trackOrders.length} />
            <FilterChip on={status === "transit"} onClick={() => setStatus(status === "transit" ? null : "transit")} label="In transit" count={count("transit")} />
            <FilterChip on={status === "upcoming"} onClick={() => setStatus(status === "upcoming" ? null : "upcoming")} label="Upcoming" count={count("upcoming")} />
            <FilterChip on={status === "prep"} onClick={() => setStatus(status === "prep" ? null : "prep")} label="In preparation" count={count("prep")} />
          </div>
          <a
            href="/help"
            className="ml-auto inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 font-body text-sm font-medium whitespace-nowrap text-text-primary underline-offset-4 transition-colors hover:bg-[rgb(237_209_170/0.28)]"
          >
            <Icon name="trk-download" size={18} tint="currentColor" />
            Delivery &amp; FAQs
          </a>
        </div>

        {/* Desktop: cards beside the map */}
        {desk ? (
          <div className={`mt-8 grid gap-6 ${showMap ? "grid-cols-[minmax(340px,462px)_5px_minmax(400px,1fr)]" : "grid-cols-1"}`}>
            {showMap ? (
              <>
                <ScrollList>{cards}</ScrollList>
                <div className="h-[clamp(640px,calc(100vh-180px),1014px)]">
                  <LiveMap onPin={focusOrder} zoomBase={1.12} fx={0.49} fy={0.58} />
                </div>
              </>
            ) : (
              <div className="[&>ul]:grid [&>ul]:grid-cols-[repeat(auto-fill,minmax(380px,1fr))] [&>ul]:items-start">{cards}</div>
            )}
          </div>
        ) : (
          <>
            {/* Tablet: map on top, then the list */}
            <div className="mt-6 hidden md:block">
              <Collapse open={showMap}>
                <div className="h-[clamp(360px,52vw,560px)] overflow-hidden rounded-t-2xl">
                  <LiveMap onPin={focusOrder} zoomBase={1} fx={0.5} fy={0.57} squareBottom />
                </div>
              </Collapse>
              <button
                type="button"
                aria-expanded={showMap}
                onClick={() => setShowMap(!showMap)}
                className={`flex h-8 w-full items-center justify-center gap-1 border border-border-mild bg-[rgb(121_114_103/0.07)] font-body text-sm font-medium text-text-primary transition-colors hover:bg-[rgb(121_114_103/0.13)] ${showMap ? "rounded-b-2xl border-t-0" : "rounded-2xl"}`}
              >
                {showMap ? "Hide map" : "Show map"}
                <Icon name="trk-chevron-down" size={16} tint="currentColor" className={`transition-transform duration-300 ${showMap ? "" : "rotate-180"}`} />
              </button>
              <SearchField
                label="Search orders"
                placeholder="Search orders..."
                value={query}
                onChange={setQuery}
                suggest={suggest}
                className="mt-4 w-full"
              />
            </div>

            <div className={`md:mt-4 ${phoneView === "map" ? "hidden md:block" : ""}`}>{cards}</div>

            {phoneView === "map" && (
              <div className="-mx-[18px] mt-4 h-[calc(100dvh-348px)] min-h-[380px] md:hidden">
                <LiveMap onPin={focusOrder} zoomBase={4.4} fx={0.27} fy={0.63} flat />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

// Figma "Map/List" segmented button: the active half fills dark.
function ViewToggle({ map, setMap }: { map: boolean; setMap: (v: boolean) => void }) {
  const seg = "flex h-10 items-center gap-1.5 rounded-full font-body text-sm font-medium transition-colors duration-200";
  return (
    <div role="group" aria-label="View" className="hidden shrink-0 items-center gap-0.5 rounded-full border border-[rgb(181_170_159/0.55)] bg-white p-0.5 md:flex">
      <button
        type="button"
        aria-pressed={map}
        onClick={() => setMap(true)}
        className={`${seg} h-9 pr-4 pl-3 ${map ? "bg-[rgb(237_209_170/0.5)] text-text-primary" : "text-text-secondary hover:bg-[rgb(237_209_170/0.22)]"}`}
      >
        <Icon name="trk-map" size={20} tint="currentColor" />
        Map
      </button>
      <button
        type="button"
        aria-pressed={!map}
        aria-label="List"
        onClick={() => setMap(false)}
        className={`${seg} h-9 px-3 ${!map ? "bg-[rgb(237_209_170/0.5)] text-text-primary" : "text-text-secondary hover:bg-[rgb(237_209_170/0.22)]"}`}
      >
        <Icon name="trk-list" size={20} tint="currentColor" />
      </button>
    </div>
  );
}

// Figma "Applied filter" chip.
function FilterChip({ label, count, on, onClick }: { label: string; count: number; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 font-body text-sm whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] ${
        on
          ? "border-transparent bg-[rgb(237_209_170/0.5)] font-medium text-text-primary"
          : "border-[rgb(181_170_159/0.55)] bg-white text-text-secondary hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] hover:text-text-primary"
      }`}
    >
      {label}
      <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs tabular-nums ${on ? "bg-btn-primary text-text-inverse" : "bg-[rgb(121_114_103/0.1)] text-text-secondary"}`}>
        {count}
      </span>
    </button>
  );
}

// Figma "Order cads": coloured edge, thumbnail, ID, ETA and status; opens to the delivery timeline.
// Below desktop only the first two steps show, with "View full tracking" for the rest.
function TrackCard({
  o,
  open,
  onToggle,
  selected,
  flash,
  fullByDefault,
}: {
  o: TrackOrder;
  open: boolean;
  onToggle: () => void;
  selected: boolean;
  flash: boolean;
  fullByDefault: boolean;
}) {
  const [full, setFull] = useState(false);
  const b = badge[o.status];
  const id = `trk-steps-${o.id}`;
  const showAll = fullByDefault || full;
  return (
    <article
      className={`relative overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow,transform] duration-500 ${
        flash ? "-translate-y-0.5 border-[rgb(181_170_159/0.5)] bg-nav shadow-[0_14px_36px_rgb(47_39_34/0.12)]" : selected ? "border-text-accent bg-nav" : "border-[rgb(181_170_159/0.35)] bg-nav hover:border-[rgb(181_170_159/0.7)]"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="group flex w-full items-center gap-4 p-5 text-left md:p-6"
      >
        <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[rgb(121_114_103/0.06)]">
          <img src={`/images/${o.img}.webp`} alt="" width={64} height={64} className="size-full object-cover" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-2 font-heading text-base leading-6 text-text-primary">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: o.color }} />
            <span className="truncate">{o.name}</span>
          </span>
          <span className="mt-0.5 font-body text-sm leading-5 text-text-secondary">
            Order #{o.id} · Arrives {o.eta}
          </span>
          <span className="mt-2.5">
            <Chip tone={chipTone[o.status]}>{b.label}</Chip>
          </span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center self-start rounded-full transition-colors group-hover:bg-btn-secondary">
          <Icon name="trk-chevron-down-sm" size={20} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      <Collapse open={open} id={id}>
        <div className="mx-5 border-t border-[rgb(181_170_159/0.35)] md:mx-6">
          <ol className="flex flex-col pt-6 pb-6">
            {o.steps.slice(0, 2).map((s, i) => (
              <TimelineStep key={s.title} s={s} last={!showAll && i === 1} />
            ))}
          </ol>
          {!fullByDefault && (
            <>
              <Collapse open={full}>
                <ol className="-mt-6 flex flex-col pb-6">
                  {o.steps.slice(2).map((s, i) => (
                    <TimelineStep key={s.title} s={s} last={i === 1} />
                  ))}
                </ol>
              </Collapse>
              <button
                type="button"
                aria-expanded={full}
                onClick={() => setFull(!full)}
                className="-mx-5 mb-0 flex h-12 w-[calc(100%+40px)] items-center justify-center gap-1.5 border-t border-[rgb(181_170_159/0.35)] font-body text-sm font-medium text-text-primary transition-colors hover:bg-[rgb(237_209_170/0.22)] md:-mx-6 md:w-[calc(100%+48px)]"
              >
                {full ? "Show less" : "View full tracking"}
                <Icon name="trk-chevron-down" size={18} tint="#99743d" className={`transition-transform duration-300 ${full ? "rotate-180" : ""}`} />
              </button>
            </>
          )}
          {fullByDefault && (
            <ol className="-mt-6 flex flex-col pb-6">
              {o.steps.slice(2).map((s, i) => (
                <TimelineStep key={s.title} s={s} last={i === 1} />
              ))}
            </ol>
          )}
        </div>
      </Collapse>
    </article>
  );
}

const stepStyle: Record<StepState, { box: string; title: string; text: string; tint?: string }> = {
  done: { box: "bg-[rgb(185_228_198/0.28)]", title: "text-[#10654d]", text: "text-text-primary", tint: "#10654d" },
  active: { box: "bg-[rgb(205_230_247/0.41)]", title: "text-[#298edc]", text: "text-text-primary", tint: "#4890d4" },
  todo: { box: "bg-[rgb(121_114_103/0.13)]", title: "text-[rgb(166_162_158/0.82)]", text: "text-[rgb(166_162_158/0.82)]", tint: "#a6a29e" },
};

function TimelineStep({ s, last }: { s: Step; last: boolean }) {
  const st = stepStyle[s.state];
  return (
    <li className={`relative flex gap-3.5 ${last ? "" : "pb-6"}`} aria-current={s.state === "active" ? "step" : undefined}>
      {!last && (
        <span aria-hidden="true" className="absolute top-11 bottom-1.5 left-[18px] border-l border-dashed border-[rgb(166_162_158/0.5)]" />
      )}
      <span className={`relative flex size-9 shrink-0 items-center justify-center rounded-full ${st.box}`}>
        {s.state === "active" && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[rgb(72_144_212/0.18)] [animation-duration:2.2s]" />}
        <Icon name={s.icon} size={20} tint={st.tint} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={`font-body text-sm leading-[18px] font-medium ${st.title}`}>{s.title}</span>
        <span className={`mt-0.5 font-body text-sm leading-5 ${s.state === "todo" ? st.text : "text-text-primary"}`}>{s.desc}</span>
        <span className={`mt-0.5 font-body text-xs leading-4 ${s.state === "todo" ? st.text : "text-text-secondary"}`}>{s.date}</span>
      </span>
      <span className="sr-only">{s.state === "done" ? "Completed" : s.state === "active" ? "Current step" : "Not reached yet"}</span>
    </li>
  );
}

// Figma "Slider": the card column scrolls on its own, with a 5px track and a dark thumb you can drag.
function ScrollList({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ top: 0, h: 1 });
  const drag = useRef<{ y: number; top: number } | null>(null);

  const measure = () => {
    const el = box.current;
    if (!el) return;
    const ratio = el.clientHeight / el.scrollHeight;
    setThumb({ h: Math.min(1, ratio), top: el.scrollTop / el.scrollHeight });
  };
  useEffect(() => {
    measure();
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <div
        ref={box}
        onScroll={measure}
        className="-m-4 h-[calc(clamp(640px,calc(100vh-180px),1014px)+32px)] overflow-y-auto overscroll-contain p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className="relative h-[clamp(640px,calc(100vh-180px),1014px)] rounded-full bg-[rgb(229_224_213/0.35)]"
        onPointerDown={(e) => {
          const el = box.current;
          if (!el || e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          el.scrollTo({ top: ((e.clientY - r.top) / r.height) * el.scrollHeight - el.clientHeight / 2, behavior: "smooth" });
        }}
      >
        {thumb.h < 1 && (
          <span
            className="absolute inset-x-0 cursor-grab touch-none rounded-full bg-[rgb(121_114_103/0.35)] transition-colors hover:bg-[rgb(121_114_103/0.55)] active:cursor-grabbing"
            style={{ top: `${thumb.top * 100}%`, height: `${Math.max(thumb.h * 100, 8)}%` }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { y: e.clientY, top: box.current?.scrollTop ?? 0 };
            }}
            onPointerMove={(e) => {
              const el = box.current;
              if (!drag.current || !el) return;
              const track = e.currentTarget.parentElement!.clientHeight;
              el.scrollTop = drag.current.top + ((e.clientY - drag.current.y) / track) * el.scrollHeight;
            }}
            onPointerUp={() => (drag.current = null)}
          />
        )}
      </div>
    </>
  );
}

// Figma "Map": live tracking card, controls (locate, refresh, zoom), coloured pins, the NYC → LA
// route with the moving truck pointer, and the route progress card at the bottom.
function LiveMap({
  onPin,
  zoomBase,
  fx = 0.5,
  fy,
  flat,
  squareBottom,
}: {
  onPin: (id: string) => void;
  zoomBase: number;
  fx?: number;
  fy: number;
  flat?: boolean;
  squareBottom?: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const z = zoomBase * zoom;
  const refresh = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1200);
  };
  const ctrl =
    "flex size-11 items-center justify-center rounded-full bg-white/95 shadow-[0_4px_16px_rgb(47_39_34/0.1)] backdrop-blur transition-[background-color,transform] duration-200 hover:bg-[rgb(250_240_226)] active:scale-95";

  return (
    <div
      className={`relative size-full overflow-hidden bg-[#ded7cc] [container-type:size] ${flat ? "" : "border border-[rgb(181_170_159/0.35)]"} ${
        flat ? "" : squareBottom ? "rounded-t-2xl border-b-0" : "rounded-2xl"
      }`}
    >
      {/* Real map (Natural Earth 1:50m, Mercator) in Oaklen's palette. It covers the frame and keeps
          the route in view at every size; pins, labels and the route sit on the same canvas. */}
      <div
        className="absolute transition-[width,height,left,top] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={
          {
            "--w": `calc(max(100cqw, ${(100 / aspect).toFixed(2)}cqh) * ${z})`,
            width: "var(--w)",
            height: `calc(var(--w) * ${aspect})`,
            left: `calc(50cqw - ${fx + (0.47 - fx) * (1 - 1 / zoom)} * var(--w))`,
            top: `calc(50cqh - ${fy + (0.52 - fy) * (1 - 1 / zoom)} * var(--w) * ${aspect})`,
          } as React.CSSProperties
        }
      >
        <img src="/images/trk-map.svg" alt="" className="absolute inset-0 size-full select-none" draggable={false} />
        {mapData.labels.map((l) =>
          l.kind === "small" && z < 2 ? null : (
            <MapLabel key={l.name} l={l} pin={pinCities.has(l.name)} />
          ),
        )}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${mapData.w} ${mapData.h}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <path d={mapData.route} fill="none" stroke="#f0af24" strokeWidth={2.4} strokeDasharray="9 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="motion-safe:animate-[route-dash_1.4s_linear_infinite]" />
        </svg>
        <span
          aria-hidden="true"
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${mapData.pointer.x * 100}%`, top: `${mapData.pointer.y * 100}%`, width: 72 }}
        >
          <span className="absolute inset-[18%] animate-ping rounded-full bg-[rgb(247_190_66/0.35)] [animation-duration:2.4s]" />
          <img src="/icons/trk-pointer.svg" alt="" width={72} height={74} className="relative block" style={{ transform: `rotate(${mapData.pointer.angle - 175}deg)` }} />
        </span>
        {(Object.keys(pins) as (keyof typeof pins)[]).map((k) => {
          const p = pins[k];
          const at = mapData.pins[k];
          const order = trackOrders.find((o) => o.pin === k);
          const label = order ? `${p.city}: order #${order.id}` : `${p.city}: departure`;
          return (
            <button
              key={k}
              type="button"
              aria-label={label}
              onClick={() => order && onPin(order.id)}
              onMouseEnter={() => setHover(k)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(k)}
              onBlur={() => setHover(null)}
              className="absolute -translate-x-1/2 -translate-y-full px-1 pt-1 transition-transform duration-200 hover:-translate-y-[calc(100%+3px)]"
              style={{ left: `${at.x * 100}%`, top: `${at.y * 100}%` }}
            >
              <img src={`/icons/${p.icon}.svg`} alt="" width={24} height={24} className="block drop-shadow-[0_2px_3px_rgb(47_39_34/0.25)]" />
              {hover === k && (
                <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 animate-[pop-in_200ms_ease-out] rounded-md bg-btn-primary px-2 py-1 font-body text-xs whitespace-nowrap text-text-inverse">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Live tracking card */}
      <div className="absolute top-4 left-4 flex flex-col gap-1 rounded-2xl bg-white/95 px-5 py-4 shadow-[0_8px_28px_rgb(47_39_34/0.1)] backdrop-blur md:top-5 md:left-5">
        <p className="font-heading text-base leading-6 text-text-primary">Live tracking</p>
        <p className="flex items-center gap-2 font-body text-sm leading-5 text-text-secondary">
          <span aria-hidden="true" className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#76b8a0] opacity-60 [animation-duration:2.4s]" />
            <span className="relative size-2 rounded-full bg-[#5aa17d]" />
          </span>
          {Object.keys(pins).length} active deliveries
        </p>
      </div>

      {/* Controls */}
      <div className="absolute top-4 right-4 flex flex-col items-center gap-2.5 md:top-5 md:right-5">
        <button type="button" aria-label="Center on my deliveries" onClick={() => setZoom(1)} className={ctrl}>
          <Icon name="trk-gps" size={24} />
        </button>
        <button type="button" aria-label={loading ? "Refreshing" : "Refresh locations"} onClick={refresh} className={ctrl}>
          <Icon name="trk-loader" size={24} className={loading ? "animate-spin" : ""} />
        </button>
        <div className="flex flex-col overflow-hidden rounded-full bg-white/95 shadow-[0_4px_16px_rgb(47_39_34/0.1)] backdrop-blur">
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom >= 2.5}
            onClick={() => setZoom((v) => Math.min(2.5, +(v + 0.5).toFixed(1)))}
            className="flex size-11 items-center justify-center transition-colors hover:bg-[rgb(250_240_226)] disabled:opacity-40"
          >
            <Icon name="trk-plus" size={24} />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => setZoom((v) => Math.max(1, +(v - 0.5).toFixed(1)))}
            className="flex size-11 items-center justify-center border-t border-[rgb(181_170_159/0.3)] transition-colors hover:bg-[rgb(250_240_226)] disabled:opacity-40"
          >
            <Icon name="trk-minus" size={24} />
          </button>
        </div>
      </div>

      {/* Route progress card */}
      <div className="absolute inset-x-4 bottom-4 mx-auto max-w-[480px] rounded-2xl bg-white/95 px-5 py-4 shadow-[0_8px_28px_rgb(47_39_34/0.1)] backdrop-blur md:bottom-5 desk:bottom-8">
        <div className="flex items-center gap-4 font-body text-sm text-text-primary">
          <span>NYC</span>
          <span
            role="progressbar"
            aria-label="Order #89746, New York to Los Angeles"
            aria-valuenow={87}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative h-1 flex-1 rounded-full bg-[rgb(229_224_213/0.87)]"
          >
            <span className="absolute inset-y-0 left-0 w-[87%] rounded-full bg-[#d29d47]" />
            <img src="/icons/trk-knob.svg" alt="" width={14} height={14} className="absolute top-1/2 left-[87%] size-3.5 -translate-x-1/2 -translate-y-1/2" />
          </span>
          <span className="whitespace-nowrap">Los Angeles</span>
        </div>
      </div>
    </div>
  );
}

// Place names drawn over the map: countries spaced out, water in italic serif, cities with a dot.
function MapLabel({ l, pin }: { l: (typeof mapData.labels)[number]; pin: boolean }) {
  const pos = { left: `${l.x * 100}%`, top: `${l.y * 100}%` };
  if (l.kind === "country")
    return (
      <span aria-hidden="true" style={pos} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-heading text-[12px] tracking-[0.28em] whitespace-nowrap text-[rgb(109_101_97/0.7)] uppercase">
        {l.name}
      </span>
    );
  if (l.kind === "water")
    return (
      <span aria-hidden="true" style={pos} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-[family-name:freight-big-pro,var(--font-accent-serif),Georgia,serif] text-[15px] tracking-[0.12em] whitespace-nowrap text-[#86776a] italic">
        {l.name}
      </span>
    );
  return (
    <span aria-hidden="true" style={pos} className="pointer-events-none absolute flex -translate-x-[3px] -translate-y-1/2 items-center gap-1.5">
      <span className={`size-1.5 shrink-0 rounded-full ${pin ? "opacity-0" : "bg-[#9d9187]"}`} />
      <span className={`font-body whitespace-nowrap text-text-secondary [text-shadow:0_0_3px_#faf8f4,0_0_3px_#faf8f4] ${l.kind === "small" ? "text-[10px]" : "text-[11px]"} ${pin ? "pl-2.5 font-medium text-text-primary" : ""}`}>
        {l.name}
      </span>
    </span>
  );
}
