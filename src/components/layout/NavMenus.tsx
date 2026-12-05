"use client";

/* eslint-disable @next/next/no-img-element */
import { SmartLink as Link } from "@/components/ui/SmartLink";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ArrowChip, arrowText } from "@/components/ui/ArrowChip";
import { navMenus, type NavFeature, type NavGroup, type NavMenu } from "@/lib/navMenu";

const linkCls =
  "hover-wash -mx-2 flex rounded-md px-2 py-1 font-body text-base leading-6 text-text-secondary transition-colors hover:text-text-primary focus-visible:text-text-primary";

// ---------------------------------------------------------------------------------------------
// Desktop (lg+): each top item opens a full-width mega menu under the header.
// Hover opens after a short intent delay (instant when another menu is already open),
// click toggles, Esc or a click outside closes, ArrowDown moves focus into the panel.
// ---------------------------------------------------------------------------------------------
export function DesktopNav() {
  const [open, setOpen] = useState<string | null>(null);
  const [fresh, setFresh] = useState(0); // bumps when the panel opens from closed, so it eases in once
  const timer = useRef<number | undefined>(undefined);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const show = useCallback((id: string | null) => {
    window.clearTimeout(timer.current);
    if (id && !openRef.current) setFresh((n) => n + 1);
    setOpen(id);
  }, []);
  const later = (id: string | null, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => show(id), ms);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const btn = navRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${openRef.current}"]`);
      show(null);
      btn?.focus();
    };
    const onDown = (e: PointerEvent) => !navRef.current?.contains(e.target as Node) && show(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, show]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const menu = navMenus.find((m) => m.id === open);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      className="hidden flex-1 items-center lg:flex"
      onMouseLeave={() => later(null, 220)}
      onBlur={(e) => !navRef.current?.contains(e.relatedTarget as Node) && show(null)}
    >
      {navMenus.map((m) => {
        const isOpen = open === m.id;
        return (
          <button
            key={m.id}
            type="button"
            data-menu={m.id}
            aria-expanded={isOpen}
            aria-controls="mega-panel"
            onMouseEnter={() => later(m.id, open ? 0 : 140)}
            onClick={() => show(isOpen ? null : m.id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                show(m.id);
                requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("a,button")?.focus());
              }
            }}
            className={`group flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full px-3 py-1 font-heading text-base leading-none font-medium tracking-[0.5px] transition-colors hover:text-text-primary desk:text-lg ${
              isOpen ? "text-text-primary" : "text-text-secondary"
            }`}
          >
            <span className="relative">
              {m.label}
              <span
                aria-hidden
                className={`absolute inset-x-0 -bottom-1.5 h-[1.5px] origin-left bg-text-primary transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOpen ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </span>
            <Icon
              name={isOpen ? "chevron-down-16-dark" : "chevron-down-16"}
              size={16}
              className={`transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        );
      })}

      {menu && (
        <>
          {/* Dims the page under the header; clicking it closes the menu. */}
          <div
            aria-hidden
            onMouseEnter={() => later(null, 220)}
            onClick={() => show(null)}
            className="absolute inset-x-0 top-full h-screen bg-[rgb(47_39_34/0.24)] motion-safe:animate-[fade-in_240ms_ease-out]"
          />
          <div
            key={`panel-${fresh}`}
            ref={panelRef}
            id="mega-panel"
            onMouseEnter={() => window.clearTimeout(timer.current)}
            className="absolute inset-x-0 top-full border-t border-border-mild/60 bg-nav shadow-[0_24px_40px_-12px_rgb(47_39_34/0.18)] motion-safe:animate-[mega-in_320ms_cubic-bezier(0.16,1,0.3,1)]"
          >
            <div key={menu.id} className="container-page py-10 motion-safe:animate-[mega-swap_260ms_cubic-bezier(0.16,1,0.3,1)] desk:py-12">
              <MegaContent menu={menu} close={() => show(null)} />
            </div>
          </div>
        </>
      )}
    </nav>
  );
}

