"use client";

/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Collapse } from "@/components/ui/Collapse";
import { SearchField } from "./SearchField";
import { AccountMenu } from "@/components/account/AccountMenu";
import { InboxButton } from "@/components/dashboard/Inbox";
import { Icon } from "@/components/ui/Icon";
import { BagBadgeIcon } from "@/components/layout/Navigation";
import { bag } from "@/lib/store";
import { sideMenu } from "@/lib/orders";
import { useIsPhone } from "./BottomSheet";

// Logged-in dashboard frame (Figma "User dashboard_*"): top bar, side menu, footer.
// Desktop (1440+) keeps the side menu open beside the page. Tablet shows a panel icon next to the
// logo that slides the same menu in as a drawer; on the phone the menu icon (and Profile tab) opens it.
const helpTopics = [
  "Assembly guides",
  "Returns and refunds",
  "Return label",
  "Caring for leather",
  "Caring for linen and bouclé",
  "Shipping times",
  "Track my order",
  "Warranty",
];
const helpSuggestions = (q: string) =>
  helpTopics
    .filter((t) => t.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 6)
    .map((t) => ({ label: t, hint: "Help", href: t === "Track my order" ? "/account/tracking" : "/help" }));

export function DashboardShell({
  active,
  children,
}: {
  active: string;
  children: React.ReactNode;
}) {
  const [drawer, setDrawer] = useState(false);
  const [closing, setClosing] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const phone = useIsPhone();

  const close = () => {
    setClosing(true);
    window.setTimeout(() => {
      setDrawer(false);
      setClosing(false);
      toggleRef.current?.focus();
    }, 260);
  };

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawer]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <TopBar onMenu={() => setDrawer(true)} toggleRef={toggleRef} />
      <MobileHeader onMenu={() => setDrawer(true)} />

      <div className="flex flex-1 bg-[rgb(216_212_203/0.31)]">
        <aside className="hidden w-[clamp(383px,22vw,440px)] shrink-0 border-r border-border-mild bg-nav desk:block">
          {/* Fills the screen under the top bar. The menus scroll on their own, so Log out always
              sits at the bottom of the sidebar whether the groups are open or closed. */}
          <div className="sticky top-[120px] flex h-[calc(100dvh-120px)] flex-col px-12 pt-12 pb-8">
            <SideMenu active={active} />
          </div>
        </aside>
        {/* The footer sits in the content column, so the sidebar runs to the bottom of the page
            and Log out stays pinned to the bottom of the screen even when you reach the footer. */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="@container/main min-w-0 flex-1 pb-[88px] md:pb-0">
            {children}
          </div>
          <footer className="flex flex-col items-center gap-2 border-t border-[rgb(181_170_159/0.35)] bg-nav px-4 pt-5 pb-[104px] font-body text-sm text-text-secondary md:h-14 md:flex-row md:justify-center md:gap-8 md:py-0">
            <span>© 2026 Oaklen. All rights reserved.</span>
            <a href="#privacy" className="link-draw">
              Privacy policy
            </a>
            <a href="#terms" className="link-draw">
              Terms and conditions
            </a>
          </footer>
        </div>
      </div>

      <MobileTabBar active={active === "Track deliveries" ? "track" : ["Reviews", "Wishlist"].includes(active) ? "engagement" : ["Returns & claims", "Address book", "Payment methods"].includes(active) ? "orders" : ["Account details", "Manage emails", "Social accounts", "Change password"].includes(active) ? "profile" : active.toLowerCase()} onProfile={() => setDrawer(true)} />

      {drawer && phone && <SidemenuMobile closing={closing} onClose={close} />}

      {drawer && !phone && (
        <div
          className="fixed inset-0 z-50 desk:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Account menu"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className={`absolute inset-0 bg-[rgb(47_39_34/0.35)] ${closing ? "opacity-0 transition-opacity duration-300" : "animate-[fade-in_250ms_ease-out]"}`}
          />
          <div
            className={`absolute inset-y-0 left-0 flex w-[min(420px,calc(100vw-32px))] flex-col quiet-scroll overflow-y-auto border-r border-border-mild bg-nav px-6 pt-5 pb-8 shadow-[8px_0_30px_rgb(47_39_34/0.15)] md:px-12 md:pt-8 ${
              closing
                ? "animate-[drawer-out_260ms_cubic-bezier(0.4,0,1,1)_forwards]"
                : "animate-[drawer-in_420ms_cubic-bezier(0.16,1,0.3,1)]"
            }`}
          >
            <div className="mb-6 flex items-center justify-between">
              <Logo label="Oaklen" className="text-[28px] md:hidden" />
              <Logo label="Oaklen" className="hidden text-[36px] md:block" />
              <button
                type="button"
                onClick={close}
                autoFocus
                aria-label="Close menu"
                className="flex size-10 items-center justify-center rounded-full bg-btn-secondary transition-colors hover:bg-[rgb(237_209_170/0.5)]"
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <SideMenu active={active} onNavigate={close} />
          </div>
        </div>
      )}
    </div>
  );
}

