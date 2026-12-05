"use client";

import { Flag } from "@/components/ui/Flag";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { Checkbox } from "@/components/shop/FilterControls";
import { Dialog, ghostBtn, primaryBtn, pagePad, useToast } from "./accountKit";
import { CardNote, Chip, DashCard, DataGrid, DataPair, Row, Rows, smallBtn as cardBtn, smallDarkBtn } from "./cardKit";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_Payment Methods" (desktop 1920, tablet 1200, mobile 390): saved cards with
// quick actions, billing address, and a spending summary.

type Brand = "visa" | "mastercard" | "card";
type Card = { id: number; brand: Brand; last4: string; name: string; exp: string };

const startCards: Card[] = [
  { id: 1, brand: "visa", last4: "4821", name: "Jerome Jones", exp: "09/27" },
  { id: 2, brand: "mastercard", last4: "3304", name: "Jerome Jones", exp: "02/27" },
  { id: 3, brand: "visa", last4: "5641", name: "Jerome Jones", exp: "06/26" },
];

const brandName: Record<Brand, string> = { visa: "Visa", mastercard: "Mastercard", card: "Card" };
const detect = (n: string): Brand => (/^4/.test(n) ? "visa" : /^(5[1-5]|2[2-7])/.test(n) ? "mastercard" : "card");

// Today is 18 Nov 2026 in the prototype: a card is "expiring" in its last 3 months, "expired" after.
const NOW = { y: 26, m: 11 };
function expiry(exp: string) {
  const [m, y] = exp.split("/").map(Number);
  const months = (y - NOW.y) * 12 + (m - NOW.m);
  return months < 0 ? "expired" : months < 3 ? "soon" : "ok";
}

const luhn = (n: string) => {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return n.length >= 13 && sum % 10 === 0;
};


function BrandMark({ brand }: { brand: Brand }) {
  return (
    <span className="relative flex h-10 w-16 shrink-0 items-center justify-center rounded-lg border border-[rgb(181_170_159/0.65)] bg-white">
      {brand === "visa" && <Icon name="pm-visa" size={54} className="h-[15.64px]" alt="Visa" />}
      {brand === "mastercard" && <Icon name="pm-mastercard" size={50} className="h-[27.6px]" alt="Mastercard" />}
      {brand === "card" && <span className="font-heading text-sm tracking-[0.6px] text-text-secondary">CARD</span>}
    </span>
  );
}

