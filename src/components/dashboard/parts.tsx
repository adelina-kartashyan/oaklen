"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Collapse } from "@/components/ui/Collapse";
import { Icon } from "@/components/ui/Icon";
import { deliveryStyles, orders, statusStyles, type Order, type OrderStatus } from "@/lib/orders";
import { BottomSheet, useIsPhone } from "./BottomSheet";
import { toolbarBtn } from "@/components/ui/buttons";

// Pieces shared by the dashboard Orders and Home pages: table rows, phone cards, badges, menus.

export const money = (n: number) => `$${n}`;
export const shortArrival = (o: Order) =>
  o.arrival ? o.arrival.replace(/ \d{4}$/, "") : "No delivery";

// Secondary buttons fill dark on hover (Figma "secondary/bg-hover"); icons follow the text colour.
export const secondaryBtn = toolbarBtn;

export const wideCols =
  "grid grid-cols-[60px_minmax(130px,1.5fr)_minmax(70px,0.7fr)_minmax(120px,1fr)_minmax(150px,1.1fr)_minmax(150px,1.1fr)_minmax(120px,1fr)_minmax(56px,0.5fr)_minmax(64px,0.6fr)_112px_108px] items-center";
export const compactCols =
  "grid grid-cols-[52px_minmax(0,1.6fr)_minmax(136px,1fr)_minmax(0,1fr)_minmax(0,0.7fr)_48px_40px] items-center";

export type RowProps = {
  o: Order;
  selected: Set<string>;
  toggle: (id: string) => void;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
};

export function WideRow({ o, selected, toggle }: RowProps) {
  const on = selected.has(o.id);
  return (
    <li
      className={`${wideCols} group h-[80px] border-b border-[rgb(181_170_159/0.28)] pr-4 pl-7 transition-colors last:border-b-0 ${on ? "bg-[rgb(237_209_170/0.16)]" : "bg-nav hover:bg-[rgb(237_209_170/0.1)]"}`}
    >
      <span className="p-2">
        <Check
          on={on}
          onChange={() => toggle(o.id)}
          label={`Select ${o.name}`}
        />
      </span>
      <Product o={o} />
      <Cell>#{o.id}</Cell>
      <Cell>{o.date}</Cell>
      <span>
        <StatusBadge s={o.status} />
      </span>
      <span>
        <Delivery o={o} />
      </span>
      <Cell>{o.arrival ?? "—"}</Cell>
      <Cell className="pl-6">{o.quantity}</Cell>
      <Cell className="font-heading">{money(o.price)}</Cell>
      <span>
        <ReorderCompact on={on} name={o.name} />
      </span>
      <span>
        <RowMenu o={o} />
      </span>
    </li>
  );
}

