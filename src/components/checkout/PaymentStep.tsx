"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { Collapse } from "@/components/ui/Collapse";
import { checkout } from "@/lib/store";
import { HelpTip, InlineMessage, StepButton, StepIndicator, StepTitle } from "./StepParts";

type Method = "card" | "paypal" | "klarna" | "googlepay";

const digits = (v: string) => v.replace(/\D/g, "");
const formatCard = (v: string) => digits(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
const formatExpiry = (v: string) => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
function expiryError(v: string) {
  const d = digits(v);
  if (d.length < 4) return "Enter the date as MM/YY";
  const m = +d.slice(0, 2);
  const y = 2000 + +d.slice(2);
  if (m < 1 || m > 12) return "Enter a month from 01 to 12";
  const now = new Date();
  if (y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth() + 1)) return "This card has expired";
  return undefined;
}

// Figma "Payment options": 1px mild border, 8px radius, 24px padding, 16px label with logos on the right.
function OptionShell({
  selected,
  expanded,
  onSelect,
  label,
  right,
  children,
}: {
  selected: boolean;
  expanded?: boolean;
  onSelect: () => void;
  label: string;
  right: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border-[1.5px] bg-white transition-[border-color,box-shadow] duration-300 ease-out ${
        selected ? "border-text-primary" : "border-[rgb(181_170_159/0.6)] hover:border-text-secondary"
      } ${expanded ? "shadow-[0_8px_24px_rgb(47_39_34/0.08)]" : ""}`}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="flex w-full items-center justify-between gap-4 rounded-2xl p-4 text-left transition-colors duration-150 outline-none focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] active:bg-[rgb(121_114_103/0.05)] md:p-6"
      >
        <span className="font-body text-base leading-6 text-text-primary">{label}</span>
        {right}
      </button>
      {children}
    </div>
  );
}

// Figma "Checkout_04": step 4 with the card form open, PayPal, and "Other ways to pay" (Klarna, Google Pay).
export function PaymentStep({ step, setStep, total }: { step: number; setStep: (n: number) => void; total: string }) {
  const info = checkout.use();
  const a = info.address;
  const [method, setMethod] = useState<Method>("card");
  const [moreOpen, setMoreOpen] = useState(false);
  const [cardOpen, setCardOpen] = useState(true);
  const [holder, setHolder] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const active = step === 3;
  const done = step > 3;
  const name = holder || (a ? `${a.first} ${a.last}`.trim() : "");

  const errors: Record<string, string | undefined> =
    method === "card"
      ? {
          holder: name.trim().length > 1 ? undefined : "Enter the name on the card",
          number: digits(number).length === 16 ? undefined : "Enter the 16-digit card number",
          expiry: expiryError(expiry),
          cvc: digits(cvc).length >= 3 ? undefined : "Enter the 3 or 4 digits on the back",
        }
      : {};
  const err = (k: string) => (touched[k] ? errors[k] : undefined);
  const ok = (k: string) => touched[k] && !errors[k];
  const touch = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));
  const next = (id: string, done: string) => {
    setTouched((t) => ({ ...t, [done]: true }));
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  };

  const pay =
    method === "paypal" ? "Continue with PayPal" : method === "klarna" ? "Pay with Klarna" : method === "googlepay" ? "Pay with Google Pay" : `Pay ${total} securely`;

  const visa = digits(number).startsWith("4");

  return (
    <section
      aria-labelledby="step-payment"
      className={`flex flex-col gap-6 ${active ? "pb-8" : done ? "border-b-[0.7px] border-border-mild pb-8" : "border-b-[0.7px] border-border-mild py-12 md:py-[100px]"}`}
    >
      <div className="flex items-center gap-4 md:gap-6">
        <StepIndicator n={4} state={active ? "active" : done ? "done" : "todo"} />
        <StepTitle muted={!active && !done}>
          <span id="step-payment">Payment</span>
        </StepTitle>
      </div>

      {done && (
        <p role="status" className="rounded-xl bg-[rgb(185_228_198/0.28)] px-[30px] py-[18px] font-body text-base leading-6 text-[#10654d]">
          Thank you{a?.first ? `, ${a.first}` : ""}! Your order is placed. We sent the confirmation to {info.email || "your email"}.
        </p>
      )}

      {active && (
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (method === "card") {
              setTouched({ holder: true, number: true, expiry: true, cvc: true });
              if (Object.values(errors).some(Boolean)) {
                setCardOpen(true);
                requestAnimationFrame(() => (document.querySelector("#step-payment-form [aria-invalid=true]") as HTMLElement | null)?.focus());
                return;
              }
            }
            checkout.set((s) => ({ ...s, payment: { method, last4: method === "card" ? digits(number).slice(-4) : undefined } }));
            setStep(4);
          }}
          id="step-payment-form"
        >
          {a?.billingSame !== false && <InlineMessage>Billing &amp; delivery address are the same</InlineMessage>}

          <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2">
            <OptionShell
              selected={method === "card"}
              expanded={method === "card" && cardOpen}
              onSelect={() => {
                // A second click on the open card form folds it away; clicking it again reopens it.
                if (method === "card") setCardOpen((o) => !o);
                else {
                  setMethod("card");
                  setCardOpen(true);
                }
              }}
              label="Credit/Debit Card"
              right={<img src="/icons/visa.svg" alt="Visa" width={60} height={18} className="h-[18.28px] w-[60px]" />}
            >
              <Collapse open={method === "card" && cardOpen} className="flex flex-col gap-[18px] px-4 pb-4 md:px-6 md:pb-6">
                  <TextField size="lg"
                    label="Card Holder Name"
                    value={name}
                    onChange={setHolder}
                    onBlur={touch("holder")}
                    autoComplete="cc-name"
                    placeholder="Name on card"
                    error={err("holder")}
                    status={ok("holder") ? { tone: "success" } : null}
                  />
                  <TextField size="lg"
                    label="Card Number"
                    value={number}
                    id="card-number"
                    onChange={(v) => {
                      const f = formatCard(v);
                      setNumber(f);
                      // A full 16-digit number moves straight on to the expiry date.
                      if (digits(f).length === 16 && digits(number).length < 16) next("card-expiry", "number");
                    }}
                    onBlur={touch("number")}
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    error={err("number")}
                    rightSlot={visa ? <img src="/icons/visa-sm.svg" alt="Visa" width={30} height={9} className="h-[9.14px] w-[30px]" /> : undefined}
                  />
                  <div className="flex flex-col gap-[18px] md:flex-row">
                    <div className="min-w-0 flex-1">
                      <TextField size="lg"
                        label="Expiration date"
                        value={expiry}
                        id="card-expiry"
                        onChange={(v) => {
                          const f = formatExpiry(v);
                          setExpiry(f);
                          // A complete, valid date moves on to the CVC.
                          if (digits(f).length === 4 && digits(expiry).length < 4 && !expiryError(f)) next("card-cvc", "expiry");
                        }}
                        onBlur={touch("expiry")}
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        error={err("expiry")}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 items-start gap-[18px]">
                      <div className="min-w-0 flex-1">
                        <TextField size="lg"
                          label="CVC"
                          inputClassName="[-webkit-text-security:disc]"
                          value={cvc}
                          id="card-cvc"
                          onChange={(v) => setCvc(digits(v).slice(0, 4))}
                          onBlur={touch("cvc")}
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder="•••"
                          error={err("cvc")}
                        />
                      </div>
                      <span className="mt-[26px] flex h-14 items-center">
                        <HelpTip label="What is the CVC?" text="The 3 digits on the back of your card." icon="question-24" size={24} align="right" />
                      </span>
                    </div>
                  </div>
              </Collapse>
            </OptionShell>

            <OptionShell
              selected={method === "paypal"}
              onSelect={() => setMethod("paypal")}
              label="PayPal"
              right={<img src="/icons/paypal.svg" alt="PayPal" width={90} height={21} className="h-[21.31px] w-[90px]" />}
            />

            <div className={`rounded-2xl border-[1.5px] bg-white transition-[border-color,box-shadow] duration-300 ease-out ${moreOpen ? "shadow-[0_8px_24px_rgb(47_39_34/0.08)]" : ""} ${method === "klarna" || method === "googlepay" ? "border-text-primary" : "border-[rgb(181_170_159/0.6)] hover:border-text-secondary"}`}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-controls="more-pay"
                onClick={() => setMoreOpen((o) => !o)}
                className="flex w-full items-center gap-3 rounded-2xl p-4 text-left transition-colors duration-150 active:bg-[rgb(121_114_103/0.05)] md:gap-4 md:p-6 outline-none focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)]"
              >
                <span className="min-w-0 font-body text-base leading-6 whitespace-nowrap text-text-primary md:shrink-0">Other ways to pay</span>
                <span className="flex shrink-0 items-center gap-3 md:flex-1 md:gap-4">
                  <img src="/icons/klarna.svg" alt="Klarna" width={57} height={32} className="h-8 w-auto max-w-none shrink-0 object-contain" />
                  <img src="/icons/googlepay.svg" alt="Google Pay" width={59} height={28} className="h-7 w-auto max-w-none shrink-0 object-contain" />
                </span>
                <Icon name="chevron-pay" size={24} className={`ml-auto transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${moreOpen ? "rotate-180" : ""}`} />
              </button>
              <Collapse open={moreOpen} id="more-pay" className="flex flex-col gap-2 px-4 pb-4 md:px-6 md:pb-6">
                  {(
                    [
                      ["klarna", "Pay in 4 interest-free installments", <img key="k" src="/icons/klarna.svg" alt="Klarna" width={57} height={32} className="h-8 w-auto max-w-none shrink-0 object-contain" />],
                      ["googlepay", "Pay with your Google account", <img key="g" src="/icons/googlepay.svg" alt="Google Pay" width={59} height={28} className="h-7 w-auto max-w-none shrink-0 object-contain" />],
                    ] as [Method, string, React.ReactNode][]
                  ).map(([id, label, logo]) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={method === id}
                      onClick={() => setMethod(id)}
                      className={`flex min-h-16 items-center gap-4 rounded-xl border px-4 py-3 text-left font-body text-sm leading-5 text-text-primary transition-colors md:text-base md:leading-6 ${
                        method === id ? "border-text-primary bg-[rgb(216_212_203/0.25)]" : "border-[rgb(181_170_159/0.45)] hover:bg-[rgb(121_114_103/0.06)]"
                      }`}
                    >
                      <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${method === id ? "border-text-primary" : "border-[#6d6561]"}`}>
                        <span className={`size-2.5 rounded-full bg-text-primary transition-transform duration-200 ${method === id ? "scale-100" : "scale-0"}`} />
                      </span>
                      <span className="flex w-16 shrink-0 justify-center">{logo}</span>
                      <span className="min-w-0 flex-1">{label}</span>
                    </button>
                  ))}
              </Collapse>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-6">
            <StepButton>{pay}</StepButton>
            <p className="text-center font-body text-[10px] leading-[18px] text-text-primary">
              Review your items and delivery — you can edit anything before paying.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
