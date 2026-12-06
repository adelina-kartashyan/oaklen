"use client";

/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { DesktopNav, MobileDrill } from "@/components/layout/NavMenus";
import { SearchSheet } from "@/components/layout/SearchSheet";
import { AccountDialog } from "@/components/account/AccountDialog";
import { AccountMenu } from "@/components/account/AccountMenu";
import { useToast } from "@/components/dashboard/accountKit";
import { session, signOut } from "@/lib/session";
import { useFavorites } from "@/lib/favorites";
import { bag } from "@/lib/store";

const links = [
  { label: "Shop", href: "/shop" },
  { label: "Rooms", href: "/#rooms" },
  { label: "Sale", href: "/#loved" },
  { label: "Resources", href: "/journal" },
];

const mobileLinks = [...links, { label: "Help", href: "/help" }];

// Figma "Sidemenu_Mobile text": default, hover (light grey) and selected/pressed (warm tint).
function MenuItem({ label, href, onClick }: { label: string; href: string; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-start justify-between rounded-lg px-1.5 py-2 font-heading text-2xl leading-none font-medium tracking-[0.72px] text-text-primary hover-wash transition-colors active:bg-[rgb(237_209_170/0.22)]"
    >
      {label}
      <Icon name="chevron-thin" size={24} className="wash-arrow" />
    </Link>
  );
}

// Figma "Navigation": navigation_main_desktop from 1024px, compact icon bar below.
export function Navigation() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [auth, setAuth] = useState(false);
  const me = session.use();
  const { say, toast } = useToast();
  const closeSearch = useCallback(() => setSearch(false), []);

  // "/" opens search from anywhere, unless you're typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const { ids } = useFavorites();
  const bagCount = bag.use().reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-mild/60 bg-page shadow-raised">
      <div className="container-page flex h-[60px] items-center justify-between gap-6 lg:h-auto lg:pt-10 lg:pb-6 desk:gap-16 desk:pt-14 desk:pb-8">
        <Link href="/" aria-label="Oaklen home" className="shrink-0">
          <Logo className="text-[28px] md:text-[34px] lg:hidden" />
          <Logo className="hidden text-[40px] lg:block desk:text-[46px]" />
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-2 lg:gap-6 desk:gap-10">
          <SearchTrigger onOpen={() => setSearch(true)} className="hidden h-12 w-[280px] min-w-0 lg:flex desk:w-[clamp(300px,26vw,420px)]" />

          <div className="flex shrink-0 items-center gap-1 lg:gap-2">
            <Link href={me.signedIn ? "/account/wishlist" : "/wishlist"} aria-label={`Wishlist, ${ids.length} saved`} className="group/ic relative flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-[rgb(237_209_170/0.3)]">
              <HeartBadgeIcon n={ids.length} />
            </Link>
            <Link href="/bag" aria-label={`Shopping bag, ${bagCount} items`} className="group/ic relative flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-[rgb(237_209_170/0.3)]">
              <BagBadgeIcon n={bagCount} />
            </Link>
            <div className="hidden lg:block">
              <AccountMenu avatarSize={44} />
            </div>
            <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="group/ic relative flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300 hover:bg-[rgb(237_209_170/0.3)] lg:hidden">
              <Icon name="menu" size={30} />
            </button>
          </div>
        </div>
      </div>

      {/* Tablet and mobile: the search bar sits under the logo row, always visible. */}
      <div className="container-page pb-3 lg:hidden">
        <SearchTrigger onOpen={() => setSearch(true)} className="flex h-12 w-full" />
      </div>

      {search && <SearchSheet onClose={closeSearch} />}

      {auth && (
        <AccountDialog
          onClose={() => setAuth(false)}
          onSignedIn={(first) => {
            setAuth(false);
            setOpen(false);
            say(first ? `Welcome to Oaklen, ${first}` : "You’re signed in");
          }}
        />
      )}
      {toast}

      {open && (
        // Figma "Sidemenu_Mobile" (logged out): logo with the close X on the right, then the menu items.
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col gap-10 quiet-scroll overflow-y-auto bg-page pt-12 pb-10 lg:hidden"
        >
          <div className="flex items-start justify-between px-6">
            <Link href="/" aria-label="Oaklen home" onClick={() => setOpen(false)}>
              <Logo className="text-[28px] md:hidden" />
              <Logo className="hidden text-[40px] md:block" />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="flex size-12 items-center justify-center rounded-pill bg-btn-secondary transition-colors hover:bg-[rgb(216_212_203/0.6)]"
            >
              <Icon name="x" size={24} />
            </button>
          </div>
          <MobileDrill
            rootLinks={mobileLinks}
            close={() => setOpen(false)}
            account={
              me.signedIn ? (
                <>
                  <MenuItem label="My account" href="/account" onClick={() => setOpen(false)} />
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      setOpen(false);
                      say("You’ve signed out");
                    }}
                    className="flex w-full items-start justify-between rounded-lg px-1.5 py-2 text-left font-heading text-2xl leading-none font-medium tracking-[0.72px] text-text-primary hover-wash transition-colors"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setAuth(true)}
                  className="flex w-full items-start justify-between rounded-lg px-1.5 py-2 text-left font-heading text-2xl leading-none font-medium tracking-[0.72px] text-text-primary hover-wash transition-colors"
                >
                  Sign in or create account
                  <Icon name="chevron-thin" size={24} className="wash-arrow" />
                </button>
              )
            }
          />
        </div>
      )}
    </header>
  );
}