export function CompactRow({ o, selected, toggle, expanded, setExpanded }: RowProps) {
  const on = selected.has(o.id);
  const open = expanded === o.id;
  const id = `order-more-${o.id}`;
  return (
    <li
      className={`border-b border-[rgb(181_170_159/0.28)] transition-colors last:border-b-0 ${on ? "bg-[rgb(237_209_170/0.16)]" : "bg-nav hover:bg-[rgb(237_209_170/0.1)]"}`}
    >
      <div className={`${compactCols} h-[80px] pr-4 pl-7`}>
        <span className="p-2">
          <Check
            on={on}
            onChange={() => toggle(o.id)}
            label={`Select ${o.name}`}
          />
        </span>
        <Product o={o} withId />
        <span>
          <StatusBadge s={o.status} />
        </span>
        <Cell>{o.arrival ?? "—"}</Cell>
        <Cell className="font-heading">{money(o.price)}</Cell>
        <span>
          <RowMenu o={o} compact />
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? "Hide" : "Show"} details for ${o.name}`}
          onClick={() => setExpanded(open ? null : o.id)}
          className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-[rgb(237_209_170/0.35)]"
        >
          <Icon
            name="dash-chevron-btn"
            size={20}
            className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      <Collapse open={open} id={id}>
        <dl className="mx-7 mb-5 grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl bg-[rgb(121_114_103/0.04)] px-6 py-5 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto] lg:items-center">
          <Detail label="Order date">{o.date}</Detail>
          <Detail label="Delivery">
            <Delivery o={o} />
          </Detail>
          <Detail label="Quantity">{o.quantity}</Detail>
          <div className="col-span-2 lg:col-span-1">
            <ReorderCompact on={on} name={o.name} />
          </div>
        </dl>
      </Collapse>
    </li>
  );
}

export function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-body text-xs leading-[18px] text-text-secondary uppercase">
        {label}
      </dt>
      <dd className="font-body text-sm leading-[18px] text-text-primary">
        {children}
      </dd>
    </div>
  );
}

export function Cell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`truncate pr-4 font-body text-sm leading-[18px] text-text-secondary ${className}`}
    >
      {children}
    </span>
  );
}

export function Thumb({ o }: { o: Order }) {
  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[rgb(121_114_103/0.06)]">
      <img
        src={`/images/${o.image}.webp`}
        alt=""
        className={`object-contain ${o.inset ? "w-[81%]" : "size-full"}`}
      />
    </span>
  );
}

export function Product({ o, withId }: { o: Order; withId?: boolean }) {
  const name = o.productId ? (
    <Link
      href={`/products/${o.productId}`}
      className="hover:text-text-primary hover:underline"
    >
      {o.name}
    </Link>
  ) : (
    o.name
  );
  return (
    <span className="flex min-w-0 items-center gap-3 pr-3">
      <Thumb o={o} />
      <span className="flex min-w-0 flex-col">
        <span
          className={`truncate font-body text-sm leading-5 font-medium text-text-primary ${withId ? "" : "max-w-[112px]"}`}
          title={o.name}
        >
          {name}
        </span>
        {withId && (
          <span className="font-body text-sm leading-5 text-text-secondary">
            #{o.id}
          </span>
        )}
      </span>
    </span>
  );
}

export function StatusBadge({ s, small, label }: { s: OrderStatus; small?: boolean; label?: string }) {
  const st = statusStyles[s];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border font-body text-sm leading-4 font-medium whitespace-nowrap ${st.cls} ${
        small ? "h-7 px-3" : "h-8 px-3.5"
      }`}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {label ?? st.label}
    </span>
  );
}

export function Delivery({ o }: { o: Order }) {
  const d = deliveryStyles[o.delivery];
  return (
    <span
      className="inline-flex h-8 items-center gap-2.5 font-body text-sm leading-4 font-medium whitespace-nowrap"
      style={{ color: d.text }}
    >
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ background: d.dot, boxShadow: `0 0 0 4px color-mix(in srgb, ${d.dot} 18%, transparent)` }}
      />
      {d.label}
    </span>
  );
}

export function ReorderCompact({ on, name }: { on: boolean; name: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1600);
    return () => window.clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      aria-label={`Reorder ${name}`}
      onClick={() => setDone(true)}
      className={`inline-flex h-9 w-[100px] items-center justify-center gap-1 rounded-full border px-3 font-heading text-sm transition-[background-color,color,border-color,transform] duration-200 active:scale-95 [&>span[aria-hidden=true]]:hidden ${
        on || done
          ? "border-btn-primary bg-btn-primary text-text-inverse"
          : "border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
      }`}
    >
      <Icon
        name={done ? "check" : "dash-repeat"}
        size={20}
        tint="currentColor"
        className={done ? "animate-[pop-in_250ms_ease-out]" : ""}
      />
      {done ? "Added" : "Reorder"}
    </button>
  );
}

// Figma "Overflow Menu": View, Edit order, Download, Edit, Reorder (the last one in red).
export function rowActions(o: Order): MenuItem[] {
  void o;
  return [
    { label: "View", icon: "dash-om-eye" },
    { label: "Edit order", icon: "dash-om-edit" },
    { label: "Download", icon: "dash-om-download" },
    { label: "Edit", icon: "dash-om-edit" },
    { label: "Reorder", icon: "dash-repeat" },
  ];
}