// Figma "Navigation" (dashboard): logo, search, notifications, messages and the user.
function TopBar({
  onMenu,
  toggleRef,
}: {
  onMenu: () => void;
  toggleRef: React.RefObject<HTMLButtonElement | null>;
}) {
  return (
    <header className="sticky top-0 z-40 hidden h-[96px] items-center border-b border-border-mild bg-page md:flex lg:h-[120px]">
      <div className="flex shrink-0 items-center gap-[22px] pr-6 pl-9 desk:w-[clamp(383px,22vw,440px)] desk:px-12">
        <Link href="/" aria-label="Oaklen home">
          <Logo className="text-[34px] lg:text-[40px]" />
        </Link>
        <button
          ref={toggleRef}
          type="button"
          onClick={onMenu}
          aria-label="Open account menu"
          className="flex size-11 items-center justify-center rounded-xl transition-[background-color,transform] hover:bg-[rgb(237_209_170/0.35)] active:scale-95 desk:hidden"
        >
          <Icon name="dash-sidebar" size={32} />
        </button>
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-6 pr-6 lg:pr-12 desk:pl-12">
        <SearchField
          big
          label="Search help"
          placeholder="Search for assembly, returns, care, shipping..."
          recent={["Return label", "Assembly guides"]}
          suggest={helpSuggestions}
          className="max-w-[617px] min-w-0 flex-1 desk:max-w-[720px]"
        />
        <UserArea />
      </div>
    </header>
  );
}

// Your bag stays one click away from every account page, with the same live count as the shop header.
function BagLink({ compact }: { compact?: boolean }) {
  const n = bag.use().reduce((t, i) => t + i.qty, 0);
  return (
    <Link
      href="/bag"
      aria-label={`Shopping bag, ${n} ${n === 1 ? "item" : "items"}`}
      className={`group/ic relative flex shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-300 hover:bg-[rgb(237_209_170/0.3)] focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-95 ${compact ? "size-10" : "size-12"}`}
    >
      {/* Same size, type and corner as the notifications badge next to it. */}
      <BagBadgeIcon n={n} size={compact ? 28 : 26} badge={`h-5 min-w-5 px-1.5 text-xs font-medium ${compact ? "-top-1 -right-1" : "top-0.5 right-0.5"}`} />
    </Link>
  );
}

function UserArea() {
  return (
    <div className="flex shrink-0 items-center gap-4 lg:gap-5">
      <div className="flex items-center gap-1">
        <BagLink />
        <InboxButton kind="notifications" />
        <InboxButton kind="messages" />
      </div>
      <span aria-hidden="true" className="h-[25px] w-px bg-border-mild" />
      <AccountMenu showName fallback={{ name: "Jerome Jones", email: "jeromejones@gmail.com", photo: "/images/acc-avatar.webp" }} />
    </div>
  );
}



