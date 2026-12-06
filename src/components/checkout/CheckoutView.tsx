"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/dashboard/BottomSheet";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { AddressStep } from "./AddressStep";
import { ShippingStep } from "./ShippingStep";
import { PaymentStep } from "./PaymentStep";
import { ProcessingOverlay } from "./ProcessingOverlay";
import { ReviewSections } from "./ReviewView";
import { ConfirmationView, type PlacedOrder } from "./ConfirmationView";
import { navigate } from "@/lib/navigate";
import { EditLink, StepIndicator, StepTitle, emailOk } from "./StepParts";
import { bag, checkout, SHIPPING_COST, type BagItem } from "@/lib/store";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const TAX = 50;
const PROMO = { code: "OAKLEN10", rate: 0.1 };

// Figma "Order Summary Item": 180px image, name, was/now price, savings chip, details.
function OrderItem({ item }: { item: BagItem }) {
  const save = item.compareAt ? (item.compareAt - item.price) * item.qty : 0;
  const pct = item.compareAt ? Math.round((1 - item.price / item.compareAt) * 100) : 0;
  return (
    <li className="flex items-start gap-4 pb-[30px] md:gap-8">
      <Link href={`/products/${item.id}`} className="relative aspect-square w-[40%] max-w-[160px] shrink-0 overflow-hidden rounded-2xl bg-listing md:w-[160px]">
        <Image src={item.image} alt={item.name} fill sizes="180px" className="object-contain" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className="font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-[27px]">{item.name}</h3>
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-col items-start gap-1">
            <p className="font-body text-text-primary">
              {item.compareAt && (
                <s className="text-base leading-6 text-[#6d6561]">
                  <span className="sr-only">Was </span>
                  {money(item.compareAt * item.qty)}
                </s>
              )}{" "}
              {item.compareAt && <span className="sr-only">now </span>}
              <span className="font-heading text-lg leading-6 font-semibold">{money(item.price * item.qty)}</span>
            </p>
            {save > 0 && (
              <p className="rounded-pill bg-[rgb(185_228_198/0.35)] px-2.5 py-0.5 font-body text-sm leading-6 text-text-primary">
                Save <span className="font-semibold text-[#10654d]">{pct}%</span> ({money(save)})
              </p>
            )}
          </div>
          <dl className="mt-1 flex flex-col gap-1.5 font-body text-base leading-6 text-text-primary">
            <div>
              <dt className="inline text-text-secondary">Qty: </dt>
              <dd className="inline">{item.qty}</dd>
            </div>
            <div>
              <dt className="inline text-text-secondary">Color: </dt>
              <dd className="inline">{item.color}</dd>
            </div>
            <div className="line-clamp-2 md:line-clamp-none">
              <dt className="inline text-text-secondary">Material: </dt>
              <dd className="inline">{item.material}</dd>
            </div>
          </dl>
        </div>
      </div>
    </li>
  );
}

function OrderItems({ items, onEdit }: { items: BagItem[]; onEdit?: () => void }) {
  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="flex items-center justify-between gap-4">
        <p className="font-body text-xl leading-[27px] text-text-primary">Estimated delivery: 7–14 business days</p>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 items-center rounded-pill border border-[rgb(181_170_159/0.55)] bg-white px-4 font-heading text-base whitespace-nowrap text-text-primary transition-[border-color,transform] duration-200 hover:border-text-primary active:scale-[0.97]"
          >
            Edit
          </button>
        )}
      </div>
      <ul className="flex flex-col">
        {/* Most recently added first, as in the bag */}
        {[...items].reverse().map((i) => (
          <OrderItem key={i.key} item={i} />
        ))}
      </ul>
    </div>
  );
}