export function RowMenu({ o, compact }: { o: Order; compact?: boolean }) {
  return (
    <Menu
      label={`Actions for ${o.name}`}
      align="right"
      trigger={(p) =>
        compact ? (
          <button
            type="button"
            {...p}
            aria-label={`Actions for ${o.name}`}
            className={`${secondaryBtn} size-10 px-0`}
          >
            <Icon name="dash-meatballs" size={20} tint="currentColor" />
          </button>
        ) : (
          <button
            type="button"
            {...p}
            className="inline-flex h-9 w-[100px] items-center justify-center gap-1 rounded-full pr-3 pl-4 font-body text-sm font-medium text-text-secondary transition-colors hover:bg-[rgb(237_209_170/0.35)] hover:text-text-primary aria-expanded:bg-[rgb(237_209_170/0.35)] aria-expanded:text-text-primary"
          >
            Action
            <Icon
              name="dash-chevron-muted"
              size={20}
              className="transition-transform duration-300 group-data-open:rotate-180"
            />
          </button>
        )
      }
      items={rowActions(o)}
    />
  );
}

// Phone card (Figma mobile "Cell element"): the chosen card gets the gold border, lift and a dark Reorder.
export function OrderCard({
  o,
  on,
  toggle,
}: {
  o: Order;
  on: boolean;
  toggle: () => void;
}) {
  return (
    <li
      className={`flex flex-col gap-4 rounded-2xl border bg-nav px-4 pt-5 pb-4 transition-[border-color,box-shadow] duration-300 ${
        on
          ? "border-[rgb(210_157_71/0.7)] shadow-[0_14px_36px_rgb(47_39_34/0.1)]"
          : "border-[rgb(181_170_159/0.35)]"
      }`}
    >
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on}
        className="flex min-h-[85px] items-start gap-2 text-left"
      >
        <Thumb o={o} />
        <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 self-stretch">
          <span className="flex items-start justify-between gap-2">
            <span className="flex min-w-0 flex-col gap-1">
              <span className="font-body text-sm leading-5 font-medium text-text-primary">
                {o.name}
              </span>
              <span className="font-body text-sm leading-[18px] text-text-secondary">
                #{o.id}
              </span>
            </span>
            <span className="font-heading text-sm leading-[18px] font-medium text-text-secondary">
              {money(o.price)}
            </span>
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="py-2">
              <StatusBadge s={o.status} small />
            </span>
            <span className="w-[98px] text-right font-body text-xs leading-[18px] text-text-secondary uppercase">
              {o.arrival ? `Arrival: ${shortArrival(o)}` : "No delivery"}
            </span>
          </span>
        </span>
      </button>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={`inline-flex h-10 flex-1 items-center justify-center rounded-full border font-body text-sm font-medium transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] ${
            on
              ? "border-btn-primary bg-btn-primary text-text-inverse"
              : "border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
          }`}
        >
          Reorder
        </button>
        <Menu
          label={`Actions for ${o.name}`}
          align="right"
          up
          trigger={(p) => (
            <button
              type="button"
              {...p}
              aria-label={`Actions for ${o.name}`}
              className={`${secondaryBtn} size-10 px-0`}
            >
              <Icon name="dash-meatballs" size={20} tint="currentColor" />
            </button>
          )}
          items={rowActions(o)}
        />
      </div>
    </li>
  );
}

