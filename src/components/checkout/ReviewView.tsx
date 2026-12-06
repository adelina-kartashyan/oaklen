"use client";
/* eslint-disable @next/next/no-img-element */

import { checkout } from "@/lib/store";
import { cityLine } from "./AddressStep";
import { ShippingSummary } from "./ShippingStep";
import { InlineMessage, StepLink } from "./StepParts";

export const LOGOS: Record<string, { src: string; alt: string; w: number; h: number }> = {
  card: { src: "/icons/visa.svg", alt: "Visa", w: 60, h: 18.28 },
  paypal: { src: "/icons/paypal.svg", alt: "PayPal", w: 90, h: 21.31 },
  klarna: { src: "/icons/klarna.svg", alt: "Klarna", w: 57.23, h: 32 },
  googlepay: { src: "/icons/googlepay.svg", alt: "Google Pay", w: 58.79, h: 28 },
};

// Figma "Review your order" section: 20px title with a "Change" link, content below, bottom rule.
function Section({ title, onChange, children, last }: { title: string; onChange: () => void; children: React.ReactNode; last?: boolean }) {
  return (
    <section aria-label={title} className={`flex flex-col gap-4 ${last ? "" : "border-b-[0.7px] border-border-mild pb-8"}`}>
      <div className="flex items-center gap-6">
        <h2 className="min-w-0 flex-1 font-body text-xl leading-[27px] text-text-primary">{title}</h2>
        <StepLink onClick={onChange}>Change</StepLink>
      </div>
      {children}
    </section>
  );
}

// Figma "Review your order_1920 / _1200 / _390": contact, address, shipping and payment, each with
// "Change" back to its step, then "Confirm & Pay".
export function ReviewSections({ setStep, onConfirm, total }: { setStep: (n: number) => void; onConfirm: () => void; total: string }) {
  const info = checkout.use();
  const a = info.address;
  const pickup = a?.method === "pickup";
  const pay = LOGOS[info.payment?.method ?? "card"];
  return (
    <div className="flex flex-col gap-7">
      <Section title="Contact" onChange={() => setStep(0)}>
        <p className="flex flex-wrap items-baseline gap-2 font-body text-base leading-6 text-text-primary">
          Email: <span className="text-lg break-all">{info.email}</span>
        </p>
      </Section>

      {a && (
        <Section title="Address" onChange={() => setStep(1)}>
          <div className="flex flex-col gap-8 pt-2">
            <address className="flex flex-col gap-2 font-body text-base leading-6 text-text-primary not-italic">
              <span>
                {a.first} {a.last}
              </span>
              {pickup ? (
                <span>Pickup at Downtown Los Angeles Store</span>
              ) : (
                <>
                  <span>{a.street}</span>
                  <span>{[a.city && cityLine(a.city), a.country].filter(Boolean).join(", ")}</span>
                </>
              )}
              <span>
                <b className="font-semibold">Phone:</b> {a.phone}
              </span>
            </address>
            {!pickup && a.billingSame && <InlineMessage>Billing &amp; delivery address are the same</InlineMessage>}
          </div>
        </Section>
      )}

      <Section title="Shipping method" onChange={() => setStep(2)}>
        <ShippingSummary />
      </Section>

      <Section title="Payment" onChange={() => setStep(3)} last>
        <div className="flex items-center justify-between gap-4 rounded-2xl border-[1.5px] border-[rgb(181_170_159/0.45)] p-6">
          <span className="font-body text-base leading-6 text-text-primary">
            {total}
            {info.payment?.last4 && <span className="text-text-secondary"> · card ending {info.payment.last4}</span>}
          </span>
          <img src={pay.src} alt={pay.alt} width={Math.round(pay.w)} height={Math.round(pay.h)} style={{ width: pay.w, height: pay.h }} />
        </div>
      </Section>

      <button
        type="button"
        data-step-cta
        onClick={onConfirm}
        className="flex min-h-14 w-full items-center justify-center rounded-btn bg-btn-primary px-7 py-3 font-heading text-lg text-text-inverse btn-liquid"
      >
        Confirm &amp; Pay
      </button>
    </div>
  );
}