export function PaymentView() {
  const [cards, setCards] = useState(startCards);
  const [def, setDef] = useState(1);
  const [editing, setEditing] = useState<Card | "new" | null>(null);
  const [removing, setRemoving] = useState<Card | null>(null);
  const [billing, setBilling] = useState({ same: true, street: "742 Evergreen Terrace", city: "Los Angeles", state: "CA", zip: "90001" });
  const [editBilling, setEditBilling] = useState(false);
  const { say, toast } = useToast();

  const sorted = [...cards].sort((a, b) => (a.id === def ? -1 : b.id === def ? 1 : 0));
  const label = (c: Card) => `${brandName[c.brand]} •••• ${c.last4}`;

  const setDefault = (c: Card) => {
    setDef(c.id);
    say(`${label(c)} is now your default card`);
  };

  return (
    <div className={pagePad}>
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {["Orders", "Shopping & History"].map((l) => (
            <li key={l} className="flex items-center">
              <Link href="/account/orders" className="text-border-input hover:text-text-primary hover:underline">
                {l}
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            Payment methods
          </li>
        </ol>
      </nav>
      <header className="md:mt-10">
        <h1 className="type-page text-text-primary">
          <span className="md:hidden">Payment methods</span>
          <span className="hidden md:inline">Payment Methods</span>
        </h1>
        <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">Manage your saved cards and billing information.</p>
      </header>

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Saved cards */}
        <DashCard
          id="pm-cards"
          icon="dash-sm-card"
          title="Saved cards"
          sub={`${cards.length} ${cards.length === 1 ? "card" : "cards"} on file. Your default card is used first at checkout.`}
          action={
            <button type="button" onClick={() => setEditing("new")} className={`${cardBtn} group`}>
              <Icon name="pm-plus" size={18} tint="currentColor" className="transition-transform duration-300 group-hover:rotate-90" />
              Add card
            </button>
          }
        >
          <Rows>
            {sorted.map((c) => {
              const isDef = c.id === def;
              const state = expiry(c.exp);
              return (
                <Row
                  key={c.id}
                  stack
                  className="animate-[fade-in_300ms_ease-out]"
                  lead={<BrandMark brand={c.brand} />}
                  title={label(c)}
                  chip={
                    <>
                      {isDef && <Chip tone="ok">Default</Chip>}
                      {state === "expired" && <Chip tone="bad">Expired</Chip>}
                      {state === "soon" && <Chip tone="warn">Expires soon</Chip>}
                    </>
                  }
                  desc={
                    <>
                      {c.name} · {state === "expired" ? "Expired" : "Expires"} {c.exp}
                      {state === "expired" && <span className="text-[#b42828]"> · Update it to keep using this card</span>}
                    </>
                  }
                  right={
                    <>
                      {state !== "ok" ? (
                        <button type="button" onClick={() => setEditing(c)} className={smallDarkBtn}>
                          Update card
                        </button>
                      ) : (
                        !isDef && (
                          <button type="button" onClick={() => setDefault(c)} className={cardBtn}>
                            Make default
                          </button>
                        )
                      )}
                      {state === "ok" && (
                        <button type="button" onClick={() => setEditing(c)} className={cardBtn} aria-label={`Edit ${label(c)}`}>
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setRemoving(c)}
                        aria-label={`Remove ${label(c)}`}
                        className="inline-flex h-10 items-center justify-center rounded-full px-4 font-heading text-sm text-[#b42828] transition-colors hover:bg-[rgb(255_234_234/0.7)]"
                      >
                        Remove
                      </button>
                    </>
                  }
                />
              );
            })}
          </Rows>
          <div className="mt-6">
            <CardNote icon="pw-lock">Cards are encrypted and stored securely. We never keep your security code.</CardNote>
          </div>
        </DashCard>

        {/* Billing address */}
        <DashCard
          id="pm-billing"
          icon="pm-location"
          title="Billing address"
          sub="Shown on invoices and used to verify your cards."
          action={
            <button type="button" onClick={() => setEditBilling(true)} className={cardBtn}>
              Edit address
            </button>
          }
        >
          <DataGrid>
            <DataPair label="Address" chip={billing.same ? <Chip tone="ok">Same as delivery</Chip> : undefined}>
              {billing.street}
              <br />
              {billing.city}, {billing.state} {billing.zip}
            </DataPair>
            <DataPair label="Country">
              <span className="inline-flex items-center gap-2">
                <Flag country="United States" />
                United States
              </span>
            </DataPair>
          </DataGrid>
        </DashCard>

        <Spending />
      </div>

      {editing && (
        <CardDialog
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(c, makeDefault) => {
            if (editing === "new") {
              const id = Date.now();
              setCards((l) => [...l, { ...c, id }]);
              if (makeDefault) setDef(id);
              say(`${brandName[c.brand]} •••• ${c.last4} added`);
            } else {
              setCards((l) => l.map((x) => (x.id === editing.id ? { ...x, name: c.name, exp: c.exp } : x)));
              say("Card updated");
            }
            setEditing(null);
          }}
        />
      )}

      {removing && (
        <Dialog
          title="Remove this card?"
          onClose={() => setRemoving(null)}
          icon={<BrandMark brand={removing.brand} />}
        >
          <p className="mt-2 font-body text-base text-text-secondary">
            <strong className="font-medium text-text-primary">{label(removing)}</strong> will be removed from your account. Orders already placed with it aren&rsquo;t affected.
            {removing.id === def && cards.length > 1 ? " Your next card will become the default." : ""}
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setRemoving(null)} className={`${ghostBtn} h-12`}>
              Keep card
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                const id = removing.id;
                const rest = cards.filter((x) => x.id !== id);
                setCards(rest);
                if (id === def && rest[0]) setDef(rest[0].id);
                say("Card removed");
                setRemoving(null);
              }}
              className={btn("destructive", "md")}
            >
              Remove card
            </button>
          </div>
        </Dialog>
      )}

      {editBilling && (
        <BillingDialog
          initial={billing}
          onClose={() => setEditBilling(false)}
          onSave={(b) => {
            setBilling(b);
            setEditBilling(false);
            say("Billing address saved");
          }}
        />
      )}

      {toast}
    </div>
  );
}