// Small dropdown menu; options use the site-wide warm wash on hover and keyboard focus. It pops open
// with a little overshoot and eases away on close. On the phone the same options open as a bottom sheet.
export type MenuItem = { label: string; on?: boolean; onSelect?: () => void; icon?: string; danger?: boolean };
type TriggerProps = {
  onClick: () => void;
  "aria-expanded": boolean;
  "aria-haspopup": "menu" | "dialog";
  onKeyDown: (e: React.KeyboardEvent) => void;
};
export function Menu({
  label,
  trigger,
  items,
  align = "left",
  up,
  sheetTitle,
  block,
}: {
  label: string;
  trigger: (p: TriggerProps) => React.ReactNode;
  items: MenuItem[];
  align?: "left" | "right";
  up?: boolean;
  sheetTitle?: string;
  /** Field dropdown: the trigger fills its column and the list matches its width. */
  block?: boolean;
}) {
  const phone = useIsPhone();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const close = () => {
    if (phone) return setOpen(false);
    setLeaving(true);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
    }, 140);
  };

  useEffect(() => {
    if (!open || phone) return;
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, phone]);

  const focusFirst = () =>
    window.requestAnimationFrame(() =>
      ref.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus(),
    );

  return (
    <div ref={ref} className={`group relative ${block ? "flex w-full" : "inline-flex"}`} data-open={open || undefined}>
      {trigger({
        onClick: () => (open ? close() : setOpen(true)),
        "aria-expanded": open,
        "aria-haspopup": phone ? "dialog" : "menu",
        onKeyDown: (e) => {
          if (e.key === "ArrowDown" && !phone) {
            e.preventDefault();
            setOpen(true);
            focusFirst();
          }
        },
      })}
      {phone ? (
        <BottomSheet open={open} onClose={() => setOpen(false)} title={sheetTitle ?? label}>
          <ul className="flex flex-col gap-1 px-3 py-3">
            {items.map((it) => (
              <li key={it.label}>
                <button
                  type="button"
                  data-selected={it.on ? "true" : undefined}
                  onClick={() => {
                    setOpen(false);
                    it.onSelect?.();
                  }}
                  className={`hover-wash flex min-h-14 w-full items-center gap-3 rounded-xl px-4 text-left font-body text-base transition-transform active:scale-[0.98] ${it.danger ? "text-[rgb(241_97_97/0.98)]" : "text-text-primary"}`}
                >
                  {it.icon && <Icon name={it.icon} size={20} />}
                  <span className="wash-arrow inline-block flex-1">{it.label}</span>
                  {it.on && <Icon name="check" size={20} className="animate-[pop-in_250ms_ease-out]" />}
                </button>
              </li>
            ))}
          </ul>
        </BottomSheet>
      ) : (
        open && (
          <div
            role="menu"
            aria-label={label}
            onKeyDown={(e) => {
              const els = [...(ref.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
              const i = els.indexOf(document.activeElement as HTMLElement);
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                els[(i + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length]?.focus();
              }
            }}
            className={`menu-stagger absolute z-30 flex flex-col gap-1 rounded-2xl bg-white p-2 shadow-[0_4px_5.15px_rgb(130_115_103/0.27),0_14px_32px_rgb(47_39_34/0.10)] ${block ? "inset-x-0" : `min-w-[192px] ${align === "right" ? "right-0" : "left-0"}`} ${
              up ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]"
            } ${up ? (align === "right" ? "origin-bottom-right" : "origin-bottom-left") : align === "right" ? "origin-top-right" : "origin-top-left"} ${
              leaving
                ? "animate-[menu-out_140ms_ease-in_forwards]"
                : "animate-[menu-pop_300ms_cubic-bezier(0.34,1.45,0.64,1)]"
            }`}
          >
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                data-selected={it.on ? "true" : undefined}
                onClick={() => {
                  it.onSelect?.();
                  close();
                }}
                className={`group/mi flex w-full items-center gap-2 rounded-xl text-left font-body whitespace-nowrap ${block ? "min-h-12 px-4 py-3 text-base leading-6" : "px-3 py-1.5 text-sm leading-[18px]"} transition-[background-color,transform] duration-200 first:rounded-t-2xl hover:bg-btn-secondary focus-visible:bg-btn-secondary focus-visible:outline-none active:scale-[0.97] data-[selected=true]:bg-btn-secondary ${it.danger ? "text-[rgb(241_97_97/0.98)]" : "text-text-primary"}`}
              >
                {it.icon && (
                  <Icon
                    name={it.icon}
                    size={20}
                    className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/mi:scale-110"
                  />
                )}
                <span className="flex-1 transition-transform duration-300 group-hover/mi:translate-x-0.5">{it.label}</span>
                {it.on && <Icon name="check" size={block ? 20 : 18} className="animate-[pop-in_250ms_ease-out]" />}
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export function Check({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={`flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border transition-[background-color,border-color,transform] duration-200 active:scale-90 ${
        on
          ? "border-btn-primary bg-btn-primary"
          : "border-text-secondary bg-transparent hover:border-text-accent hover:bg-[rgb(237_209_170/0.35)]"
      }`}
    >
      {on && (
        <img
          src="/icons/dash-check-white.svg"
          alt=""
          width={24}
          height={25}
          className="block size-6 max-w-none shrink-0 animate-[pop-in_200ms_ease-out]"
        />
      )}
    </button>
  );
}

// Figma "List Footer": count, page numbers and items per page.
export function ListFooter({
  shown,
  total,
  page,
  setPage,
  phoneCount,
}: {
  phoneCount?: boolean;
  shown: number;
  total?: number;
  page: number;
  setPage: (f: (p: number) => number) => void;
}) {
  return (
  <div className={`flex flex-wrap items-center ${phoneCount ? "justify-between" : "justify-center"} gap-y-3 bg-nav px-5 py-4 shadow-raised md:rounded-b-[10px] md:h-[72px] md:flex-nowrap md:justify-between md:py-3`}>
    <p className={`${phoneCount ? "block" : "hidden"} font-body text-sm leading-[18px] font-semibold text-text-secondary md:block md:w-[172px]`}>
      Showing 1 - {shown} of {total ?? shown}
    </p>
    <div className="flex items-center gap-3">
      {[1, 2, 3].map((n) => (
        <button
          key={n}
          type="button"
          aria-current={page === n ? "page" : undefined}
          onClick={() => setPage(() => n)}
          className={`flex size-10 items-center justify-center font-heading transition-[background-color,color,transform] duration-200 active:scale-95 ${
            page === n
              ? "animate-[press-pop_320ms_cubic-bezier(0.34,1.56,0.64,1)] rounded-btn bg-btn-primary text-base text-text-inverse"
              : "rounded-lg text-sm text-placeholder hover:bg-[rgb(237_209_170/0.35)] hover:text-text-primary"
          }`}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        aria-label="Next page"
        onClick={() => setPage((p) => Math.min(3, p + 1))}
        className="group/next flex size-10 items-center justify-center rounded-lg transition-[background-color,transform] hover:bg-[rgb(237_209_170/0.35)] active:scale-90"
      >
        <Icon name="dash-page-next" className="transition-transform duration-300 group-hover/next:translate-x-0.5" size={20} />
      </button>
    </div>
    <div className="hidden w-[172px] items-center justify-end gap-2 md:flex">
      <span className="font-body text-sm leading-[18px] font-semibold whitespace-nowrap text-text-secondary">
        Items per page:
      </span>
      <button
        type="button"
        className="inline-flex h-9 w-[58px] items-center justify-center gap-0.5 rounded-full border border-[rgb(181_170_159/0.55)] bg-white pl-2 font-body text-sm font-medium text-text-primary transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
      >
        8
        <Icon name="dash-chevron-sm" size={20} />
      </button>
    </div>
  </div>
  );
}

// Order matches for the dashboard search suggestions (name or order number).
export function orderSuggestions(q: string) {
  const t = q.toLowerCase().replace("#", "");
  return orders
    .filter((o) => o.name.toLowerCase().includes(t) || o.id.includes(t))
    .slice(0, 5)
    .map((o) => ({ label: o.name, hint: `#${o.id}`, img: `/images/${o.image}.webp` }));
}
export const recentOrderSearches = ["Danish court lounge", "Lumi Armchair", "#45697"];