// Figma "Sidemenu": sections with an uppercase label, an expandable row and its links.
// Rows use the site-wide warm wash on hover; the current page keeps the wash and a gold dot.
export function SideMenu({
  active,
  onNavigate,
}: {
  active: string;
  onNavigate?: () => void;
}) {
  const current = sideMenu.find((s) =>
    s.links?.some((l) => l.label === active),
  )?.title;
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    current ? { [current]: true } : {},
  );

  return (
    <>
      <nav aria-label="Account" className="-mx-3 flex min-h-0 flex-1 flex-col gap-6 quiet-scroll overflow-y-auto px-3 pb-[18px]">
        {sideMenu.map((s) => {
          if (!s.links)
            return (
              <Link
                key={s.title}
                href="/account"
                onClick={onNavigate}
                aria-current={active === s.title ? "page" : undefined}
                data-active={active === s.title ? "true" : undefined}
                className="hover-wash relative flex w-full  items-center gap-3 rounded-xl px-3 py-4 font-body text-xl leading-[27px] text-text-primary"
              >
                {active === s.title && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[3px] origin-center animate-[pop-in_400ms_cubic-bezier(0.34,1.56,0.64,1)] rounded-full bg-[#d29d47]"
                  />
                )}
                <Icon name={s.icon} size={24} />
                <span className="wash-arrow inline-block whitespace-nowrap">{s.title}</span>
              </Link>
            );
          const isOpen = !!open[s.title];
          const id = `side-${s.title.replace(/\W+/g, "-").toLowerCase()}`;
          return (
            <div
              key={s.title}
              className="flex w-full  flex-col gap-0.5"
            >
              <p className="font-body text-base leading-6 whitespace-nowrap text-border-input uppercase">
                {s.label}
              </p>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() =>
                  setOpen((o) => ({ ...o, [s.title]: !o[s.title] }))
                }
                className="hover-wash flex w-full items-center justify-between gap-3 rounded-xl px-3 py-4 text-left"
              >
                <span className="flex items-center gap-3 font-body text-xl leading-[27px] text-text-primary">
                  <img
                    src={`/icons/${s.icon}.svg`}
                    alt=""
                    width={s.iconW ?? 24}
                    height={24}
                    className="block shrink-0"
                  />
                  <span className="wash-arrow inline-block whitespace-nowrap">{s.title}</span>
                </span>
                <Icon
                  name="dash-chev16"
                  size={16}
                  className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <Collapse open={isOpen} id={id}>
                <ul className="flex flex-col gap-5 pt-2.5 pb-1">
                  {s.links.map((l) => {
                    const on = l.label === active;
                    return (
                      <li key={l.label}>
                        <Link
                          href={l.href}
                          onClick={onNavigate}
                          aria-current={on ? "page" : undefined}
                          data-active={on ? "true" : undefined}
                          className={`hover-wash relative flex w-full rounded-lg py-2 pr-6 pl-14 font-heading text-xl leading-normal tracking-[0.6px] whitespace-nowrap ${on ? "text-[#693f22]" : "text-text-primary"}`}
                        >
                          {on && (
                            <span
                              aria-hidden="true"
                              className="absolute top-[16.6px] left-[41px] size-2 rounded-full bg-[#f7be42]"
                            />
                          )}
                          <span className="wash-arrow inline-block whitespace-nowrap">
                            {l.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Collapse>
            </div>
          );
        })}
      </nav>
      <div className="mt-auto shrink-0 border-t border-[rgb(181_170_159/0.35)] pt-4 pr-[22px] pl-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="hover-wash -ml-3 flex h-[72px] w-fit items-center gap-4 rounded-[40px] pr-5 pl-3"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-btn-primary">
            <Icon name="dash-logout" size={24} tint="#fffefc" />
          </span>
          <span className="wash-arrow inline-block font-heading text-base text-text-primary">
            Log out
          </span>
        </Link>
      </div>
    </>
  );
}

// Phone header (Figma mobile frame): logo mark, search, bag, notifications with a count, menu.
function MobileHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between bg-page px-[18px] shadow-[0_2px_10px_rgb(130_115_103/0.12)] md:hidden">
      <Link href="/" aria-label="Oaklen home">
        <Logo className="text-[28px]" />
      </Link>
      <div className="flex items-center gap-4">
        <a
          href="#orders-search"
          aria-label="Search orders"
          className="flex size-9 items-center justify-center"
        >
          <Icon name="dash-m-search" size={32} />
        </a>
        <BagLink compact />
        <InboxButton kind="notifications" compact />
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open account menu"
          className="flex size-9 items-center justify-center"
        >
          <Icon name="dash-m-menu" size={28} />
        </button>
      </div>
    </header>
  );
}

// Phone tab bar (Figma "Bottom navigation"): Orders is active with the filled icon and a gold tick.
function MobileTabBar({
  active,
  onProfile,
}: {
  active: string;
  onProfile: () => void;
}) {
  const tabs = [
    { key: "home", label: "Home", icon: "dash-tab-home", href: "/account" },
    {
      key: "orders",
      label: "Orders",
      icon: "dash-tab-package",
      on: "dash-tab-package-filled",
      href: "/account/orders",
    },
    { key: "track", label: "Track", icon: "dash-tab-truck", href: "/account/tracking" },
    {
      key: "engagement",
      label: "Engagement",
      icon: "dash-tab-star",
      href: "/account/reviews",
    },
    { key: "profile", label: "Profile", icon: "dash-tab-user", href: "/account/details" },
  ];
  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-40 flex h-[76px] items-stretch justify-around border-t border-border-mild bg-nav pb-2 md:hidden"
    >
      {tabs.map((t) => {
        const on = t.key === active;
        const inner = (
          <>
            <span
              aria-hidden="true"
              className={`absolute top-0 h-[3px] w-5 rounded-b-full bg-[#d29d47] transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`}
            />
            <Icon name={on && t.on ? t.on : t.icon} size={24} />
            <span
              className={`font-body text-sm leading-[18px] ${on ? "text-text-primary" : "text-text-secondary"}`}
            >
              {t.label}
            </span>
          </>
        );
        const cls =
          "relative flex flex-1 flex-col items-center justify-center gap-1 transition-transform active:scale-95";
        return t.href ? (
          <Link
            key={t.key}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cls}
          >
            {inner}
          </Link>
        ) : (
          <button key={t.key} type="button" onClick={onProfile} className={cls}>
            {inner}
          </button>
        );
      })}
    </nav>
  );
}

