"use client";

import { FilterSelect } from "@/components/product/Reviews";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/catalog";
import { useFavorites } from "@/lib/favorites";
import { bag } from "@/lib/store";
import { wishItem, type WishItem } from "@/lib/wishlist";
import { navigate } from "@/lib/navigate";
import { session } from "@/lib/session";
import { btn } from "@/components/ui/buttons";

// Storefront wishlist (/wishlist): what a shopper has hearted, without needing an account.
// The signed-in version lives in the dashboard at /account/wishlist and reads the same list.

type Sort = "recent" | "low" | "high";
type Show = "all" | "stock" | "sale";

const sorts: { id: Sort; label: string }[] = [
  { id: "recent", label: "Recently saved" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
];

// 48px standard buttons, 40px compact ones (see the field and button sizes in TextField).
const darkBtn = btn("primary", "md");
const lightBtn = btn("secondary", "md");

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
          material: it.material.split(" · ")[0] ?? "",
          color: it.color,
        });
    }
    return next;
  });
}

const saved = (d: number) => (d === 0 ? "Saved today" : d === 1 ? "Saved yesterday" : d < 7 ? `Saved ${d} days ago` : d < 14 ? "Saved last week" : `Saved ${Math.round(d / 7)} weeks ago`);

type Note = { msg: string; undo?: () => void; href?: string; cta?: string };

