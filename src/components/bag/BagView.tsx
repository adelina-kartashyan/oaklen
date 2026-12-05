"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccountDialog } from "@/components/account/AccountDialog";
import { navigate } from "@/lib/navigate";
import { session } from "@/lib/session";
import { FilterSelect } from "@/components/product/Reviews";
import { Stepper } from "@/components/product/Stepper";
import { Icon } from "@/components/ui/Icon";
import { useFavorites } from "@/lib/favorites";
import { bag, checkout, type BagItem } from "@/lib/store";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const TAX = 50;
const SHIPPING = 50;
const PROMO = { code: "OAKLEN10", rate: 0.1 };
const SORTS = ["Recently added", "Price: high to low", "Price: low to high", "Name"];

// Figma Button/UI secondary stroke, icon only (56px circle). Hover and press fill dark with an inverse icon.
function RoundButton({ icon, label, onClick, pressed }: { icon: string; label: string; onClick: () => void; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className="flex size-12 items-center justify-center rounded-full border border-[rgb(181_170_159/0.55)] bg-white transition-[border-color,background-color,transform] duration-200 hover:border-text-primary hover:bg-[rgb(237_209_170/0.22)] focus-visible:border-text-primary focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-95 aria-pressed:border-text-primary aria-pressed:bg-[rgb(237_209_170/0.3)] md:size-14"
    >
      <span key={String(pressed)} className={pressed ? "animate-[check-pop_350ms_cubic-bezier(0.34,1.56,0.64,1)]" : ""}>
        <Icon name={pressed && icon === "heart-md" ? "heart-filled" : icon} size={24} />
      </span>
    </button>
  );
}

// Figma "Cart item": 280px image, name, details, stock status, Edit + price on the right,
// then stepper, remove and save. Phones put Edit and the price under the stepper.
function CartItem({ item }: { item: BagItem }) {
  const { has, toggle } = useFavorites();
  const saved = has(item.id);
  const href = `/products/${item.id}`;
  const setQty = (qty: number) => bag.set((items) => items.map((i) => (i.key === item.key ? { ...i, qty } : i)));
  const remove = () => bag.set((items) => items.filter((i) => i.key !== item.key));
  const save = item.compareAt ? (item.compareAt - item.price) * item.qty : 0;
  const pct = item.compareAt ? Math.round((1 - item.price / item.compareAt) * 100) : 0;
  const price = (
    <div className="flex flex-col items-end gap-1.5">
      <p className="font-body whitespace-nowrap text-text-primary">
        {item.compareAt && (
          <s className="mr-2 text-base leading-6 text-[#6d6561] md:text-lg">
            <span className="sr-only">Was </span>
            {money(item.compareAt * item.qty)}
          </s>
        )}
        {item.compareAt && <span className="sr-only"> now </span>}
        <span className="font-heading text-xl leading-6 font-semibold md:text-2xl">{money(item.price * item.qty)}</span>
      </p>
      {save > 0 && (
        <p className="rounded-pill bg-[rgb(185_228_198/0.35)] px-2.5 py-0.5 font-body text-sm leading-6 whitespace-nowrap text-text-primary">
          Save <span className="font-semibold text-[#10654d]">{pct}%</span> ({money(save)})
        </p>
      )}
    </div>
  );
  const edit = (
    <Link
      href={href}
      className="inline-flex h-10 items-center rounded-pill border border-[rgb(181_170_159/0.55)] bg-white px-4 font-heading text-base whitespace-nowrap text-text-primary transition-[border-color,transform] duration-200 hover:border-text-primary focus-visible:border-text-primary focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-[0.97]"
    >
      Edit<span className="sr-only"> {item.name}</span>
    </Link>
  );

  return (
    <article className="flex flex-col gap-6 md:flex-row md:gap-10">
      <div className="flex gap-3 md:contents">
        <Link href={href} className="group/img relative block aspect-square w-[45%] shrink-0 overflow-hidden rounded-2xl bg-listing md:size-[240px] md:w-auto">
          <Image src={item.image} alt={item.name} fill sizes="(min-width: 768px) 280px, 45vw" className="object-contain transition-transform duration-500 group-hover/img:scale-[1.03] motion-reduce:transition-none" />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-2 md:hidden">
          <h3 className="font-heading text-xl leading-6 font-medium text-text-primary">
            <Link href={href}>{item.name}</Link>
          </h3>
          <Details item={item} />
          <Stock />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 md:justify-between md:gap-8">
        <div className="hidden items-start justify-between gap-4 md:flex">
          <div className="flex min-w-0 flex-col gap-2">
            <h3 className="font-heading text-2xl leading-[27px] text-text-primary">
              <Link href={href} className="link-draw">
                {item.name}
              </Link>
            </h3>
            <Details item={item} />
            <Stock />
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            {edit}
            {price}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Stepper size="md" value={item.qty} onChange={setQty} />
          <RoundButton icon="trash-md" label={`Remove ${item.name}`} onClick={remove} />
          <RoundButton
            icon="heart-md"
            label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            pressed={saved}
            onClick={() => toggle(item.id)}
          />
        </div>

        <div className="flex items-start justify-between md:hidden">
          {edit}
          {price}
        </div>
      </div>
    </article>
  );
}