// Figma "Order summary container": totals, "Add promo code" (coupon icon), total, help links.
function OrderTotals({ subtotal, showHeader }: { subtotal: number; showHeader: boolean }) {
  const { promo, shipping } = checkout.use();
  const ship = SHIPPING_COST[shipping ?? "standard"];
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const discount = promo ? Math.round(subtotal * PROMO.rate) : 0;
  const total = subtotal - discount + TAX + ship;
  const rows: [string, string][] = [
    ["Subtotal", money(subtotal)],
    ...(discount ? ([[`Promo ${PROMO.code}`, `−${money(discount)}`]] as [string, string][]) : []),
    ["Estimated tax", money(TAX)],
    ["Estimated shipping", ship ? money(ship) : "Free"],
  ];
  const apply = () => {
    const c = code.trim().toUpperCase();
    const ok = c === PROMO.code;
    if (ok) checkout.set((s) => ({ ...s, promo: true }));
    setError(!c ? "Enter a promo code" : ok ? "" : `“${code.trim()}” isn’t a valid code`);
    if (ok) setOpen(false);
  };

  return (
    <section
      aria-label="Order total"
      className="flex flex-col gap-[11px] rounded-3xl border border-[rgb(181_170_159/0.35)] bg-[#f4f1ec] p-6 md:p-8"
    >
      {showHeader && (
        <div className="flex items-center justify-between pb-4">
          <h2 className="font-heading text-2xl leading-[27px] text-text-primary">Your order</h2>
          <Link href="/bag" className="inline-flex h-10 items-center rounded-pill border border-[rgb(181_170_159/0.55)] bg-white px-4 font-heading text-base whitespace-nowrap text-text-primary transition-[border-color,transform] duration-200 hover:border-text-primary active:scale-[0.97]">
            Edit
          </Link>
        </div>
      )}
      <div className="flex flex-col gap-6 border-b-[0.8px] border-border-mild pb-7">
        <dl className="flex flex-col gap-4">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between font-body text-base leading-6 text-text-secondary md:text-lg">
              <dt>{k}</dt>
              <dd className={`font-medium ${k.startsWith("Promo") ? "text-[#10654d]" : "text-text-primary"}`}>{v}</dd>
            </div>
          ))}
        </dl>
        {promo ? (
          <p className="flex items-center gap-3.5 font-body text-lg leading-[27px] text-[#10654d] md:text-xl">
            <Icon name="coupon" size={32} />
            {PROMO.code} applied: 10% off
          </p>
        ) : open ? (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              apply();
            }}
          >
            <div className="flex items-center gap-3">
              <label className="sr-only" htmlFor="checkout-promo">
                Promo code
              </label>
              <input
                id="checkout-promo"
                autoFocus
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
            {error && (
              <p role="status" className="font-body text-sm text-[#b42318]">
                {error}
              </p>
            )}
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="-ml-2 flex items-center gap-3 self-start rounded-pill px-2 py-1 font-body text-base leading-6 text-text-primary transition-colors hover:bg-[rgb(237_209_170/0.35)] md:text-lg"
          >
            <Icon name="coupon" size={32} />
            Add promo code
          </button>
        )}
      </div>
      <div className="flex items-center justify-between border-b-[0.8px] border-border-mild py-[26px]">
        <span className="font-body text-xl leading-[27px] text-text-primary md:text-2xl">Total (incl. tax)</span>
        <span className="font-heading text-[32px] leading-[48px] font-semibold text-text-primary md:text-4xl">{money(total)}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-5">
        <p className="font-body text-base leading-6 whitespace-nowrap text-text-secondary">
          Need help? <span className="font-medium text-text-primary">We’re here</span>
        </p>
        <div className="flex items-center gap-2">
          {[
            ["message-help", "Chat with us", "#"],
            ["phone", "Call us", "tel:+18005550123"],
            ["email-help", "Email us", "mailto:help@oaklen.com"],
          ].map(([icon, label, href]) => (
            <a key={icon} href={href} aria-label={label} className="flex size-10 items-center justify-center rounded-full bg-btn-primary btn-liquid transition-transform duration-200 hover:scale-105 focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-95">
              <Icon name={icon} size={20} tint="#fffefc" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactStep({ step, setStep }: { step: number; setStep: (n: number) => void }) {
  const saved = checkout.use().email;
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  // The overlay may have stored an email; it only exists in the browser.
  useEffect(() => setEmail((e) => e || saved), [saved]);
  const active = step === 0;
  const valid = emailOk(email);
  const edit = () => {
    setStep(0);
    requestAnimationFrame(() => document.getElementById("checkout-email")?.focus());
  };

  return (
    <section aria-labelledby="step-contact" className="flex flex-col gap-6 border-b-[0.7px] border-border-mild pb-8">
      <div className="flex items-center gap-4 md:gap-6">
        <StepIndicator n={1} state={active ? "active" : "done"} />
        <StepTitle>
          <span id="step-contact">Contact</span>
        </StepTitle>
        <EditLink onClick={edit} />
      </div>
      {active ? (
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (!valid) return;
            checkout.set((s) => ({ ...s, email: email.trim() }));
            setStep(1);
          }}
        >
          <TextField size="lg"
            id="checkout-email"
            label="Email"
            required
            type="email"
            value={email}
            onChange={setEmail}
            onBlur={() => setTouched(true)}
            placeholder="Email address"
            icon="email"
            onClear={() => setEmail("")}
            autoComplete="email"
            inputClassName="md:text-lg"
            error={touched && !valid ? "Enter a valid email address" : undefined}
          />
          <button
            type="submit"
            data-step-cta
            className="flex min-h-14 items-center justify-center rounded-btn bg-btn-primary px-7 py-3 font-heading text-lg text-text-inverse btn-liquid md:min-h-16 md:py-5"
          >
            Continue to address
          </button>
        </form>
      ) : (
        // Checkout_02: the confirmed email stays visible as a success field; Edit reopens it.
        <div onClick={edit}>
          <TextField size="lg" label="Email" required type="email" value={email} onChange={() => {}} readOnly status={{ tone: "success" }} inputClassName="md:text-lg cursor-pointer" />
        </div>
      )}
    </section>
  );
}



// Phones: a bar fixed to the bottom with the total and the current step's button. It shows only
// while that step's own button is below the screen, hides while a field has focus (the keyboard
// is up) and never doubles the button. Tapping the total opens the order in a bottom sheet.
function MobileCheckoutBar({ items, subtotal, total, count }: { items: BagItem[]; subtotal: number; total: number; count: number }) {
  const [cta, setCta] = useState<HTMLButtonElement | null>(null);
  const [label, setLabel] = useState("");
  const [below, setBelow] = useState(false);
  const [typing, setTyping] = useState(false);
  const [sheet, setSheet] = useState(false);

  // The active step's button changes as the steps advance (and its label with the payment method).
  useEffect(() => {
    const find = () => {
      const el = document.querySelector<HTMLButtonElement>("[data-step-cta]");
      setCta((prev) => (prev === el ? prev : el));
      setLabel(el?.textContent?.trim() ?? "");
    };
    find();
    const mo = new MutationObserver(find);
    mo.observe(document.querySelector("main") ?? document.body, { subtree: true, childList: true, characterData: true });
    return () => mo.disconnect();
  }, []);

  // Only while the real button is further down the page; once scrolled past it, the bar stays away.
  useEffect(() => {
    if (!cta) return setBelow(false);
    const io = new IntersectionObserver(([e]) => setBelow(!e.isIntersecting && e.boundingClientRect.top > 0));
    io.observe(cta);
    return () => io.disconnect();
  }, [cta]);

  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement && t.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select');
    const on = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const off = () => window.setTimeout(() => setTyping(isField(document.activeElement)), 0);
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => {
      document.removeEventListener("focusin", on);
      document.removeEventListener("focusout", off);
    };
  }, []);

  const show = !!cta && below && !typing && !sheet;
  const go = () => {
    cta?.click();
    // If the step didn't pass, bring the first field that needs attention into view.
    window.setTimeout(() => {
      const bad = document.querySelector<HTMLElement>('main [aria-invalid="true"]');
      if (bad) {
        bad.scrollIntoView({ block: "center", behavior: "smooth" });
        bad.focus({ preventScroll: true });
      }
    }, 60);
  };

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 z-30 flex flex-col gap-3 rounded-t-3xl bg-btn-primary px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(47_39_34/0.18)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!show}
      >
        <button
          type="button"
          tabIndex={show ? 0 : -1}
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
          className="-mx-2 flex items-center justify-between rounded-xl px-2 py-1 text-text-inverse transition-colors active:bg-[rgb(255_255_255/0.08)]"
        >
          <span className="flex items-center gap-1.5 font-body text-base">
            Total · {count} {count === 1 ? "item" : "items"}
            <Icon name="chevron-down-md" size={20} tint="#fffefc" className="rotate-180" />
          </span>
          <span className="font-heading text-2xl font-medium">{money(total)}</span>
        </button>
        <button
          type="button"
          tabIndex={show ? 0 : -1}
          onClick={go}
          className="flex min-h-14 items-center justify-center gap-2 rounded-pill bg-white px-6 font-heading text-lg text-text-primary transition-[background-color,transform] active:scale-[0.98] active:bg-[rgb(237_209_170)]"
        >
          <span className="truncate">{label}</span>
          <Icon name="arrow-dark" size={24} />
        </button>
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Your order">
        <div className="flex flex-col gap-8 px-5 pt-5 pb-6">
          <OrderItems items={items} />
          <OrderTotals subtotal={subtotal} showHeader={false} />
        </div>
      </BottomSheet>
    </>
  );
}