export function SavedView() {
  const { ids, toggle, set } = useFavorites();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // Signed-in shoppers keep their wishlist in the account dashboard; this page is for guests.
  const me = session.use();
  useEffect(() => {
    if (me.signedIn) navigate("/account/wishlist");
  }, [me.signedIn]);
  const items = useMemo(() => ids.map(wishItem).filter((x): x is WishItem => !!x), [ids]);
  const [sort, setSort] = useState<Sort>("recent");
  const [show, setShow] = useState<Show>("all");
  const [inBag, setInBag] = useState<string[]>([]);
  const [notify, setNotify] = useState<string[]>([]);
  const [note, setNote] = useState<Note | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const say = (n: Note) => {
    window.clearTimeout(timer.current);
    setNote(n);
    timer.current = window.setTimeout(() => setNote(null), 5000);
  };

  const counts = {
    all: items.length,
    stock: items.filter((i) => i.inStock).length,
    sale: items.filter((i) => i.compareAt && i.compareAt > i.price).length,
  };
  const shown = useMemo(() => {
    const l = items.filter((i) => (show === "stock" ? i.inStock : show === "sale" ? i.compareAt && i.compareAt > i.price : true));
    if (sort === "low") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [items, show, sort]);
  const available = items.filter((i) => i.inStock);
  const total = items.reduce((s, i) => s + i.price, 0);

  const remove = (it: WishItem) => {
    const before = ids;
    toggle(it.id);
    say({ msg: `${it.name} removed`, undo: () => set(before) });
  };
  const add = (it: WishItem) => {
    addToBag([it]);
    setInBag((l) => [...l, it.id]);
    say({ msg: `${it.name} added to your bag`, href: "/bag", cta: "View bag" });
  };
  const addAll = () => {
    const todo = available.filter((i) => !inBag.includes(i.id));
    if (!todo.length) return say({ msg: "Everything in stock is already in your bag", href: "/bag", cta: "View bag" });
    addToBag(todo);
    setInBag((l) => [...l, ...todo.map((i) => i.id)]);
    say({ msg: `${todo.length} ${todo.length === 1 ? "piece" : "pieces"} added to your bag`, href: "/bag", cta: "View bag" });
  };
  const share = async () => {
    const url = `${location.origin}/wishlist`;
    try {
      if (navigator.share && matchMedia("(max-width: 767px)").matches) return await navigator.share({ title: "My Oaklen wishlist", url });
      await navigator.clipboard.writeText(url);
      say({ msg: "Link copied. Anyone with it can see your list" });
    } catch {
      say({ msg: "Couldn’t copy the link. Try again" });
    }
  };

  // Before the browser list loads, keep the layout steady instead of flashing the empty state.
  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  return (
    <>
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="type-page text-text-primary">Wishlist</h1>
          <p className="mt-1 font-body text-base text-text-secondary" aria-live="polite">
            {items.length ? `${items.length} saved ${items.length === 1 ? "piece" : "pieces"} · ${formatPrice(total)} in total` : "Nothing saved yet"}
          </p>
        </div>
        {items.length > 0 && (
          <div className="grid grid-cols-[auto_1fr] gap-3 md:flex">
            <button type="button" onClick={share} className={lightBtn}>
              <Icon name="wl-share" size={20} tint="currentColor" />
              Share
            </button>
            <button type="button" onClick={addAll} disabled={!available.length} className={`${darkBtn} disabled:pointer-events-none disabled:bg-[rgb(216_212_203/0.8)] disabled:text-[rgb(109_101_97/0.75)]`}>
              <Icon name="wl-cart" size={20} tint="currentColor" />
              Add all to bag
            </button>
          </div>
        )}
      </header>

      {/* Logged-out shoppers keep the list in this browser; signing in carries it to their account. */}
      <aside className="mt-6 flex flex-col gap-4 rounded-2xl border border-[rgb(181_170_159/0.42)] bg-listing p-5 sm:flex-row sm:items-center md:mt-8 md:px-6">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white">
          <Icon name="heart-filled" size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg leading-6 text-text-primary">Keep your list on every device</p>
          <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">It’s saved in this browser for now. Sign in to sync it and get an email when a saved piece drops in price.</p>
        </div>
        <Link href="/account/wishlist" className={`${lightBtn} h-10 px-4 sm:ml-2`}>
          Sign in
        </Link>
      </aside>

      {items.length === 0 ? (
        <section className="mt-10 flex flex-col items-center px-4 py-14 text-center md:py-20">
          <span className="relative flex size-24 items-center justify-center rounded-full bg-listing">
            <Icon name="heart-30" size={30} />
            <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border border-[rgb(181_170_159/0.5)] [animation-duration:2.4s]" />
          </span>
          <h2 className="mt-6 font-heading text-2xl text-text-primary">Your wishlist is empty</h2>
          <p className="mt-2 max-w-[420px] font-body text-base text-text-secondary">Tap the heart on any piece to save it here. We’ll keep it for you and let you know if the price drops.</p>
          <Link href="/shop" className={`${darkBtn} mt-6`}>
            Browse the living room
          </Link>
        </section>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-3 md:mt-10 md:flex-row md:items-center md:justify-between">
            <div role="group" aria-label="Show" className="-mx-[18px] flex gap-2 overflow-x-auto px-[18px] pb-1 [scrollbar-width:none] md:mx-0 md:px-0 md:pb-0">
              {(
                [
                  ["all", "All"],
                  ["stock", "In stock"],
                  ["sale", "On sale"],
                ] as [Show, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={show === id}
                  onClick={() => setShow(id)}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 font-body text-sm transition-[background-color,border-color,color,transform] duration-200 active:scale-95 ${
                    show === id ? "border-btn-primary bg-btn-primary text-text-inverse" : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary hover:border-btn-primary hover:text-text-primary"
                  }`}
                >
                  {label}
                  <span className={`rounded-full px-1.5 text-xs tabular-nums ${show === id ? "bg-[rgb(255_254_252/0.18)]" : "bg-listing"}`}>{counts[id]}</span>
                </button>
              ))}
            </div>
            {/* The same Sort by dropdown as Reviews and the Journal. */}
            <FilterSelect
              options={sorts.map((x) => x.label)}
              value={sorts.find((x) => x.id === sort)!.label}
              onChange={(l) => setSort(sorts.find((x) => x.label === l)!.id)}
              listLabel="Sort wishlist"
              align="right"
            />
          </div>

          {shown.length === 0 ? (
            <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[rgb(166_162_158/0.82)] px-6 py-12 text-center">
              <p className="font-body text-base text-text-secondary">{show === "sale" ? "None of your saved pieces are on sale right now." : "None of your saved pieces are in stock right now."}</p>
              <button type="button" onClick={() => setShow("all")} className={`${lightBtn} h-10`}>
                Show all saved pieces
              </button>
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:grid-cols-4 desk:gap-x-8">
              {shown.map((it) => (
                <SavedCard
                  key={it.id}
                  it={it}
                  inBag={inBag.includes(it.id)}
                  notified={notify.includes(it.id)}
                  onRemove={() => remove(it)}
                  onAdd={() => add(it)}
                  onNotify={() => {
                    setNotify((l) => (l.includes(it.id) ? l.filter((x) => x !== it.id) : [...l, it.id]));
                    say({ msg: notify.includes(it.id) ? "Back-in-stock alert turned off" : `We’ll email you when ${it.name} is back` });
                  }}
                />
              ))}
            </ul>
          )}
        </>
      )}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {note && (
          <div key={note.msg} className="pointer-events-auto flex max-w-[560px] animate-[pop-in_250ms_cubic-bezier(0.34,1.56,0.64,1)] items-center gap-4 rounded-full bg-btn-primary py-2 pr-2 pl-5 font-body text-sm text-text-inverse shadow-[0_8px_24px_rgb(47_39_34/0.25)] md:text-base">
            <span className="min-w-0 truncate py-2">{note.msg}</span>
            {note.undo && (
              <button
                type="button"
                onClick={() => {
                  note.undo!();
                  setNote(null);
                }}
                className="h-9 shrink-0 rounded-full bg-[rgb(255_254_252/0.14)] px-4 font-heading text-sm transition-colors hover:bg-[rgb(255_254_252/0.24)]"
              >
                Undo
              </button>
            )}
            {note.href && (
              <Link href={note.href} className="flex h-9 shrink-0 items-center rounded-full bg-[rgb(255_254_252/0.14)] px-4 font-heading text-sm transition-colors hover:bg-[rgb(255_254_252/0.24)]">
                {note.cta}
              </Link>
            )}
            {!note.undo && !note.href && <span className="w-1" />}
          </div>
        )}
      </div>
    </>
  );
}

function SavedCard({
  it,
  inBag,
  notified,
  onRemove,
  onAdd,
  onNotify,
}: {
  it: WishItem;
  inBag: boolean;
  notified: boolean;
  onRemove: () => void;
  onAdd: () => void;
  onNotify: () => void;
}) {
  const href = `/products/${it.id}`;
  const drop = it.compareAt && it.compareAt > it.price ? Math.round((1 - it.price / it.compareAt) * 100) : 0;
  return (
    <li className="group flex animate-[fade-in_300ms_ease-out] flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-listing">
        <Link href={href} aria-label={it.name} className="absolute inset-0">
          <Image
            src={it.image}
            alt={it.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={`object-contain p-[6%] transition-transform duration-500 group-hover:scale-[1.04] ${it.inStock ? "" : "opacity-60 grayscale-[35%]"}`}
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 md:p-3">
          <span>
            {!it.inStock ? (
              <span className="inline-flex h-6 items-center rounded-full bg-white px-2.5 font-body text-xs text-text-secondary">Out of stock</span>
            ) : drop ? (
              <span className="inline-flex h-6 items-center rounded-full bg-[#10654d] px-2.5 font-body text-xs text-white">−{drop}%</span>
            ) : null}
          </span>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${it.name} from wishlist`}
            className="pointer-events-auto flex size-10 items-center justify-center rounded-full border border-border-mild bg-white transition-[transform,border-color] duration-200 hover:scale-105 hover:border-btn-primary active:scale-90"
          >
            <Icon name="heart-filled" size={20} />
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <Link href={href} className="font-heading text-base leading-6 text-text-primary underline-offset-4 hover:underline md:text-lg">
          {it.name}
        </Link>
        {it.material && <p className="mt-0.5 line-clamp-1 font-body text-xs leading-5 text-text-secondary md:text-sm">{it.material}</p>}
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 font-body">
          <span className={`text-base ${drop ? "text-[#10654d]" : "text-text-primary"}`}>{formatPrice(it.price)}</span>
          {drop > 0 && <s className="text-sm text-text-secondary">{formatPrice(it.compareAt!)}</s>}
        </p>
        <p className="mt-1 font-body text-xs text-[rgb(109_101_97/0.8)]">{saved(it.daysAgo)}</p>
        <div className="mt-auto pt-3">
          {!it.inStock ? (
            <button
              type="button"
              onClick={onNotify}
              aria-pressed={notified}
              className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-btn border px-3 font-heading text-sm transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] md:text-base ${
                notified ? "border-[#5aa17d] bg-[rgb(185_228_198/0.28)] text-[#10654d]" : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary hover:border-btn-primary hover:text-text-primary"
              }`}
            >
              {notified ? "✓ We’ll let you know" : "Notify me"}
            </button>
          ) : inBag ? (
            <Link
              href="/bag"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-btn border border-[#5aa17d] bg-[rgb(185_228_198/0.28)] px-3 font-heading text-sm text-[#10654d] md:text-base"
            >
              ✓ In your bag
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-btn bg-btn-primary px-3 font-heading text-sm text-text-inverse transition-transform duration-200 btn-liquid active:scale-[0.97] md:text-base"
            >
              Add to bag
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