function Stock() {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-2 font-body">
      <span className="inline-flex items-center gap-1.5 rounded-pill bg-[rgb(185_228_198/0.35)] px-2.5 py-0.5 text-sm leading-6 font-medium text-[#10654d]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-[#1f7a5a]" />
        In stock
      </span>
      <span className="text-sm leading-6 text-text-secondary md:text-base">Ships in 2–3 days</span>
    </p>
  );
}

function Details({ item }: { item: BagItem }) {
  return (
    <dl className="flex flex-col gap-1.5 font-body text-base leading-6 text-text-primary">
      <div>
        <dt className="inline text-text-secondary">Qty: </dt>
        <dd className="inline">{item.qty}</dd>
      </div>
      <div>
        <dt className="inline text-text-secondary">Color: </dt>
        <dd className="inline">{item.color}</dd>
      </div>
      <div>
        <dt className="inline text-text-secondary">Material: </dt>
        <dd className="inline">{item.material}</dd>
      </div>
    </dl>
  );
}

// Figma "Order summary container"
function Summary({
  count,
  subtotal,
  discount,
  total,
  onCheckout,
  promo,
  setPromo,
  buttonRef,
}: {
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  onCheckout: () => void;
  promo: { applied: boolean; error: string };
  setPromo: (code: string) => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const [code, setCode] = useState("");
  const rows = [
    [`Subtotal (${count} ${count === 1 ? "item" : "items"})`, money(subtotal)],
    ...(discount ? [[`Promo ${PROMO.code}`, `−${money(discount)}`]] : []),
    ["Estimated tax", money(TAX)],
    ["Estimated shipping", money(SHIPPING)],
  ];
  return (
    <aside aria-label="Order summary" className="flex flex-col gap-[11px] rounded-3xl border border-[rgb(181_170_159/0.35)] bg-[#f4f1ec] p-6 md:p-8">
      <h2 className="pb-4 font-heading text-2xl leading-[27px] text-text-primary">Summary</h2>
      <div className="flex flex-col gap-6 border-b-[0.8px] border-border-mild pb-7">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setPromo(code);
          }}
        >
          <div className="flex items-center gap-3">
            <label className="sr-only" htmlFor="promo">
              Promo code
            </label>
            <input
              id="promo"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Promo code"
              className="h-12 min-w-0 flex-1 rounded-pill border-[0.8px] border-border-input bg-white px-5 font-body text-base text-text-primary outline-none placeholder:text-placeholder hover:border-text-secondary focus:border-[1.4px] focus:border-text-accent focus:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] transition-[border-color,box-shadow]"
            />
            <button
              type="submit"
              className="btn-liquid h-12 shrink-0 rounded-pill bg-btn-primary px-6 font-heading text-base text-text-inverse active:scale-[0.97]"
            >
              Add
            </button>
          </div>
          {(promo.applied || promo.error) && (
            <p role="status" className={`font-body text-sm ${promo.applied ? "text-[#10654d]" : "text-[#b42318]"}`}>
              {promo.applied ? `${PROMO.code} applied: 10% off` : promo.error}
            </p>
          )}
        </form>
        <dl className="flex flex-col gap-4">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between font-body text-base leading-6 text-text-secondary md:text-lg">
              <dt>{k}</dt>
              <dd className={`font-medium ${k.startsWith("Promo") ? "text-[#10654d]" : "text-text-primary"}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex items-center justify-between py-[26px]">
        <span className="font-body text-xl leading-[27px] text-text-primary md:text-2xl">Total (incl. tax)</span>
        <span className="font-heading text-[32px] leading-[48px] font-semibold text-text-primary md:text-4xl">{money(total)}</span>
      </div>
      <button
        ref={buttonRef}
        type="button"
        onClick={onCheckout}
        className="flex min-h-14 items-center justify-center gap-2 rounded-pill bg-btn-primary py-3 pr-6 pl-8 font-heading text-lg text-text-inverse btn-liquid active:scale-[0.98] md:min-h-16"
      >
        Proceed to Checkout
        <Icon name="arrow-checkout" size={32} />
      </button>
      <ul className="flex flex-col gap-3 pt-5 font-body text-base leading-6 text-text-primary">
        {[
          ["shield", "Secure checkout. Free 30-day returns."],
          ["truck-b", "Fast delivery"],
          ["calendar", "Estimated delivery: 7–14 business days"],
        ].map(([icon, text]) => (
          <li key={icon} className="flex items-center gap-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[rgb(181_170_159/0.45)] bg-[rgb(255_254_252/0.6)]">
              <Icon name={icon} size={20} />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function BagView() {
  const items = bag.use();
  const [sort, setSort] = useState(SORTS[0]);
  const [auth, setAuth] = useState(false);
  const me = session.use();
  // Signed-in shoppers go straight to checkout; everyone else picks guest, sign in or a new account.
  const startCheckout = () => (me.signedIn ? navigate("/checkout") : setAuth(true));
  const [promoError, setPromoError] = useState("");
  const promo = { applied: checkout.use().promo, error: promoError };
  const [showBar, setShowBar] = useState(false);
  const checkoutBtn = useRef<HTMLButtonElement>(null);

  const sorted = useMemo(() => {
    const list = [...items];
    if (sort === "Price: high to low") list.sort((a, b) => b.price * b.qty - a.price * a.qty);
    else if (sort === "Price: low to high") list.sort((a, b) => a.price * a.qty - b.price * b.qty);
    else if (sort === "Name") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.reverse();
    return list;
  }, [items, sort]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const discount = promo.applied ? Math.round(subtotal * PROMO.rate) : 0;
  const total = subtotal - discount + TAX + SHIPPING;

  // Phones: a sticky total + checkout bar while the summary button is off screen (390 frame).
  useEffect(() => {
    const el = checkoutBtn.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [items.length]);

  const setPromo = (code: string) => {
    const c = code.trim().toUpperCase();
    const applied = c === PROMO.code;
    checkout.set((s) => ({ ...s, promo: applied }));
    setPromoError(!c ? "Enter a promo code" : applied ? "" : `“${code.trim()}” isn’t a valid code`);
  };

  return (
    <>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-2 md:gap-4">
          <h1 className="type-page text-text-primary">
            Your bag ({count} {count === 1 ? "item" : "items"})
          </h1>
          <p className="font-body text-base leading-6 text-text-primary md:text-xl md:leading-[27px]">See items in your bag</p>
        </div>
        {items.length > 1 && (
          <FilterSelect
            label="Sort by"
            listLabel="Sort bag"
            options={SORTS}
            value={sort}
            onChange={setSort}
            align="right"
            className="self-start"
          />
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-5 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-[#f4f1ec] px-6 py-20 text-center">
          <Icon name="bag-lg" size={48} />
          <h2 className="type-h6 text-text-primary">Your bag is empty</h2>
          <p className="font-body text-base text-text-secondary">Pieces you add will show up here.</p>
          <Link
            href="/shop"
            className="flex min-h-14 items-center gap-2 rounded-pill bg-btn-primary px-8 font-heading text-lg text-text-inverse btn-liquid active:scale-[0.98]"
          >
            Continue shopping
            <Icon name="arrow-inverse" size={24} />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 md:mt-20 desk:grid-cols-[minmax(0,812fr)_minmax(0,533fr)] desk:gap-20">
          <ul className="flex flex-col">
            {sorted.map((item, i) => (
              <li
                key={item.key}
                className={`${i > 0 ? "border-t border-[rgb(181_170_159/0.35)] pt-6 md:pt-10" : ""} ${
                  i < sorted.length - 1 ? "pb-6 md:pb-10" : ""
                }`}
              >
                <CartItem item={item} />
              </li>
            ))}
          </ul>
          <div className="desk:sticky desk:top-28">
            <Summary
              count={count}
              subtotal={subtotal}
              discount={discount}
              total={total}
              onCheckout={startCheckout}
              promo={promo}
              setPromo={setPromo}
              buttonRef={checkoutBtn}
            />
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 flex flex-col gap-4 rounded-t-3xl bg-btn-primary px-4 pt-5 pb-5 transition-transform duration-300 md:hidden ${
            showBar && !auth ? "translate-y-0" : "translate-y-full"
          }`}
          aria-hidden={!showBar}
        >
          <div className="flex items-center justify-between text-text-inverse">
            <span className="font-body text-lg">Total (incl. tax)</span>
            <span className="font-heading text-[28px] font-medium">{money(total)}</span>
          </div>
          <button
            type="button"
            tabIndex={showBar ? 0 : -1}
            onClick={startCheckout}
            className="flex min-h-14 items-center justify-center gap-2 rounded-pill bg-white font-heading text-lg text-text-primary transition-[background-color,transform] hover:bg-[rgb(237_209_170)] active:scale-[0.98]"
          >
            Proceed to Checkout
            <Icon name="arrow-dark" size={24} />
          </button>
        </div>
      )}

      {auth && (
        <AccountDialog
          onClose={() => setAuth(false)}
          onGuest={(mail) => {
            if (mail) checkout.set((c) => ({ ...c, email: mail }));
            navigate("/checkout");
          }}
          onSignedIn={() => {
            const mail = session.get().email;
            if (mail) checkout.set((c) => ({ ...c, email: mail }));
            navigate("/checkout");
          }}
        />
      )}
    </>
  );
}
