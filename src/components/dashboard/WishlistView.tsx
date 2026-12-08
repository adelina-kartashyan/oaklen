"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useFavorites } from "@/lib/favorites";
import { bag } from "@/lib/store";
import { wishItem, type WishItem } from "@/lib/wishlist";
import { Dialog, ghostBtn, primaryBtn, pagePad } from "./accountKit";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_Wishlist" (desktop 3091:33835, tablet 3735:43117, mobile 3735:54232).

const PER_PAGE = 6;
const PLATINUM = 3000;
const POINTS = 1840;
const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const added = (d: number) => (d === 0 ? "Added today" : d === 1 ? "Added yesterday" : `Added ${d} days ago`);

const rewards = [
  { id: "ten", pts: 500, label: "$10 off your next order" },
  { id: "ship", pts: 800, label: "Free express shipping" },
  { id: "thirty", pts: 1500, label: "$30 off your next order" },
];

type Toast = { msg: string; undo?: () => void; href?: string } | null;

function useActionToast() {
  const [t, setT] = useState<Toast>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = (next: Toast) => {
    window.clearTimeout(timer.current);
    setT(next);
    timer.current = window.setTimeout(() => setT(null), 4200);
  };
  const node = (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[92px] z-50 flex justify-center px-4 md:bottom-8">
      {t && (
        <p key={t.msg} className="pointer-events-auto flex animate-[pop-in_250ms_cubic-bezier(0.34,1.56,0.64,1)] items-center gap-3 rounded-full bg-btn-primary py-2 pr-2 pl-5 font-body text-base text-text-inverse shadow-[0_8px_24px_rgb(47_39_34/0.25)]">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#76b8a0]" />
          <span className="py-1">{t.msg}</span>
          {t.undo && (
            <button
              type="button"
              onClick={() => {
                t.undo?.();
                setT(null);
              }}
              className="rounded-full bg-[rgb(255_252_244/0.14)] px-4 py-1.5 font-heading text-sm text-[#fde29b] transition-colors hover:bg-[rgb(255_252_244/0.24)]"
            >
              Undo
            </button>
          )}
          {t.href && (
            <Link href={t.href} className="rounded-full bg-[rgb(255_252_244/0.14)] px-4 py-1.5 font-heading text-sm text-[#fde29b] transition-colors hover:bg-[rgb(255_252_244/0.24)]">
              View bag
            </Link>
          )}
          {!t.undo && !t.href && <span className="pr-3" />}
        </p>
      )}
    </div>
  );
  return { show, node };
}

function addToBag(items: WishItem[]) {
  bag.set((l) => {
    const next = [...l];
    for (const it of items) {
      const i = next.findIndex((b) => b.id === it.id);
      if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + 1 };
      else
        next.push({
          key: `${it.id}|wishlist`,
          id: it.id,
          name: it.name,
          price: it.price,
          compareAt: it.compareAt,
          image: it.image,
          qty: 1,
          material: it.material.replace(" · ", ", "),
          color: it.color ? it.color[0].toUpperCase() + it.color.slice(1) : "",
        });
    }
    return next;
  });
}

