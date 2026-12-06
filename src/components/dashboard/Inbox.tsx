"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/account/Avatar";
import { Icon } from "@/components/ui/Icon";
import { createStore } from "@/lib/store";

type Item = {
  id: string;
  title: string;
  text: string;
  time: string;
  href: string;
  unread: boolean;
  img?: string; // product photo
  icon?: string; // or an icon in a soft circle
  from?: string; // messages: sender name (shown as an avatar)
};

const notifications: Item[] = [
  { id: "n1", title: "Your Soren sofa is on its way", text: "Arriving Thursday, Nov 21 between 9 am and 1 pm.", time: "12 min ago", href: "/account/tracking", unread: true, img: "/images/order-soren.webp" },
  { id: "n2", title: "Return label ready", text: "Print it or show the QR code at drop-off.", time: "2 h ago", href: "/account/returns", unread: true, icon: "dash-sm-return" },
  { id: "n3", title: "Price drop on a saved item", text: "The Lumi armchair is now $489, down from $640.", time: "Yesterday", href: "/account/wishlist", unread: true, img: "/images/order-lumi.webp" },
  { id: "n4", title: "How’s your Windsor chair?", text: "Leave a review and earn 50 points.", time: "Mon", href: "/account/reviews", unread: false, img: "/images/order-windsor.webp" },
];

const messages: Item[] = [
  { id: "m1", from: "Oaklen Support", title: "Oaklen Support", text: "Good news, we found an earlier delivery slot for your sofa. Does Thursday morning work?", time: "8 min ago", href: "/account/help", unread: true },
  { id: "m2", from: "Mara, Design team", title: "Mara, Design team", text: "Here are three fabric swatches that would suit your living room.", time: "Yesterday", href: "/account/help", unread: false },
  { id: "m3", from: "Delivery team", title: "Delivery team", text: "Thanks! Your delivery notes have been added.", time: "Nov 12", href: "/account/help", unread: false },
];

// Shared so the desktop and mobile bells show the same counts.
export const inbox = createStore({ notifications, messages }, "oaklen:inbox");
type Kind = "notifications" | "messages";

const copy: Record<Kind, { title: string; icon: string; empty: string; footer: [string, string] }> = {
  notifications: { title: "Notifications", icon: "dash-bell", empty: "You’re all caught up.", footer: ["Notification settings", "/account/emails"] },
  messages: { title: "Messages", icon: "dash-mail", empty: "No messages yet.", footer: ["Open help & messages", "/account/help"] },
};

/**
 * Bell / envelope button with an unread count, opening a small panel of recent items.
 * Same disclosure pattern as the account menu: a button with aria-expanded and a list of links,
 * ↓ opens and moves into the list, ↑/↓/Home/End move, Escape closes and returns to the button.
 * On phones the panel spans the screen under the header.
 */
