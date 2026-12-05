"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AccountDialog, type AuthView } from "@/components/account/AccountDialog";
import { useToast } from "@/components/dashboard/accountKit";
import { Avatar } from "@/components/account/Avatar";
import { Icon } from "@/components/ui/Icon";
import { navigate } from "@/lib/navigate";
import { SAMPLE_PHOTO, session, signOut, type Session } from "@/lib/session";

const links = [
  { label: "My account", href: "/account", icon: "dash-sm-user-circle" },
  { label: "Orders", href: "/account/orders", icon: "dash-tab-package" },
  { label: "Track an order", href: "/account/tracking", icon: "dash-tab-truck" },
  { label: "Wishlist", href: "/account/wishlist", icon: "heart-outline" },
  { label: "Returns & claims", href: "/account/returns", icon: "dash-sm-return" },
  { label: "Account settings", href: "/account/details", icon: "dash-sm-settings" },
  { label: "Help & support", href: "/help", icon: "dash-sm-help" },
];

/**
 * The user icon in the header.
 * Signed out: opens the sign in / create account dialog.
 * Signed in: a disclosure button that opens a short list of account links and Sign out.
 * It's a list of links rather than an ARIA "menu", so screen readers read it like any other navigation.
 * Keyboard: Enter/Space or ↓ opens and moves to the first link, ↑/↓/Home/End move, Escape closes and
 * returns to the icon, and tabbing out closes it.
 */
export function AccountMenu({ showName = false, fallback, avatarSize = 40 }: { showName?: boolean; fallback?: Omit<Session, "signedIn">; avatarSize?: number }) {
  const session_ = session.use();
  // The dashboard always has a user: it shows the sample profile when nobody has signed in yet.
  const me = session_.signedIn ? { ...session_, photo: session_.photo ?? SAMPLE_PHOTO } : fallback ? { ...fallback, signedIn: true } : session_;
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<AuthView | null>(null);
  const { say, toast } = useToast();
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  // Signing in or out swaps the button, so put focus back on the new one.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) btn.current?.focus();
    moved.current = false;
  }, [me.signedIn]);

  const items = () => [...(panel.current?.querySelectorAll<HTMLElement>("a,button") ?? [])];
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

  const onPanelKey = (e: React.KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const to = (n: number) => {
      e.preventDefault();
      list[(n + list.length) % list.length]?.focus();
    };
    if (e.key === "Escape") return (e.preventDefault(), close());
    if (e.key === "ArrowDown") to(i + 1);
    if (e.key === "ArrowUp") to(i - 1);
    if (e.key === "Home") to(0);
    if (e.key === "End") to(list.length - 1);
  };

  if (!me.signedIn) {
    return (
      <>
        <button
          ref={btn}
          type="button"
          aria-haspopup="dialog"
          onClick={() => setDialog("signin")}
          className="flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-[rgb(237_209_170/0.3)]"
        >
          <Icon name="user" size={30} />
          <span className="sr-only">Sign in or create an account</span>
        </button>
        {dialog && (
          <AccountDialog
            start={dialog}
            onClose={() => setDialog(null)}
            onSignedIn={(first) => {
              moved.current = true;
              setDialog(null);
              say(first ? `Welcome to Oaklen, ${first}` : "You’re signed in");
            }}
          />
        )}
        {toast}
      </>
    );
  }

  return (
    <div className="relative">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || ((e.key === "Enter" || e.key === " ") && !open)) {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => items()[0]?.focus());
          }
          if (e.key === "Escape") setOpen(false);
        }}
        className={`group flex shrink-0 items-center gap-2 rounded-full p-1 ${avatarSize > 40 ? "h-[52px]" : "h-12"} transition-colors ${showName ? "pr-2.5" : "pr-2"} ${
          open ? "bg-[rgb(237_209_170/0.45)]" : "hover:bg-[rgb(237_209_170/0.3)]"
        }`}
      >
        <Avatar name={me.name} photo={me.photo} size={avatarSize} />
        {showName && <span className="hidden max-w-[180px] truncate font-body text-base text-text-primary lg:inline">{me.name}</span>}
        <Icon name="dash-chevron-down20" size={20} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        <span className="sr-only">Account menu, signed in as {me.name}</span>
      </button>

      <div
        ref={panel}
        id={id}
        hidden={!open}
        onKeyDown={onPanelKey}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget !== btn.current) setOpen(false);
        }}
        className="absolute top-[calc(100%+12px)] right-0 z-50 w-[300px] origin-top-right animate-[dropdown-in_200ms_ease-out] rounded-2xl border border-border-mild bg-nav p-2 shadow-[0_16px_40px_rgb(47_39_34/0.16)]"
      >
        <div className="flex items-center gap-3 px-3 pt-2 pb-3">
          <Avatar name={me.name} photo={me.photo} size={44} />
          <div className="min-w-0">
            <p className="truncate font-heading text-base text-text-primary">{me.name}</p>
            <p className="truncate font-body text-sm text-text-secondary">{me.email}</p>
          </div>
        </div>
        <div className="mx-1 h-px bg-[rgb(181_170_159/0.42)]" />
        <nav aria-label="Account">
          <ul className="flex flex-col py-1.5">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => close(false)}
                  className="hover-wash flex min-h-11 items-center gap-3 rounded-lg px-3 font-body text-base text-text-primary focus-visible:bg-[rgb(237_209_170/0.3)]"
                >
                  <Icon name={l.icon} size={24} />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mx-1 h-px bg-[rgb(181_170_159/0.42)]" />
        <button
          type="button"
          onClick={() => {
            moved.current = true;
            signOut();
            setOpen(false);
            if (fallback) return navigate("/");
            say("You’ve signed out");
          }}
          className="hover-wash mt-1.5 flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-body text-base text-text-primary focus-visible:bg-[rgb(237_209_170/0.3)]"
        >
          <Icon name="dash-sm-logout" size={24} />
          Sign out
        </button>
      </div>
      {toast}
    </div>
  );
}