const fmtNumber = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
const fmtExp = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function CardDialog({ initial, onClose, onSave }: { initial: Card | null; onClose: () => void; onSave: (c: Omit<Card, "id">, makeDefault: boolean) => void }) {
  const [num, setNum] = useState("");
  const [name, setName] = useState(initial?.name ?? "");
  const [exp, setExp] = useState(initial ? "" : "");
  const [cvc, setCvc] = useState("");
  const [makeDefault, setMakeDefault] = useState(false);
  const [tried, setTried] = useState(false);
  const digits = num.replace(/\D/g, "");
  const brand = initial?.brand ?? detect(digits);

  const [mm, yy] = exp.split("/").map(Number);
  const expOk = /^\d{2}\/\d{2}$/.test(exp) && mm >= 1 && mm <= 12 && expiry(exp) !== "expired";
  const errors = {
    num: initial ? undefined : !luhn(digits) ? "Check the card number" : undefined,
    name: !name.trim() ? "Enter the name on the card" : undefined,
    exp: !expOk ? (yy && mm ? "This date is in the past" : "Use MM/YY, like 08/29") : undefined,
    cvc: !/^\d{3,4}$/.test(cvc) ? "3 or 4 digits on the back" : undefined,
  };
  const valid = Object.values(errors).every((e) => !e);

  return (
    <Dialog title={initial ? `Update ${brandName[initial.brand]} •••• ${initial.last4}` : "Add a card"} onClose={onClose}>
      <form
        noValidate
        className="mt-5 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (!valid) return;
          onSave({ brand, last4: initial?.last4 ?? digits.slice(-4), name: name.trim(), exp }, makeDefault);
        }}
      >
        {!initial && (
          <TextField
            label="Card number"
            required
            value={num}
            onChange={(v) => setNum(fmtNumber(v))}
            inputMode="numeric"
            autoComplete="cc-number"
            autoFocus
            placeholder="1234 5678 9012 3456"
            rightSlot={digits.length > 0 ? <span className="origin-right scale-[0.6]"><BrandMark brand={brand} /></span> : undefined}
            error={tried ? errors.num : undefined}
            hint="Try 4242 4242 4242 4242"
          />
        )}
        <TextField label="Name on card" required value={name} onChange={setName} autoComplete="cc-name" autoFocus={!!initial} error={tried ? errors.name : undefined} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Expiry" required value={exp} onChange={(v) => setExp(fmtExp(v))} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" error={tried ? errors.exp : undefined} />
          <TextField label="CVC" required type="password" value={cvc} onChange={(v) => setCvc(v.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" autoComplete="cc-csc" placeholder="123" error={tried ? errors.cvc : undefined} />
        </div>
        {!initial && (
          <label className="group/row flex cursor-pointer items-center gap-3 font-body text-base text-text-primary">
            <input type="checkbox" className="sr-only" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} />
            <Checkbox checked={makeDefault} />
            Make this my default card
          </label>
        )}
        <p className="flex items-center gap-2 font-body text-sm text-text-secondary">
          <Icon name="ac-info" size={18} /> We never store your CVC.
        </p>
        <div className="dlg-actions flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            {initial ? "Save card" : "Add card"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

type Billing = { same: boolean; street: string; city: string; state: string; zip: string };
const delivery = { street: "742 Evergreen Terrace", city: "Los Angeles", state: "CA", zip: "90001" };

function BillingDialog({ initial, onClose, onSave }: { initial: Billing; onClose: () => void; onSave: (b: Billing) => void }) {
  const [b, setB] = useState(initial);
  const [tried, setTried] = useState(false);
  const set = (k: "street" | "city" | "state" | "zip") => (v: string) => setB((o) => ({ ...o, [k]: v }));
  const errors = b.same
    ? {}
    : {
        street: !b.street.trim() ? "Enter a street address" : undefined,
        city: !b.city.trim() ? "Enter a city" : undefined,
        state: !/^[A-Za-z]{2}$/.test(b.state.trim()) ? "Use 2 letters" : undefined,
        zip: !/^\d{5}$/.test(b.zip.trim()) ? "5 digits" : undefined,
      };
  const valid = Object.values(errors).every((e) => !e);
  return (
    <Dialog title="Billing address" onClose={onClose}>
      <form
        noValidate
        className="mt-5 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (valid) onSave(b.same ? { same: true, ...delivery } : { ...b, state: b.state.toUpperCase() });
        }}
      >
        <label className="group/row flex cursor-pointer items-center gap-3 font-body text-base text-text-primary">
          <input
            type="checkbox"
            className="sr-only"
            checked={b.same}
            onChange={(e) => setB((o) => (e.target.checked ? { same: true, ...delivery } : { ...o, same: false }))}
          />
          <Checkbox checked={b.same} />
          Same as my default delivery address
        </label>
        {!b.same && (
          <div className="flex animate-[fade-in_250ms_ease-out] flex-col gap-4">
            <TextField label="Street address" required value={b.street} onChange={set("street")} autoComplete="billing address-line1" error={tried ? errors.street : undefined} />
            <TextField label="City" required value={b.city} onChange={set("city")} autoComplete="billing address-level2" error={tried ? errors.city : undefined} />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="State" required value={b.state} onChange={set("state")} autoComplete="billing address-level1" error={tried ? errors.state : undefined} />
              <TextField label="ZIP code" required value={b.zip} onChange={set("zip")} inputMode="numeric" autoComplete="billing postal-code" error={tried ? errors.zip : undefined} />
            </div>
          </div>
        )}
        <div className="dlg-actions flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            Save address
          </button>
        </div>
      </form>
    </Dialog>
  );
}