// Figma "Sidemenu_Mobile" (dashboard): full-screen panel with a back arrow, "Your Account" and the
// account rows, a divider, then Log out. Slides in from the right on the phone.
const mobileMenu = [
  { label: "Manage emails", icon: "dash-sm-email", href: "/account/emails" },
  { label: "Social accounts", icon: "dash-sm-user-circle", href: "/account/social" },
  { label: "Change password", icon: "dash-sm-edit", href: "/account/password" },
  { label: "Returns & claims", icon: "dash-sm-return", href: "/account/returns" },
  { label: "Address book", icon: "dash-sm-address", href: "/account/addresses" },
  { label: "Payment methods", icon: "dash-sm-card", href: "/account/payment" },
  { label: "Help & FAQ", icon: "dash-sm-help", href: "/account/help" },
  { label: "Settings", icon: "dash-sm-settings", href: "/account/settings" },
];

function SidemenuMobileRow({ label, icon, href, onClick, className = "" }: { label: string; icon: string; href: string; onClick: () => void; className?: string }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`hover-wash flex w-full items-center justify-between rounded-lg px-1.5 transition-colors active:bg-[rgb(237_209_170/0.22)] ${className}`}
    >
      <span className="flex items-center gap-2">
        <Icon name={icon} size={24} />
        <span className="font-heading text-xl leading-none tracking-[0.6px] text-text-primary">{label}</span>
      </span>
      <Icon name="dash-sm-chevron" size={24} className="wash-arrow" />
    </Link>
  );
}

function SidemenuMobile({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Account"
      className={`fixed inset-0 z-50 flex flex-col gap-10 quiet-scroll overflow-y-auto bg-nav pt-12 pb-10 md:hidden ${
        closing
          ? "animate-[sm-out_260ms_cubic-bezier(0.4,0,1,1)_forwards]"
          : "animate-[sm-in_420ms_cubic-bezier(0.16,1,0.3,1)]"
      }`}
    >
      <div className="flex flex-col gap-10">
        <div className="px-5">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close menu"
            className="flex size-12 items-center justify-center rounded-pill bg-btn-secondary transition-[background-color,transform] duration-200 hover:bg-[rgb(237_209_170/0.5)] active:scale-90"
          >
            <Icon name="dash-sm-arrow" size={24} />
          </button>
        </div>
        <h2 className="px-6 font-heading text-[28px] leading-9 font-medium tracking-[0.5px] text-text-primary">Your Account</h2>
      </div>
      <nav aria-label="Account" className="sheet-stagger flex flex-col gap-8 px-6 pb-[18px]">
        <div className="flex flex-col gap-6">
          {mobileMenu.map((m) => (
            <SidemenuMobileRow key={m.label} {...m} onClick={onClose} className="h-10 py-2" />
          ))}
          <span aria-hidden="true" className="h-px w-full bg-[rgb(181_170_159/0.42)]" />
        </div>
        <SidemenuMobileRow label="Log out" icon="dash-sm-logout" href="/" onClick={onClose} className="py-3" />
      </nav>
    </div>
  );
}
