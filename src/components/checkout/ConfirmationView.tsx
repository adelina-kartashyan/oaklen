"use client";
/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { SmartLink as Link } from "@/components/ui/SmartLink";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { type BagItem, type CheckoutInfo } from "@/lib/store";
import { cityLine } from "./AddressStep";
import { LOGOS } from "./ReviewView";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export type PlacedOrder = {
  number: string;
  items: BagItem[];
  info: CheckoutInfo;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
};

// "Wed Nov 26-27": the two-day delivery window shown under Standard delivery.
function windowLabel() {
  const a = new Date();
  a.setDate(a.getDate() + 8);
  const b = new Date(a);
  b.setDate(a.getDate() + 1);
  const day = a.toLocaleDateString("en-US", { weekday: "short" });
  const mon = a.toLocaleDateString("en-US", { month: "short" });
  return `${day} ${mon} ${a.getDate()}-${b.getDate()}`;
}

// Detail row inside the details card: a round warm icon tile, a small label and the content.
function DetailRow({ icon, label, children, action }: { icon: string; label: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 py-5 first:pt-0 last:pb-0">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[rgb(181_170_159/0.45)] bg-[rgb(255_254_252/0.6)]">
        <Icon name={icon} size={22} tint="#463a32" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="font-body text-xs leading-5 font-semibold tracking-[0.12em] text-text-secondary uppercase">{label}</h3>
        <div className="font-body text-base leading-6 text-text-primary">{children}</div>
      </div>
      {action}
    </div>
  );
}

const primaryBtn =
  "btn-liquid group flex h-14 w-full items-center justify-center gap-2 rounded-btn bg-btn-primary px-7 font-heading text-lg text-text-inverse transition-transform duration-200 active:scale-[0.98]";
const outlineBtn =
  "group flex h-14 w-full items-center justify-center gap-2 rounded-btn border border-[rgb(181_170_159/0.55)] bg-white px-7 font-heading text-lg text-text-primary transition-[background-color,border-color,transform] duration-200 hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] active:scale-[0.98]";