// Figma "Checkout_01" to "Checkout_04" at 1920, 1201 (small desktop), 1200 (tablet) and 390.
export function CheckoutView() {
  const items = bag.use();
  const { promo, shipping } = checkout.use();
  const [step, setStep] = useState(0);
  const [orderOpen, setOrderOpen] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const review = step === 4;
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const discount = promo ? Math.round(subtotal * PROMO.rate) : 0;
  const total = subtotal - discount + TAX + SHIPPING_COST[shipping ?? "standard"];

  // Once the order is placed the bag is emptied, so the confirmation keeps its own copy.
  if (placed) return <ConfirmationView order={placed} />;

  if (items.length === 0)
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center">
        <h1 className="type-page text-text-primary">Checkout</h1>
        <p className="font-body text-lg text-text-secondary">Your bag is empty.</p>
        <Link href="/shop" className="rounded-btn bg-btn-primary px-8 py-4 font-heading text-lg text-text-inverse btn-liquid">
          Continue shopping
        </Link>
      </div>
    );

  return (
    <div className="flex flex-col gap-8 lg:gap-[120px]">
      <header className="flex flex-col items-center gap-0.5 text-center">
        <h1 className="type-page text-text-primary">{review ? "Review Your Order" : "Checkout"}</h1>
        {!review && (
          <p className="font-heading text-base leading-[18px] text-text-secondary">
            ({count} {count === 1 ? "item" : "items"}) {money(total)}
          </p>
        )}
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] desk:grid-cols-[minmax(0,620px)_minmax(0,1fr)]">
        {/* Tablet and phone: the order sits above the steps, collapsible */}
        <div className="flex flex-col gap-8 lg:hidden">
          <div className="flex flex-col gap-6">
            <button
              type="button"
              onClick={() => setOrderOpen((o) => !o)}
              aria-expanded={orderOpen}
              aria-controls="order-items"
              className={`flex min-h-14 items-center justify-between rounded-2xl border border-[rgb(181_170_159/0.35)] px-5 font-heading text-xl leading-[27px] text-text-primary transition-colors focus-visible:border-text-primary focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none ${
                orderOpen ? "bg-[rgb(237_209_170/0.32)]" : "bg-white hover:bg-[rgb(237_209_170/0.16)]"
              }`}
            >
              <span className="flex items-center gap-2">
                Your order
                <span className="rounded-pill bg-btn-primary px-2 font-body text-xs leading-5 font-semibold text-text-inverse">{items.reduce((n, i) => n + i.qty, 0)}</span>
              </span>
              <Icon name="chevron-down-md" size={24} className={`transition-transform duration-300 ${orderOpen ? "rotate-180" : ""}`} />
            </button>
            <div id="order-items" hidden={!orderOpen}>
              <OrderItems items={items} />
            </div>
          </div>
          <OrderTotals subtotal={subtotal} showHeader={false} />
        </div>

        {review ? (
          <div className="flex flex-col gap-7">
            {/* Desktop: the items lead the review; tablet and phone show them in "Your order" above */}
            <div className="hidden flex-col gap-7 lg:flex">
              <h2 className="font-heading text-2xl leading-[27px] text-text-primary">Your order</h2>
              <OrderItems items={items} onEdit={() => navigate("/bag")} />
            </div>
            <ReviewSections setStep={setStep} total={money(total)} onConfirm={() => setProcessing(`#OAK-${Math.floor(10000 + Math.random() * 89999)}`)} />
          </div>
        ) : (
          <div className="flex flex-col gap-7">
            <ContactStep step={step} setStep={setStep} />
            <AddressStep step={step} setStep={setStep} />
            <ShippingStep step={step} setStep={setStep} />
            <PaymentStep step={step} setStep={setStep} total={money(total)} />
          </div>
        )}

        <aside aria-label="Your order" className="hidden flex-col gap-10 border-l-[0.7px] border-border-mild pl-[34px] lg:flex">
          <OrderTotals subtotal={subtotal} showHeader />
          {!review && <OrderItems items={items} />}
        </aside>
      </div>

      {!processing && <MobileCheckoutBar items={items} subtotal={subtotal} total={total} count={count} />}

      {processing && (
        <ProcessingOverlay
          order={processing}
          items={count}
          total={money(total)}
          onDone={() => {
            setPlaced({
              number: processing,
              items,
              info: checkout.get(),
              subtotal,
              discount,
              tax: TAX,
              shipping: SHIPPING_COST[shipping ?? "standard"],
              total,
            });
            setProcessing(null);
            bag.set(() => []);
            window.scrollTo({ top: 0 });
            requestAnimationFrame(() => document.getElementById("conf-title")?.focus());
          }}
        />
      )}
    </div>
  );
}