function MegaContent({ menu, close }: { menu: NavMenu; close: () => void }) {
  if (menu.kind === "categories") return <ShopMega menu={menu} close={close} />;
  if (menu.kind === "tiles") return <TilesMega menu={menu} close={close} />;
  return <LinksMega menu={menu} close={close} />;
}

// Shop: category rail on the left (Sofas, Chairs…), the hovered category's types in the middle,
// featured cards on the right. Same two levels as the mobile Shop › Sofas drill-down.
function ShopMega({ menu, close }: { menu: NavMenu; close: () => void }) {
  const [active, setActive] = useState(0);
  const group = menu.groups[active];
  return (
    <div className="grid grid-cols-[220px_1fr] gap-10 desk:grid-cols-[260px_1fr_auto] desk:gap-12 min-[1600px]:gap-16">
      <div className="flex flex-col gap-1 border-r border-border-mild/60 pr-6">
        {menu.groups.map((g, i) => (
          <Link
            key={g.label}
            href={g.href}
            onClick={close}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            aria-current={i === active ? "true" : undefined}
            data-active={i === active}
            className={`hover-wash flex items-center justify-between rounded-lg px-3 py-2.5 font-heading text-lg leading-6 font-medium transition-colors ${
              i === active ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {g.label}
            <Icon name="chevron-thin" size={20} className={`wash-arrow transition-[opacity,transform] ${i === active ? "opacity-100" : "opacity-0"}`} />
          </Link>
        ))}
        <AllLink href={menu.href} label={menu.allLabel} close={close} className="mt-4 ml-3" />
      </div>

      <div key={group.label} className="flex gap-10 motion-safe:animate-[mega-swap_220ms_cubic-bezier(0.16,1,0.3,1)]">
        <div className="flex min-w-[200px] flex-col gap-5">
          <p className="type-h8 text-text-primary">{group.label}</p>
          <ul className="grid grid-flow-col grid-rows-6 gap-x-10 gap-y-1">
            {group.items.map((it) => (
              <li key={it.label}>
                <Link href={it.href} onClick={close} className={linkCls}>
                  <span className="wash-arrow inline-block">{it.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {group.image && (
          <Link
            href={group.href}
            onClick={close}
            className="group/img ml-auto hidden w-[300px] shrink-0 flex-col gap-3 rounded-lg outline-none lg:flex desk:ml-0 focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)]"
          >
            <span className="block aspect-[4/3] w-full overflow-hidden rounded-lg bg-listing">
              {/* Room photos fill the box; cut-out product shots sit on the light backdrop. */}
              <img
                src={group.image}
                alt=""
                className={`size-full transition-transform duration-500 group-hover/img:scale-[1.04] ${group.image.startsWith("/images/room-") ? "object-cover" : "object-contain p-5"}`}
              />
            </span>
            <span className="flex items-center justify-between gap-3 px-1 font-body text-base leading-6 font-medium text-text-primary">
              <span className="whitespace-nowrap underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-300 group-hover/img:decoration-current">
                Shop {group.label.toLowerCase()}
              </span>
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-btn-secondary transition-[transform,background-color] duration-300 group-hover/img:translate-x-1 group-hover/img:bg-[rgb(237_209_170/0.55)]">
                <Icon name="arrow-dark" size={18} />
              </span>
            </span>
          </Link>
        )}
      </div>

      <div className="hidden gap-6 desk:flex">
        {menu.features.map((f) => (
          <FeatureCard key={f.title} f={f} close={close} />
        ))}
      </div>
    </div>
  );
}

// Rooms: one image tile per room with its key categories under it.
function TilesMega({ menu, close }: { menu: NavMenu; close: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-4 gap-6 desk:gap-10">
        {menu.groups.map((g) => (
          <div key={g.label} className="flex flex-col gap-4">
            <Link href={g.href} onClick={close} className="group/img flex flex-col gap-3">
              <span className="block aspect-[4/3] overflow-hidden rounded-lg bg-listing">
                <img src={g.image} alt="" className="size-full object-cover transition-transform duration-500 group-hover/img:scale-[1.04]" />
              </span>
              <span className="flex items-center justify-between type-h8 text-text-primary">
                {g.label}
                <Icon name="arrow-dark" size={20} className="transition-transform duration-300 group-hover/img:translate-x-1" />
              </span>
            </Link>
            <ul className="flex flex-col gap-0.5">
              {g.items.map((it) => (
                <li key={it.label}>
                  <Link href={it.href} onClick={close} className={linkCls}>
                    <span className="wash-arrow inline-block">{it.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <AllLink href={menu.href} label={menu.allLabel} close={close} />
    </div>
  );
}

// Sale and Resources: link columns plus one featured card.
function LinksMega({ menu, close }: { menu: NavMenu; close: () => void }) {
  return (
    <div className="flex gap-10 desk:gap-16">
      <div className="flex flex-col gap-8">
        <div className="flex gap-10 desk:gap-16">
          {menu.groups.map((g) => (
            <div key={g.label} className="flex min-w-[180px] flex-col gap-5">
              <p className="type-h8 text-text-primary">{g.label}</p>
              <ul className="flex flex-col gap-1">
                {g.items.map((it) => (
                  <li key={it.label}>
                    <Link href={it.href} onClick={close} className={linkCls}>
                      <span className="wash-arrow inline-block">{it.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <AllLink href={menu.href} label={menu.allLabel} close={close} />
      </div>
      {/* Cards share the space left of the link columns, so there's no empty gap in between. */}
      <div className="flex min-w-0 flex-1 gap-6">
        {menu.features.map((f) => (
          <FeatureCard key={f.title} f={f} close={close} wide />
        ))}
      </div>
    </div>
  );
}

function FeatureCard({ f, close, wide }: { f: NavFeature; close: () => void; wide?: boolean }) {
  return (
    <Link href={f.href} onClick={close} className={`group/img flex flex-col gap-3 ${wide ? "min-w-0 flex-1" : "w-[200px] min-[1600px]:w-[220px]"}`}>
      <span className={`block overflow-hidden rounded-lg bg-listing ${wide ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
        <img
          src={f.image}
          alt={f.alt}
          className={`size-full transition-transform duration-500 group-hover/img:scale-[1.04] ${wide && f.image.includes("insight") ? "object-cover" : "object-contain p-3"}`}
        />
      </span>
      <span className="flex flex-col gap-1">
        <span className="type-h8 leading-6 text-text-primary">{f.title}</span>
        <span className="font-body text-sm leading-5 text-text-secondary">{f.body}</span>
      </span>
    </Link>
  );
}

function AllLink({ href, label, close, className = "" }: { href: string; label: string; close: () => void; className?: string }) {
  // The site's shared trailing-arrow text button, so "Shop all" reads as a real action.
  return (
    <Link href={href} onClick={close} className={`${arrowText} group self-start rounded-pill ${className}`}>
      {label}
      <ArrowChip />
    </Link>
  );
}

// ---------------------------------------------------------------------------------------------
// Mobile and tablet (< lg): the side menu drills down. Menu › Shop › Sofas & sectionals,
// with a round back button and the level title, as in the Figma "Your Account" side menu.
// ---------------------------------------------------------------------------------------------
type Path = [] | [string] | [string, number];

const drillItemCls =
  "flex w-full items-start justify-between rounded-lg px-1.5 py-2 text-left font-heading text-2xl leading-none font-medium tracking-[0.72px] text-text-primary hover-wash transition-colors active:bg-[rgb(237_209_170/0.22)]";

export function MobileDrill({
  rootLinks,
  close,
  account,
}: {
  rootLinks: { label: string; href: string }[];
  close: () => void;
  account: React.ReactNode;
}) {
  const [path, setPath] = useState<Path>([]);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const go = (p: Path, d: "fwd" | "back") => {
    setDir(d);
    setPath(p);
  };
  const anim = dir === "fwd" ? "motion-safe:animate-[drill-fwd_320ms_cubic-bezier(0.16,1,0.3,1)]" : "motion-safe:animate-[drill-back_320ms_cubic-bezier(0.16,1,0.3,1)]";
  const menu = path[0] ? navMenus.find((m) => m.id === path[0]) : undefined;
  const group: NavGroup | undefined = menu && path.length === 2 ? menu.groups[path[1] as number] : undefined;

  if (!menu) {
    return (
      <nav key="root" aria-label="Mobile" className={`flex flex-col gap-8 px-6 pb-[18px] ${path.length === 0 && dir === "back" ? anim : ""}`}>
        <div className="flex flex-col gap-5">
          {rootLinks.map((l) => {
            const m = navMenus.find((x) => x.label === l.label);
            return m ? (
              <button key={l.label} type="button" onClick={() => go([m.id], "fwd")} className={drillItemCls}>
                {l.label}
                <Icon name="chevron-thin" size={24} className="wash-arrow" />
              </button>
            ) : (
              <Link key={l.label} href={l.href} onClick={close} className={drillItemCls}>
                {l.label}
                <Icon name="chevron-thin" size={24} className="wash-arrow" />
              </Link>
            );
          })}
          <div className="h-px w-full bg-[rgb(181_170_159/0.42)]" />
        </div>
        {account}
      </nav>
    );
  }

  const title = group ? group.label : menu.label;
  const back = () => go(group ? [menu.id] : [], "back");

  return (
    <nav key={path.join("/")} aria-label={title} className={`flex flex-col gap-6 px-6 pb-[18px] ${anim}`}>
      <div className="flex flex-col gap-6">
        <button
          type="button"
          onClick={back}
          aria-label={`Back to ${group ? menu.label : "menu"}`}
          className="flex size-12 items-center justify-center rounded-pill bg-btn-secondary transition-colors hover:bg-[rgb(216_212_203/0.6)]"
        >
          <Icon name="arrow-dark" size={24} className="rotate-180" />
        </button>
        <p className="font-heading text-[28px] leading-9 font-semibold text-text-primary">{title}</p>
      </div>

      {group ? (
        <ul className="flex flex-col gap-2">
          {group.items.map((it) => (
            <li key={it.label}>
              <Link href={it.href} onClick={close} className={`${drillItemCls} !font-body !text-xl !leading-7 !tracking-normal`}>
                {it.label}
                <Icon name="chevron-thin" size={24} className="wash-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {menu.groups.map((g, i) => (
              <button key={g.label} type="button" onClick={() => go([menu.id, i], "fwd")} className={drillItemCls.replace("items-start", "items-center")}>
                <span className="flex items-center gap-4">
                  {g.image && (
                    <span className="block size-14 shrink-0 overflow-hidden rounded-lg bg-listing">
                      <img src={g.image} alt="" className={`size-full ${menu.kind === "tiles" ? "object-cover" : "object-contain p-1"}`} />
                    </span>
                  )}
                  <span className="text-xl leading-7 tracking-normal">{g.label}</span>
                </span>
                <Icon name="chevron-thin" size={24} className="wash-arrow" />
              </button>
            ))}
          </div>
          {menu.features.length > 0 && (
            <div className="grid grid-cols-2 gap-4 md:max-w-[480px]">
              {menu.features.slice(0, 2).map((f) => (
                <Link key={f.title} href={f.href} onClick={close} className="flex flex-col gap-2">
                  <span className="block aspect-[4/3] overflow-hidden rounded-lg bg-listing">
                    <img src={f.image} alt={f.alt} className={`size-full ${f.image.includes("insight") ? "object-cover" : "object-contain p-2"}`} />
                  </span>
                  <span className="font-heading text-base leading-5 font-medium text-text-primary">{f.title}</span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      <AllLink
        href={group ? group.href : menu.href}
        label={group ? (menu.kind === "links" ? "View all" : `Shop all ${group.label.toLowerCase()}`) : menu.allLabel}
        close={close}
        className="ml-1.5"
      />
    </nav>
  );
}
