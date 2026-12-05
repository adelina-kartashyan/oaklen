"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { orders, statusStyles, type OrderStatus } from "@/lib/orders";
import { DateRangeButton } from "./Calendar";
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
  wideCols,
  WideRow,
} from "./parts";

// Figma "User dashboard_orders" (desktop 1920, tablet 1200, mobile 390).
// The list area is a container: when it is wide enough (desktop with the side menu) it shows every
// column; narrower (tablet) it keeps Product, Status, Arrival and Price and folds the rest into an
// expandable row; on the phone each order is a card.

const tabs = [
  { key: "all", label: "All orders", count: 81 },
  { key: "pickups", label: "Pickups", count: 8 },
  { key: "returns", label: "Returns", count: 2 },
] as const;
type TabKey = (typeof tabs)[number]["key"];

const sorts = [
  "Newest first",
  "Oldest first",
  "Price: high to low",
  "Price: low to high",
] as const;


export function OrdersView() {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [sort, setSort] = useState<(typeof sorts)[number]>("Newest first");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(["45698"]),
  );
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [range, setRange] = useState<[Date | null, Date | null]>([null, null]);
  const [filters, setFilters] = useState<Filters>(() => ({
    ...emptyFilters,
    sort: "Newest first",
  }));
  // "See delivered" on the dashboard home opens Orders filtered to what can be bought again.
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("status");
    if (s) setFilters((f) => ({ ...f, status: s }));
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let l = orders.filter((o) => {
      if (
        tab === "pickups" &&
        o.delivery !== "pickup" &&
        o.delivery !== "scheduled"
      )
        return false;
      if (tab === "returns" && o.status !== "canceled") return false;
      if (status && o.status !== status) return false;
      if (!matchFilters(o, filters)) return false;
      if (range[0] && range[1]) {
        const t = new Date(o.date).getTime();
        if (t < range[0].getTime() || t > range[1].getTime()) return false;
      }
      return (
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.id.includes(q.replace("#", ""))
      );
    });
    if (sort === "Oldest first") l = [...l].reverse();
    if (sort === "Price: high to low")
      l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "Price: low to high")
      l = [...l].sort((a, b) => a.price - b.price);
    return l;
  }, [tab, query, status, sort, filters, range]);

  const allOn = list.length > 0 && list.every((o) => selected.has(o.id));
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const toggleAll = () =>
    setSelected(allOn ? new Set() : new Set(list.map((o) => o.id)));

  const rowProps = { selected, toggle, expanded, setExpanded };

  return (
    <div className="dash-rise mx-auto w-full desk:max-w-[1760px] px-[18px] pt-4 pb-6 md:px-10 md:pt-6 md:pb-10">
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {["Orders", "Shopping & Security"].map((label) => (
            <li key={label} className="flex items-center">
              <a
                href="#orders"
                className="text-border-input hover:text-text-primary hover:underline"
              >
                {label}
              </a>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            Orders
          </li>
        </ol>
      </nav>

      {/* Heading card */}
      <section className="relative z-20 flex flex-col gap-4 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav p-5 md:mt-8 md:gap-7 md:px-6 md:py-7">
        <div className="flex items-center justify-between gap-4">
          <h1 className="type-page text-text-primary">
            Orders
          </h1>
          <div className="ml-auto hidden items-center gap-3 md:flex">
            <button type="button" className={`${secondaryBtn} w-[105px]`}>
              <Icon
                name="dash-export"
                size={20}
                tint="currentColor"
                className="h-6 w-5"
              />
              Export
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${secondaryBtn} w-[105px]`}
            >
              <Icon name="dash-print" size={20} tint="currentColor" />
              Print
            </button>
            <button
              type="button"
              className="btn-liquid inline-flex h-10 items-center justify-center gap-1 rounded-btn bg-btn-primary pr-[18px] pl-3 font-heading text-base whitespace-nowrap text-text-inverse"
            >
              <Icon name="dash-plus" size={20} />
              Create order
            </button>
          </div>
          <div className="md:hidden">
            <Menu
              label="More actions"
              align="right"
              trigger={(p) => (
                <button
                  type="button"
                  {...p}
                  aria-label="More actions"
                  className={`${secondaryBtn} size-10 px-0`}
                >
                  <Icon name="dash-meatballs" size={20} tint="currentColor" />
                </button>
              )}
              items={["Create order", "Export", "Print"].map((l) => ({
                label: l,
                onSelect: l === "Print" ? () => window.print() : undefined,
              }))}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 md:gap-6 @min-[1380px]/main:flex-row @min-[1380px]/main:flex-wrap @min-[1380px]/main:items-center @min-[1380px]/main:justify-between">
          <SearchField
            id="orders-search"
            label="Search orders"
            placeholder="Search..."
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            recent={recentOrderSearches}
            suggest={orderSuggestions}
            className="w-full md:w-[354px] @min-[1380px]/main:w-auto @min-[1380px]/main:max-w-[354px] @min-[1380px]/main:flex-[1_1_260px]"
          />

          {/* Filters: tablet and desktop */}
          <div className="hidden flex-wrap items-center gap-2.5 md:flex @min-[1380px]/main:flex-none @min-[1380px]/main:flex-nowrap @min-[1380px]/main:gap-3">
            <button
              type="button"
              onClick={toggleAll}
              aria-pressed={allOn}
              className={`${secondaryBtn}`}
            >
              {allOn ? "Clear all" : "Select all"}
              <Icon name="dash-chevron-btn" size={20} tint="currentColor" />
            </button>
            <DateRangeButton
              from={range[0]}
              to={range[1]}
              onChange={(a, b) => {
                setRange([a, b]);
                setPage(1);
              }}
              className={secondaryBtn}
            >
              {(label, open) => (
                <>
                  <Icon name="dash-calendar" size={20} tint="currentColor" />
                  {label}
                  <Icon
                    name="dash-chevron-btn"
                    size={20}
                    tint="currentColor"
                    className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                  />
                </>
              )}
            </DateRangeButton>
            <Menu
              label="Status"
              trigger={(p) => (
                <button
                  type="button"
                  {...p}
                  className={`${secondaryBtn} gap-1 px-2.5 font-medium`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full border-[1.5px] border-nav bg-[#76b8a0]"
                  />
                  <span className="text-sm leading-6 tracking-[0.6px]">
                    {status ? statusStyles[status].label : "Status"}
                  </span>
                  <Icon name="dash-arrow-right" size={20} tint="currentColor" />
                </button>
              )}
              items={[
                {
                  label: "All statuses",
                  on: !status,
                  onSelect: () => setStatus(null),
                },
                ...(Object.keys(statusStyles) as OrderStatus[]).map((k) => ({
                  label: statusStyles[k].label,
                  on: status === k,
                  onSelect: () => setStatus(k),
                })),
              ]}
            />
            <button
              type="button"
              className={`${secondaryBtn}`}
            >
              <Icon name="dash-location" size={20} tint="currentColor" />
              Address
              <Icon name="dash-chevron-btn" size={20} tint="currentColor" />
            </button>
            <button
              type="button"
              className={`${secondaryBtn} px-2 @min-[1380px]/main:w-[188px]`}
            >
              <Icon name="dash-filter" size={20} tint="currentColor" />
              Saved filters(12)
            </button>
            <button
              type="button"
              className={`${secondaryBtn} @min-[1380px]/main:w-[165px]`}
            >
              <Icon name="dash-meatballs" size={20} tint="currentColor" />
              More filters
              <Icon name="dash-chevron-btn" size={20} tint="currentColor" />
            </button>
          </div>

          {/* Sort and filters: phone (bottom sheet) */}
          <div className="px-0.5 md:hidden">
            <FilterPanel
              value={filters}
              sorts={sorts}
              onApply={(f) => {
                setFilters(f);
                if (f.sort) setSort(f.sort as (typeof sorts)[number]);
                setPage(1);
              }}
              trigger={(p) => (
                <button
                  type="button"
                  {...p}
                  className="inline-flex items-center gap-1 rounded-full border border-[rgb(166_162_158/0.82)] bg-nav p-3 font-body text-base leading-6 text-text-primary transition-[border-color,transform] duration-200 active:scale-95 aria-expanded:border-text-accent"
                >
                  <Icon name="dash-filter24" size={24} />
                  Sort
                  <span
                    key={list.length}
                    className="flex h-6 min-w-6 animate-[pop-in_300ms_cubic-bezier(0.34,1.56,0.64,1)] items-center justify-center rounded-2xl bg-[#d29d47] px-2 font-body text-xs font-semibold text-white"
                  >
                    {list.length}
                  </span>
                </button>
              )}
            />
          </div>
        </div>
      </section>

      {/* Orders list */}
      <section
        aria-label="Orders"
        className="mt-4 rounded-t-2xl border border-[rgb(181_170_159/0.35)] bg-nav md:mt-6 md:rounded-2xl"
      >
        <div className="px-[18px] pt-6 md:px-6 md:pt-7 md:pb-0">
          <div
            role="tablist"
            aria-label="Order type"
            className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[rgb(181_170_159/0.35)] md:gap-6"
          >
            {tabs.map((t) => {
              const on = tab === t.key;
              return (
                <button
                  key={t.key}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  onClick={() => {
                    setTab(t.key);
                    setPage(1);
                  }}
                  className={`relative -mb-px flex shrink-0 items-center gap-2 border-b-2 px-1 pt-1 pb-3.5 font-body text-base leading-6 transition-colors ${
                    on
                      ? "border-text-primary text-text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {t.label}
                  <span
                    className={`flex h-6 min-w-6 items-center justify-center rounded-full px-2 font-body text-sm font-medium tabular-nums transition-colors ${on ? "bg-btn-primary text-text-inverse" : "bg-[rgb(121_114_103/0.08)] text-text-secondary"}`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop: every column */}
          <div className="hidden @min-[1380px]/main:block">
            <div className="mt-4">
              <div
                className={`${wideCols} h-12 border-b border-[rgb(181_170_159/0.35)] pr-4 pl-7`}
              >
                <span className="p-2">
                  <Check
                    on={allOn}
                    onChange={toggleAll}
                    label="Select all orders"
                  />
                </span>
                {[
                  "Product",
                  "Order No",
                  "Date",
                  "Status",
                  "Delivery status",
                  "Arrival date",
                  "Quantity",
                  "Price",
                  "Reorder",
                ].map((h) => (
                  <span
                    key={h}
                    className="font-body text-sm leading-5 font-medium text-text-secondary"
                  >
                    {h}
                  </span>
                ))}
                <span className="pl-5 font-body text-sm leading-5 font-medium text-text-secondary">
                  Actions
                </span>
              </div>
            </div>
            <ul className="mt-1">
              {list.map((o) => (
                <WideRow key={o.id} o={o} {...rowProps} />
              ))}
            </ul>
          </div>

          {/* Tablet: fewer columns, the rest folds open */}
          <div className="hidden md:block @min-[1380px]/main:hidden">
            <div className="mt-4">
              <div
                className={`${compactCols} h-12 border-b border-[rgb(181_170_159/0.35)] pr-4 pl-7`}
              >
                <span className="p-2">
                  <Check
                    on={allOn}
                    onChange={toggleAll}
                    label="Select all orders"
                  />
                </span>
                {["Product", "Status", "Arrival date", "Price", "Actions"].map(
                  (h) => (
                    <span
                      key={h}
                      className="font-body text-sm leading-5 font-medium text-text-secondary"
                    >
                      {h}
                    </span>
                  ),
                )}
                <span />
              </div>
            </div>
            <ul className="mt-1">
              {list.map((o) => (
                <CompactRow key={o.id} o={o} {...rowProps} />
              ))}
            </ul>
          </div>

          {/* Phone: cards */}
          <ul className="mt-4 flex flex-col gap-2.5 pb-4 md:hidden">
            {list.map((o) => (
              <OrderCard
                key={o.id}
                o={o}
                on={selected.has(o.id)}
                toggle={() => toggle(o.id)}
              />
            ))}
          </ul>

          {list.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <p className="font-heading text-xl text-text-primary">
                No orders match
              </p>
              <p className="font-body text-sm text-text-secondary">
                Try another word or clear the filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus(null);
                  setTab("all");
                  setFilters({ ...emptyFilters, sort });
                  setRange([null, null]);
                }}
                className={`${secondaryBtn} mt-2`}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        <ListFooter shown={list.length} page={page} setPage={setPage} />
      </section>
    </div>
  );
}