export function WishlistView() {
  const { ids, toggle, set } = useFavorites();
  const [mounted, setMounted] = useState(false);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(true); // phone "Saved items" accordion
  const [inBag, setInBag] = useState<string[]>([]);
  const [notify, setNotify] = useState<string[]>([]);
  const [quick, setQuick] = useState<WishItem | null>(null);
  const [clearing, setClearing] = useState(false);
  const [redeem, setRedeem] = useState(false);
  const [points, setPoints] = useState(POINTS);
  const { show, node: toast } = useActionToast();
  const gridTop = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const items = useMemo(() => ids.map(wishItem).filter((x): x is WishItem => !!x), [ids]);
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = items.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const pct = Math.min(100, Math.round((points / PLATINUM) * 100));

  const remove = (it: WishItem) => {
    const before = ids;
    toggle(it.id);
    show({ msg: `${it.name} removed`, undo: () => set(before) });
  };
  const add = (it: WishItem) => {
    addToBag([it]);
    setInBag((l) => [...l, it.id]);
    show({ msg: `${it.name} added to your bag`, href: "/bag" });
  };
  const goPage = (n: number) => {
    setPage(n);
    gridTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const share = async () => {
    const url = `${location.origin}/wishlist/jerome-jones`;
    try {
      if (navigator.share && matchMedia("(max-width: 767px)").matches) {
        await navigator.share({ title: "My Oaklen wishlist", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      show({ msg: "Wishlist link copied" });
    } catch {
      show({ msg: "Couldn’t copy the link. Try again." });
    }
  };
  const inStock = items.filter((i) => i.inStock);

  return (
    <div className={pagePad}>
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {["Community", "Engagement"].map((l) => (
            <li key={l} className="flex items-center">
              <Link href="/account/reviews" className="text-border-input hover:text-text-primary hover:underline">
                {l}
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            Wishlist
          </li>
        </ol>
      </nav>
      <header className="md:mt-10">
        <h1 className="type-page text-text-primary">Wishlist</h1>
        <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">Items you’ve saved for later.</p>
      </header>

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Points banner */}
        <section aria-label="Your reward points" className="flex flex-col gap-6 rounded-xl bg-btn-primary px-8 py-8 md:gap-8">
          <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:justify-between md:text-left">
            <div className="flex flex-col items-center gap-4 md:flex-row md:gap-[22px]">
              <span className="flex size-[60px] shrink-0 items-center justify-center rounded-full border-2 border-[#fcedb6]">
                <Icon name="rv-sparkle" size={36} tint="#efc958" className="animate-[spin_12s_linear_infinite] motion-reduce:animate-none" />
              </span>
              <div className="flex flex-col gap-2">
                <p className="font-heading text-2xl leading-[27px] text-[#e0b25b]">
                  <span key={points} className="inline-block animate-[pop-in_400ms_ease-out] font-bold text-[#fde29b]">
                    {points.toLocaleString("en-US")}
                  </span>{" "}
                  pts
                </p>
                <p className="font-body text-lg leading-6 text-[rgb(238_227_206/0.63)]">
                  <Link href="/account/reviews" className="text-[#e0b25b] underline-offset-4 hover:underline">
                    2 more reviews
                  </Link>{" "}
                  = +100 pts toward Platinum &amp; free express shipping ✦
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRedeem(true)}
              className="relative w-full shrink-0 overflow-hidden rounded-full border border-[#e0b25b] px-4 py-3 font-heading text-lg leading-6 font-semibold tracking-[0.6px] whitespace-nowrap text-[#8d5423] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgb(224_178_91/0.35)] active:translate-y-0 md:w-auto"
            >
              <img src="/images/wl-gold.webp" alt="" className="absolute inset-0 size-full object-cover" />
              <span className="relative">Redeem points</span>
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <div
              role="progressbar"
              aria-label="Points toward Platinum"
              aria-valuenow={points}
              aria-valuemin={0}
              aria-valuemax={PLATINUM}
              className="relative h-1.5 overflow-hidden rounded-[10px] bg-[rgb(255_220_159/0.09)]"
            >
              <Bar pct={pct} />
            </div>
            <div className="flex flex-col gap-1 font-body text-sm leading-[18px] md:flex-row md:justify-between">
              <span className="text-[#e0b25b]">Gold {points.toLocaleString("en-US")} pts</span>
              <span className="text-[rgb(238_227_206/0.63)]">Platinum {PLATINUM.toLocaleString("en-US")} pts</span>
            </div>
          </div>
        </section>

        {/* Saved items header */}
        <section aria-labelledby="wl-saved" className="flex flex-col gap-4 md:gap-8">
          <div
            ref={gridTop}
            className="flex scroll-mt-24 flex-col gap-4 md:flex-wrap md:gap-y-4 rounded-xl border border-[rgb(181_170_159/0.65)] bg-nav max-md:overflow-hidden md:flex-row md:items-center md:justify-between md:rounded-none md:border-0 md:bg-transparent"
          >
            <h2 id="wl-saved" className="border-[rgb(181_170_159/0.42)] font-heading text-xl leading-[27px] font-medium whitespace-nowrap text-text-primary max-md:border-b max-md:px-6 max-md:py-5 md:text-2xl md:font-normal">
              Saved items ({mounted ? items.length : "…"})
            </h2>
            <div className="flex flex-col gap-3 max-md:px-6 max-md:pb-6 md:flex-row md:items-center md:gap-2">
              <button
                type="button"
                onClick={share}
                disabled={!items.length}
                className="group order-2 inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-[#827367] bg-white px-6 font-heading text-base tracking-[0.6px] whitespace-nowrap text-[#6d6561] transition-colors hover:border-transparent hover:bg-[#99743d] hover:text-text-inverse active:border-transparent active:bg-[#2f2722] active:text-text-inverse disabled:opacity-50 md:order-1"
              >
                <Icon name="wl-share" size={24} tint="currentColor" />
                Share wishlist
              </button>
              <button
                type="button"
                onClick={() => {
                  addToBag(inStock);
                  setInBag(inStock.map((i) => i.id));
                  show({ msg: `${inStock.length} ${inStock.length === 1 ? "item" : "items"} added to your bag`, href: "/bag" });
                }}
                disabled={!inStock.length}
                className="btn-liquid order-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-btn-primary px-6 font-heading text-base whitespace-nowrap text-text-inverse disabled:opacity-50 md:order-2"
              >
                <Icon name="wl-cart" size={24} tint="currentColor" />
                Add all to cart
              </button>
              <button
                type="button"
                onClick={() => setClearing(true)}
                disabled={!items.length}
                className="order-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[0.7px] border-[rgb(251_135_135/0.85)] bg-white px-6 font-heading text-base whitespace-nowrap text-[#df3c3c] transition-colors hover:border-[#df3c3c] hover:bg-[#df3c3c] hover:text-white disabled:opacity-50"
              >
                <Icon name="acc-trash" size={24} tint="currentColor" />
                Clear wishlist
              </button>
            </div>
          </div>

          {/* Phone: "Saved items" accordion over the list */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="wl-grid"
            onClick={() => setOpen((o) => !o)}
            className="flex min-h-14 items-center justify-between rounded-xl border border-[rgb(166_162_158/0.82)] bg-[rgb(216_212_203/0.6)] px-4 font-body text-lg text-text-primary md:hidden"
          >
            Saved items
            <Icon name="dash-chevron-down20" size={24} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
          </button>

          <div id="wl-grid" className={`grid transition-[grid-template-rows] duration-300 ${open ? "max-md:grid-rows-[1fr]" : "max-md:grid-rows-[0fr]"} md:grid-rows-[1fr]`}>
            <div className="min-h-0 overflow-hidden md:overflow-visible">
              {!mounted ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 md:gap-8">
                  {Array.from({ length: 3 }, (_, i) => (
                    <div key={i} className="h-[560px] animate-pulse rounded-xl bg-[rgb(121_114_103/0.07)]" />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-[rgb(166_162_158/0.82)] bg-nav px-6 py-14 text-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-[rgb(216_212_203/0.31)]">
                    <Icon name="heart-outline" size={30} />
                  </span>
                  <p className="font-heading text-xl text-text-primary">Your wishlist is empty</p>
                  <p className="max-w-[360px] font-body text-base text-text-secondary">Tap the heart on any piece you like and it will wait for you here.</p>
                  <Link href="/shop" className="btn-liquid inline-flex h-12 items-center rounded-full bg-btn-primary px-6 font-heading text-base text-text-inverse">
                    Browse the shop
                  </Link>
                </div>
              ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 md:gap-8">
                  {shown.map((it) => (
                    <Card
                      key={it.id}
                      it={it}
                      bagged={inBag.includes(it.id)}
                      notified={notify.includes(it.id)}
                      onRemove={() => remove(it)}
                      onAdd={() => add(it)}
                      onQuick={() => setQuick(it)}
                      onNotify={() => {
                        const on = !notify.includes(it.id);
                        setNotify((l) => (on ? [...l, it.id] : l.filter((x) => x !== it.id)));
                        show({ msg: on ? `We’ll email you when ${it.name} is back` : "Alert turned off" });
                      }}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>

          {mounted && pages > 1 && (
            <nav aria-label="Wishlist pages" className="flex items-center justify-center gap-3">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={current === n ? "page" : undefined}
                  aria-label={`Page ${n}`}
                  onClick={() => goPage(n)}
                  className={`flex size-10 items-center justify-center font-heading transition-[background-color,color,transform] duration-200 active:scale-95 ${
                    current === n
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
                disabled={current === pages}
                onClick={() => goPage(current + 1)}
                className="group/next flex size-10 items-center justify-center rounded-lg transition-[background-color,transform,opacity] hover:bg-[rgb(237_209_170/0.35)] active:scale-90 disabled:opacity-30"
              >
                <Icon name="dash-page-next" className="transition-transform duration-300 group-hover/next:translate-x-0.5" size={20} />
              </button>
            </nav>
          )}
        </section>
      </div>

      {quick && (
        <Dialog title={quick.name} onClose={() => setQuick(null)}>
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[rgb(121_114_103/0.07)]">
              <img src={quick.image} alt="" className="size-full object-contain" />
            </div>
            <div>
              <p className="font-body text-base text-[#827367]">{quick.material}</p>
              <Price it={quick} />
              <p className={`mt-1 font-body text-sm ${quick.inStock ? "text-[#10654d]" : "text-[#b92e2e]"}`}>{quick.inStock ? "In stock · Ships in 2–3 weeks" : "Out of stock"}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              {quick.inStock && (
                <button
                  type="button"
                  onClick={() => {
                    add(quick);
                    setQuick(null);
                  }}
                  className="btn-liquid inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-btn-primary px-6 font-heading text-base whitespace-nowrap text-text-inverse transition-colors duration-300 hover:bg-[#99743d] active:bg-[#2f2722] sm:flex-1"
                >
                  <Icon name="wl-cart" size={24} tint="currentColor" />
                  Add to cart
                </button>
              )}
              <Link href={`/products/${quick.id}`} className={`${ghostBtn} min-h-12 shrink-0 whitespace-nowrap sm:flex-1`}>
                View full details
              </Link>
            </div>
          </div>
        </Dialog>
      )}

      {clearing && (
        <Dialog title="Clear your wishlist?" onClose={() => setClearing(false)}>
          <p className="mt-2 font-body text-base text-text-secondary">All {items.length} saved items will be removed. You can undo this for a few seconds afterwards.</p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setClearing(false)} className={`${ghostBtn} h-12`}>
              Keep items
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                const before = ids;
                set([]);
                setClearing(false);
                setPage(1);
                show({ msg: "Wishlist cleared", undo: () => set(before) });
              }}
              className={btn("destructive", "md")}
            >
              Clear wishlist
            </button>
          </div>
        </Dialog>
      )}

      {redeem && <RedeemDialog points={points} onClose={() => setRedeem(false)} onRedeem={(r) => {
        setPoints((p) => p - r.pts);
        setRedeem(false);
        show({ msg: `${r.label} added to your bag`, href: "/bag" });
      }} />}
      {toast}
    </div>
  );
}

function Price({ it }: { it: WishItem }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 font-heading text-xl leading-[27px] text-text-primary">
      {money(it.price)}
      {it.compareAt && (
        <>
          <span className="font-body text-base text-[#827367] line-through">{money(it.compareAt)}</span>
          <span className="rounded-md bg-[rgb(185_228_198/0.28)] px-2 py-0.5 font-body text-xs font-semibold text-[#10654d]">Price dropped {money(it.compareAt - it.price)}</span>
        </>
      )}
    </p>
  );
}

function Card({
  it,
  bagged,
  notified,
  onRemove,
  onAdd,
  onQuick,
  onNotify,
}: {
  it: WishItem;
  bagged: boolean;
  notified: boolean;
  onRemove: () => void;
  onAdd: () => void;
  onQuick: () => void;
  onNotify: () => void;
}) {
  return (
    <li className="group/card flex animate-[fade-in_300ms_ease-out] flex-col overflow-hidden rounded-xl border border-[rgb(166_162_158/0.82)] bg-nav pb-6 transition-[border-color,box-shadow] duration-300 hover:border-[#d29d47] hover:shadow-[0_15px_19.9px_rgb(135_107_60/0.1)] focus-within:border-[#d29d47]">
      <div className="relative h-[300px] bg-[rgb(121_114_103/0.07)] md:h-[376px] desk:h-[340px]">
        <button type="button" onClick={onQuick} aria-label={`Quick view of ${it.name}`} className="absolute inset-0 flex items-center justify-center">
          <img src={it.image} alt="" className={`size-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.04] ${it.inStock ? "" : "opacity-60 grayscale-[0.4]"}`} />
        </button>
        {!it.inStock && (
          <span className="pointer-events-none absolute top-4 left-4 rounded-md bg-text-primary px-2.5 py-1 font-body text-xs font-semibold tracking-[0.4px] text-text-inverse uppercase">Out of stock</span>
        )}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${it.name} from wishlist`}
          className="fav-liquid group/fav absolute top-2 right-1.5 isolate flex items-center justify-center overflow-hidden rounded-pill border border-border-mild bg-white p-3 transition-[border-color,transform] duration-300 hover:border-btn-primary motion-safe:active:scale-[0.92] md:p-4"
        >
          <span className="grid">
            <span className="fav-icon-default col-start-1 row-start-1">
              <Icon name="heart-filled" size={24} />
            </span>
            <span className="fav-icon-inverse col-start-1 row-start-1">
              <Icon name="heart-filled-inverse" size={24} />
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={onQuick}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute bottom-4 left-1/2 hidden h-10 -translate-x-1/2 translate-y-2 items-center gap-1 rounded-full bg-btn-primary px-3 pt-2 pb-[9px] font-heading text-base whitespace-nowrap text-text-inverse opacity-0 transition-[opacity,transform] duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100 md:inline-flex"
        >
          Quick view
          <Icon name="eye" size={20} tint="currentColor" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-5 border-t border-[rgb(181_170_159/0.65)] px-6 pt-5 md:px-8">
        <div className="flex flex-1 flex-col gap-1">
          <h3 className="font-heading text-xl leading-[27px] font-medium text-text-primary">{it.name}</h3>
          <p className="font-body text-base leading-6 text-[#827367]">{it.material}</p>
          <Price it={it} />
          <p className="font-body text-sm leading-[18px] text-[#827367]">{added(it.daysAgo)}</p>
        </div>
        {!it.inStock ? (
          <button
            type="button"
            onClick={onNotify}
            aria-pressed={notified}
            className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border font-heading text-lg transition-colors ${
              notified ? "border-[#5aa17d] bg-[rgb(185_228_198/0.28)] text-[#10654d]" : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary hover:border-transparent hover:bg-[#99743d] hover:text-text-inverse active:border-transparent active:bg-[#2f2722] active:text-text-inverse"
            }`}
          >
            {notified ? (
              <>
                <Icon name="check-input" size={20} /> We’ll let you know
              </>
            ) : (
              "Notify me when it’s back"
            )}
          </button>
        ) : bagged ? (
          <Link
            href="/bag"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#5aa17d] bg-[rgb(185_228_198/0.28)] font-heading text-lg text-[#10654d] transition-colors hover:bg-[rgb(185_228_198/0.5)]"
          >
            <Icon name="check-input" size={20} />
            In your bag · View
          </Link>
        ) : (
          <button
            type="button"
            onClick={onAdd}
            aria-label={`Add ${it.name} to cart`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[rgb(166_162_158/0.82)] bg-white font-heading text-lg text-text-secondary transition-colors duration-300 group-hover/card:border-[#99743d] group-hover/card:bg-[#99743d] group-hover/card:text-text-inverse group-focus-within/card:border-[#99743d] group-focus-within/card:bg-[#99743d] group-focus-within/card:text-text-inverse active:!border-[#2f2722] active:!bg-[#2f2722]"
          >
            <Icon name="wl-cart" size={24} tint="currentColor" />
            Add to cart
          </button>
        )}
      </div>
    </li>
  );
}

function Bar({ pct }: { pct: number }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(t);
  }, []);
  return (
    <span
      className="absolute inset-y-0 left-0 rounded-[10px] transition-[width] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{ width: shown ? `${pct}%` : 0, backgroundImage: "linear-gradient(90deg, #efc958 62%, #fcedb6 80%, #fffcf4 113%)" }}
    />
  );
}

function RedeemDialog({ points, onClose, onRedeem }: { points: number; onClose: () => void; onRedeem: (r: (typeof rewards)[number]) => void }) {
  const [pick, setPick] = useState<string | null>(null);
  const chosen = rewards.find((r) => r.id === pick);
  return (
    <Dialog title="Redeem points" onClose={onClose}>
      <p className="mt-1 font-body text-base text-text-secondary">
        You have <strong className="font-semibold text-text-primary">{points.toLocaleString("en-US")} pts</strong>. Pick a reward to add to your next order.
      </p>
      <div role="radiogroup" aria-label="Rewards" className="mt-5 flex flex-col gap-3">
        {rewards.map((r) => {
          const can = points >= r.pts;
          const on = pick === r.id;
          return (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={!can}
              onClick={() => setPick(r.id)}
              className={`flex min-h-16 items-center justify-between gap-3 rounded-xl border px-4 text-left transition-[border-color,background-color] disabled:cursor-not-allowed disabled:opacity-50 ${
                on ? "border-[#d29d47] bg-[rgb(255_220_159/0.15)]" : "border-[rgb(166_162_158/0.82)] bg-white hover:border-btn-primary"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={`flex size-5 items-center justify-center rounded-full border ${on ? "border-[#d29d47]" : "border-[#827367]"}`}>
                  {on && <span className="size-2.5 rounded-full bg-[#d29d47]" />}
                </span>
                <span className="font-body text-base text-text-primary">{r.label}</span>
              </span>
              <span className="font-body text-sm font-semibold whitespace-nowrap text-[#8d5423]">{r.pts.toLocaleString("en-US")} pts</span>
            </button>
          );
        })}
      </div>
      <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
          Cancel
        </button>
        <button
          type="button"
          disabled={!chosen}
          onClick={() => chosen && onRedeem(chosen)}
          className={primaryBtn}
        >
          {chosen ? `Redeem ${chosen.pts.toLocaleString("en-US")} pts` : "Choose a reward"}
        </button>
      </div>
    </Dialog>
  );
}