// Order summary: warm card, items with their line price, totals and a quiet help row.
function Summary({ order }: { order: PlacedOrder }) {
  const rows: [string, string][] = [
    ["Subtotal", money(order.subtotal)],
    ...(order.discount ? ([["Promo", `−${money(order.discount)}`]] as [string, string][]) : []),
    ["Tax", money(order.tax)],
    ["Shipping", order.shipping ? money(order.shipping) : "Free"],
  ];
  return (
    <section
      aria-labelledby="conf-summary"
      className="flex w-full flex-col gap-6 rounded-3xl border border-[rgb(181_170_159/0.6)] bg-[#f4f1ec] p-6 md:p-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="conf-summary" className="font-heading text-2xl leading-8 text-text-primary">
          Order summary
        </h2>
        <span className="font-body text-sm text-text-secondary">
          {order.items.reduce((n, i) => n + i.qty, 0)} items
        </span>
      </div>
      <ul className="flex flex-col divide-y divide-[rgb(181_170_159/0.35)]">
        {[...order.items].reverse().map((i) => (
          <li key={i.key} className="flex items-start gap-4 py-4 first:pt-0">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-[rgb(181_170_159/0.35)] bg-[#faf8f5]">
              <Image src={i.image} alt={i.name} fill sizes="80px" className="object-contain p-1.5" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-3">
                <p className="font-heading text-lg leading-6 text-text-primary">{i.name}</p>
                <p className="font-body text-base leading-6 font-medium text-text-primary tabular-nums">{money(i.price * i.qty)}</p>
              </div>
              <p className="font-body text-sm leading-5 text-text-secondary">
                {[i.color, i.material, `Qty ${i.qty}`].filter(Boolean).join(" · ")}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-3 border-t border-[rgb(181_170_159/0.35)] pt-5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between font-body text-base leading-6 text-text-secondary md:text-lg">
            <dt>{k}</dt>
            <dd className={`font-medium text-text-primary tabular-nums ${k === "Promo" ? "text-[#10654d]" : ""}`}>{v}</dd>
          </div>
        ))}
        <div className="mt-2 flex items-center justify-between gap-4 border-t border-[rgb(181_170_159/0.35)] pt-5">
          <dt className="font-body text-lg leading-6 text-text-primary">Total paid</dt>
          <dd className="font-heading text-[28px] leading-9 text-text-primary tabular-nums">{money(order.total)}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl bg-[#e9e3db] px-4 py-3">
        <p className="font-body text-base text-text-secondary">
          Questions? <span className="font-medium text-text-primary">We’re here to help</span>
        </p>
        <div className="flex items-center gap-1.5">
          {[
            ["message-help", "Chat with us", "#"],
            ["phone", "Call us", "tel:+18005550123"],
            ["email-help", "Email us", "mailto:help@oaklen.com"],
          ].map(([icon, label, href]) => (
            <a
              key={icon}
              href={href}
              aria-label={label}
              className="flex size-10 items-center justify-center rounded-full bg-btn-primary btn-liquid transition-transform duration-200 hover:scale-105 focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] focus-visible:outline-none active:scale-95"
            >
              <Icon name={icon} size={20} tint="#fffefc" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// What happens next: three steps so the shopper knows what to expect.
function NextSteps({ when, pickup }: { when: string; pickup: boolean }) {
  const steps = [
    { title: "Order confirmed", text: "Today", done: true },
    { title: pickup ? "Getting it ready" : "Preparing to ship", text: "We’ll email you when it’s on its way" },
    { title: pickup ? "Ready for pickup" : "Delivered", text: pickup ? "Within 24 hours" : when || "In 8 to 9 days" },
  ];
  return (
    <ol aria-label="What happens next" className="grid grid-cols-1 gap-4 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-white p-5 sm:grid-cols-3 sm:gap-2 md:p-6">
      {steps.map((st, i) => (
        <li key={st.title} className="relative flex items-start gap-3 sm:flex-col sm:gap-3">
          <div className="flex items-center gap-2 sm:w-full">
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full font-body text-sm font-semibold ${
                st.done ? "bg-[#1f7a5a] text-white" : "border-[1.5px] border-[rgb(181_170_159/0.7)] bg-white text-text-secondary"
              }`}
            >
              {st.done ? <img src="/icons/conf-check.svg" alt="" width={16} height={16} /> : i + 1}
            </span>
            {i < steps.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-[rgb(181_170_159/0.5)] sm:block" />}
          </div>
          <div className="flex flex-col gap-0.5 sm:pr-4">
            <span className="font-heading text-base leading-6 text-text-primary">
              {st.title}
              {st.done && <span className="sr-only"> (done)</span>}
            </span>
            <span className="font-body text-sm leading-5 text-text-secondary">{st.text}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

// Confirmation page (Figma 1920, 1200 and 390), in the current Oaklen style: a calm success header
// with a copyable order number, what happens next, a details card and the order summary beside it.
export function ConfirmationView({ order }: { order: PlacedOrder }) {
  const { info } = order;
  const a = info.address;
  const pickup = info.shipping === "pickup" || a?.method === "pickup";
  const pay = LOGOS[info.payment?.method ?? "card"];
  const [when, setWhen] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setWhen(windowLabel()), []);
  const copy = () => {
    navigator.clipboard?.writeText(order.number).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      <header className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-5 pt-2 text-center md:gap-6 md:pt-6">
        <span className="relative flex size-14 items-center justify-center">
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[rgb(31_122_90/0.12)] motion-safe:animate-[conf-ring_1.6s_cubic-bezier(0.2,0.8,0.2,1)_1]" />
          <span className="relative flex size-10 items-center justify-center rounded-full bg-[#1f7a5a] motion-safe:animate-[check-pop_520ms_cubic-bezier(0.34,1.56,0.64,1)]">
            <img src="/icons/conf-check.svg" alt="" width={20} height={21} />
          </span>
        </span>
        <div className="flex flex-col items-center gap-3">
          <h1 tabIndex={-1} id="conf-title" className="type-page text-text-primary outline-none">
            Thank you for your purchase
          </h1>
          <p className="font-body text-base leading-6 text-text-secondary md:text-lg md:leading-[27px]">
            A confirmation is on its way to <span className="[overflow-wrap:anywhere] text-text-primary">{info.email || "your email"}</span>
          </p>
        </div>
        <p className="flex items-center gap-2 font-body text-sm leading-5 text-text-secondary">
          Order <span className="font-medium text-text-primary tabular-nums">{order.number}</span>
          <span aria-hidden="true" className="text-[rgb(181_170_159)]">·</span>
          <button
            type="button"
            onClick={copy}
            className="rounded-sm text-text-primary underline decoration-[rgb(181_170_159)] underline-offset-4 transition-colors hover:decoration-text-primary focus-visible:shadow-[0_0_0_3px_rgb(237_209_170/0.7)] focus-visible:outline-none"
          >
            {copied ? "Copied" : "Copy"}
            <span className="sr-only"> order number</span>
          </button>
        </p>
        <span role="status" className="sr-only">
          {copied ? "Order number copied" : ""}
        </span>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 desk:grid-cols-[minmax(0,1fr)_520px] desk:gap-14">
        <section aria-labelledby="conf-details" className="flex flex-col gap-6">
          <NextSteps when={when} pickup={pickup} />

          <div className="flex flex-col gap-5 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-white p-6 md:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 id="conf-details" className="font-heading text-2xl leading-8 text-text-primary">
                Details
              </h2>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center gap-2 rounded-pill border border-[rgb(181_170_159/0.55)] bg-white px-4 font-heading text-sm text-text-primary transition-[border-color,transform] duration-200 hover:border-text-primary active:scale-[0.97]"
              >
                <img src="/icons/conf-download.svg" alt="" width={18} height={18} />
                Download PDF
              </button>
            </div>
            <div className="flex flex-col divide-y divide-[rgb(181_170_159/0.35)]">
              <DetailRow icon="user-20" label="Contact">
                {a && <p>{`${a.first} ${a.last}`.trim()}</p>}
                <p className="break-all text-text-secondary">{info.email}</p>
                {a?.phone && <p className="text-text-secondary">{a.phone}</p>}
              </DetailRow>
              <DetailRow icon="location" label={pickup ? "Pickup from" : "Delivering to"}>
                {pickup ? "Downtown Los Angeles Store, 735 S Figueroa St" : a ? [a.street, a.city && cityLine(a.city), a.country].filter(Boolean).join(", ") : "—"}
              </DetailRow>
              <DetailRow icon="truck" label="Shipping">
                <p>{pickup ? "Pickup" : "Standard delivery"}</p>
                <p className="text-text-secondary">{pickup ? "Free · Ready within 24 hours" : `${money(order.shipping)} · ${when}`}</p>
              </DetailRow>
              <DetailRow
                icon="lock"
                label="Payment"
                action={
                  <a
                    href={`mailto:${info.email}`}
                    aria-label="Email me the receipt"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[rgb(181_170_159/0.45)] transition-colors hover:border-text-primary"
                  >
                    <img src="/icons/conf-email.svg" alt="" width={20} height={20} />
                  </a>
                }
              >
                <span className="flex items-center gap-3">
                  <img src={pay.src} alt={pay.alt} width={Math.round(pay.w)} height={Math.round(pay.h)} style={{ width: pay.w * 0.85, height: pay.h * 0.85 }} />
                  {info.payment?.last4 && <span className="text-text-secondary">ending {info.payment.last4}</span>}
                </span>
              </DetailRow>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/account/tracking" className={primaryBtn}>
              Track your order
              <Icon name="arrow-inverse" size={22} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="/shop" className={outlineBtn}>
              Continue shopping
            </Link>
          </div>
        </section>

        <div className="self-start lg:sticky lg:top-8">
          <Summary order={order} />
        </div>
      </div>
    </div>
  );
}