export function InboxButton({ kind, compact = false }: { kind: Kind; compact?: boolean }) {
  const data = inbox.use();
  const list = data[kind];
  const unread = list.filter((i) => i.unread).length;
  const c = copy[kind];
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  const items = () => [...(panel.current?.querySelectorAll<HTMLElement>("a,button") ?? [])];
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };
  const setRead = (ids: string[] | "all") =>
    inbox.set((d) => ({ ...d, [kind]: d[kind].map((i) => (ids === "all" || ids.includes(i.id) ? { ...i, unread: false } : i)) }));

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const onPanelKey = (e: React.KeyboardEvent) => {
    const all = items();
    const i = all.indexOf(document.activeElement as HTMLElement);
    const to = (n: number) => {
      e.preventDefault();
      all[(n + all.length) % all.length]?.focus();
    };
    if (e.key === "Escape") return (e.preventDefault(), close());
    if (e.key === "ArrowDown") to(i + 1);
    if (e.key === "ArrowUp") to(i - 1);
    if (e.key === "Home") to(0);
    if (e.key === "End") to(all.length - 1);
  };

  return (
    <div className={compact ? "" : "relative"}>
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => items()[0]?.focus());
          }
          if (e.key === "Escape") setOpen(false);
        }}
        className={`relative flex items-center justify-center rounded-full transition-colors ${compact ? "size-10" : "size-12"} ${
          open ? "bg-[rgb(237_209_170/0.45)]" : "hover:bg-[rgb(237_209_170/0.3)]"
        }`}
      >
        <Icon name={compact && kind === "notifications" ? "dash-m-bell" : c.icon} size={compact ? 30 : 24} />
        <span className="sr-only">
          {c.title}
          {unread ? `, ${unread} unread` : ""}
        </span>
        {unread > 0 && (
          <span
            aria-hidden="true"
            key={unread}
            className={`absolute flex h-5 min-w-5 animate-[badge-arrive_300ms_ease-out] items-center justify-center rounded-full bg-btn-primary px-1.5 font-body text-xs leading-none font-medium text-text-inverse tabular-nums ring-2 ring-page ${
              compact ? "-top-1 -right-1" : "top-0.5 right-0.5"
            }`}
          >
            {unread}
          </span>
        )}
      </button>

      <div
        ref={panel}
        id={id}
        hidden={!open}
        role="region"
        aria-label={c.title}
        onKeyDown={onPanelKey}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget !== btn.current) setOpen(false);
        }}
        className={`z-50 animate-[dropdown-in_200ms_ease-out] overflow-hidden rounded-2xl border border-border-mild bg-nav shadow-[0_16px_40px_rgb(47_39_34/0.16)] ${
          compact ? "fixed inset-x-4 top-[72px]" : "absolute top-[calc(100%+12px)] right-0 w-[380px]"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
          <h2 className="font-heading text-lg text-text-primary">
            {c.title}
            {unread > 0 && <span className="ml-2 font-body text-sm text-text-secondary">{unread} new</span>}
          </h2>
          {unread > 0 && (
            <button type="button" onClick={() => setRead("all")} className="min-h-9 rounded-full px-3 font-body text-sm font-medium text-text-accent hover:bg-[rgb(237_209_170/0.3)]">
              Mark all as read
            </button>
          )}
        </div>
        <div className="h-px bg-[rgb(181_170_159/0.35)]" />

        {list.length === 0 ? (
          <p className="px-5 py-10 text-center font-body text-base text-text-secondary">{c.empty}</p>
        ) : (
          <ul className="max-h-[min(420px,60dvh)] overflow-y-auto p-2">
            {list.map((n) => (
              <li key={n.id}>
                <Link
                  href={n.href}
                  onClick={() => {
                    setRead([n.id]);
                    close(false);
                  }}
                  className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-[rgb(237_209_170/0.22)] focus-visible:bg-[rgb(237_209_170/0.3)]"
                >
                  {n.from ? (
                    <Avatar name={n.from} size={40} />
                  ) : n.img ? (
                    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[rgb(121_114_103/0.07)]">
                      <img src={n.img} alt="" className="size-full object-contain p-0.5" />
                    </span>
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.45)]">
                      <Icon name={n.icon ?? c.icon} size={20} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block font-body text-[15px] leading-5 text-text-primary ${n.unread ? "font-semibold" : ""}`}>{n.title}</span>
                    <span className="mt-0.5 line-clamp-2 block font-body text-sm leading-5 text-text-secondary">{n.text}</span>
                    <span className="mt-1 block font-body text-xs text-text-secondary">{n.time}</span>
                  </span>
                  {n.unread ? (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#d29d47]">
                      <span className="sr-only">Unread</span>
                    </span>
                  ) : (
                    <span className="size-2 shrink-0" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="h-px bg-[rgb(181_170_159/0.35)]" />
        <Link
          href={c.footer[1]}
          onClick={() => close(false)}
          className="flex min-h-12 items-center justify-center font-body text-sm font-medium text-text-primary transition-colors hover:bg-[rgb(237_209_170/0.22)] focus-visible:bg-[rgb(237_209_170/0.3)]"
        >
          {c.footer[0]}
        </Link>
      </div>
    </div>
  );
}