// The bar in the header: a button that looks like a field; it opens the search panel.
function SearchTrigger({ onOpen, className }: { onOpen: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search products"
      className={`search-field group/s items-center justify-between gap-2 rounded-pill border-[0.8px] border-border-input bg-white pr-2 pl-5 text-left ${className}`}
    >
      <span aria-hidden className="min-w-0 truncate font-body text-base leading-6 text-placeholder">
        Search sofas, oak tables, linen…
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <kbd className="hidden rounded-md border border-border-mild px-1.5 font-body text-xs leading-5 text-text-secondary desk:inline">/</kbd>
        <span className="flex size-9 items-center justify-center rounded-pill text-text-primary transition-colors duration-200 group-hover/s:bg-btn-primary group-hover/s:text-white group-focus-visible/s:bg-btn-primary group-focus-visible/s:text-white">
          <Icon name="search" size={22} tint="currentColor" />
        </span>
      </span>
    </button>
  );
}

// Saving a piece: the heart beats, a small heart floats up and the badge pops in with the new number,
// the wishlist's version of the bag's add animation.
function HeartBadgeIcon({ n }: { n: number }) {
  const prev = useRef(n);
  const ready = useRef(false);
  const [play, setPlay] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => (ready.current = true), 800);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (ready.current && n > prev.current) setPlay((k) => k + 1);
    prev.current = n;
  }, [n]);
  const anim = play > 0;
  return (
    <>
      <span key={`heart-${play}`} className={`block ${anim ? "motion-safe:animate-[heart-beat_900ms_cubic-bezier(0.34,1.56,0.64,1)]" : ""}`}>
        <Icon name="heart" size={30} />
      </span>
      {anim && (
        <span key={`float-${play}`} aria-hidden="true" className="pointer-events-none absolute top-2 left-1/2 -ml-2 size-4 opacity-0 motion-safe:animate-[heart-float_900ms_ease-out]">
          <svg viewBox="0 0 16 16" className="size-4" fill="#9c4a30"><path d="M8 14s-5.5-3.4-5.5-7.2A3 3 0 0 1 8 5a3 3 0 0 1 5.5 1.8C13.5 10.6 8 14 8 14z" /></svg>
        </span>
      )}
      {n > 0 && (
        <span
          key={`hbadge-${play}`}
          className={`absolute -top-0.5 -right-1 flex size-6 items-center justify-center overflow-hidden rounded-full bg-btn-primary font-body text-[11px] leading-none tracking-[-0.02em] font-semibold text-text-inverse tabular-nums ring-2 ring-page ${
            anim ? "motion-safe:animate-[badge-pop_900ms_cubic-bezier(0.34,1.56,0.64,1)]" : ""
          }`}
        >
          <span className={anim ? "inline-block motion-safe:animate-[num-up_420ms_cubic-bezier(0.34,1.56,0.64,1)_200ms_both]" : ""}>{n > 99 ? "99+" : n}</span>
        </span>
      )}
    </>
  );
}

// When something is added, the new count drops into the bag, the bag pulses, the number spins
// and the badge pops, as in the "Add to bag" reference video.
export function BagBadgeIcon({ n, size = 30, badge }: { n: number; size?: number; badge?: string }) {
  const prev = useRef(n);
  const ready = useRef(false);
  const [play, setPlay] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => (ready.current = true), 800);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (ready.current && n > prev.current) setPlay((k) => k + 1);
    prev.current = n;
  }, [n]);
  const anim = play > 0;
  return (
    <>
      <span key={`bag-${play}`} className={`block ${anim ? "motion-safe:animate-[bag-pulse_1400ms_ease-out]" : ""}`}>
        <Icon name="bag" size={size} />
      </span>
      {n > 0 && (
        <span
          key={`badge-${play}`}
          className={`absolute flex items-center justify-center rounded-full bg-btn-primary font-body leading-none text-text-inverse tabular-nums ring-2 ring-page ${
            badge ?? "-top-0.5 -right-1 size-6 text-[11px] tracking-[-0.02em] font-semibold"
          } ${
            anim ? "motion-safe:animate-[badge-arrive_1400ms_cubic-bezier(0.2,0.8,0.2,1)]" : ""
          }`}
        >
          <span className={anim ? "inline-block motion-safe:animate-[badge-spin_1400ms_cubic-bezier(0.4,0,0.2,1)]" : ""}>{n}</span>
        </span>
      )}
    </>
  );
}