const spend = [
  { label: "This month", sub: "November 2026", value: 790, max: 1460, maxLabel: "Monthly avg $1,460", delta: "−46% from Oct", up: false },
  { label: "This year", sub: "2026", value: 2840, max: 7200, maxLabel: "Yearly budget $7,200", delta: "+12% from 2025", up: true },
  { label: "All time", sub: "Since 2022", value: 7224, max: 10000, maxLabel: "Gold tier at $10,000", delta: "4 years of orders", up: true },
];

function Spending() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setShown(true), 150);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <DashCard id="pm-spend" icon="dash-sm-card" title="Spending summary" sub="What you’ve spent with Oaklen, across all cards.">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
        {spend.map((s) => {
          const pct = Math.min(100, Math.round((s.value / s.max) * 100));
          return (
            <li key={s.label} className="flex flex-col rounded-xl bg-[rgb(121_114_103/0.06)] p-4 md:p-5">
              <p className="font-body text-sm leading-5 text-text-secondary">
                {s.label} · {s.sub}
              </p>
              <p className="mt-1 font-heading text-2xl leading-8 text-text-primary tabular-nums">${s.value.toLocaleString("en-US")}</p>
              <p className={`mt-1 inline-flex items-center gap-0.5 font-body text-xs leading-4 ${s.up ? "text-[#10654d]" : "text-[#b42828]"}`}>
                <Icon name={s.up ? "pm-arrow-up" : "pm-arrow-down"} size={14} />
                {s.delta}
              </p>
              <div
                role="progressbar"
                aria-label={`${s.label}: $${s.value} of ${s.maxLabel}`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[rgb(229_224_213/0.9)]"
              >
                <span
                  className="absolute inset-y-0 left-0 rounded-full bg-[#d29d47] transition-[width] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ width: shown ? `${pct}%` : 0 }}
                />
              </div>
              <p className="mt-2 font-body text-xs leading-4 text-text-secondary">{s.maxLabel}</p>
            </li>
          );
        })}
      </ul>
    </DashCard>
  );
}
