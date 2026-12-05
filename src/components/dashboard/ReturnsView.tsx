"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextArea } from "@/components/ui/TextField";
import { Dialog, ghostBtn, primaryBtn, pagePad, useToast } from "./accountKit";
import { CardNote, Chip, DashCard, Row, Rows, smallBtn, smallDarkBtn } from "./cardKit";
import { Menu } from "./parts";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_Return & claims" (desktop 1920, tablet 1200, mobile 390): active returns
// with a 4-step progress tracker, past returns, and "Open a claim".

type Stage = 0 | 1 | 2 | 3; // requested, label issued, in transit, refunded
type Ret = {
  id: string;
  item: string;
  order: string;
  requested: string;
  price: string;
  img: string;
  stage: Stage;
  review?: boolean; // waiting on label approval
};

const startReturns: Ret[] = [
  { id: "234563", item: "Rattan lounge chair", order: "18340", requested: "Jan 20, 2026", price: "$839", img: "rc-chair-rattan", stage: 2 },
  { id: "234571", item: "Upholstered armchair", order: "15220", requested: "Feb 3, 2026", price: "$310", img: "rc-chair-armchair", stage: 1, review: true },
];

const orders = [
  { order: "18402", item: "Walnut dining table", price: "$1,480", img: "rc-sideboard" },
  { order: "18366", item: "Linen floor cushion", price: "$129", img: "rc-chair-armchair" },
  { order: "18340", item: "Rattan lounge chair", price: "$839", img: "rc-chair-rattan" },
  { order: "15220", item: "Upholstered armchair", price: "$310", img: "rc-chair-armchair" },
];

const steps = ["Return requested", "Label issued", "In transit", "Refund processed"];

const card = "overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.5)] bg-nav";
const title = "font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-7";
const label = "font-heading text-sm leading-5 tracking-[0.4px] text-[#827367]";
const fieldBox =
  "flex h-12 w-full items-center gap-2 rounded-xl border-[0.8px] border-[#827367] bg-white px-4 text-left transition-[border-color,box-shadow] duration-200 hover:border-text-secondary aria-expanded:border-text-primary aria-expanded:shadow-[0_0_0_3px_rgb(181_170_159/0.3)]";
const outline = `${btn("secondary", "md")} max-md:w-full`;
const dark = `${btn("primary", "md")} max-md:w-full`;

const today = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function ReturnsView() {
  const [returns, setReturns] = useState(startReturns);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Ret | null>(null);
  const [labelFor, setLabelFor] = useState<Ret | null>(null);
  const [creating, setCreating] = useState(false);
  // "Start return" elsewhere links here with ?start=1 to open the form straight away.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("start")) setCreating(true);
  }, []);
  const { say, toast } = useToast();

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
            Returns &amp; claims
          </li>
        </ol>
      </nav>
      <header className="md:mt-10">
        <h1 className="type-page text-text-primary">
          <span className="md:hidden">Returns &amp; claims</span>
          <span className="hidden md:inline">Returns &amp; Claims</span>
        </h1>
        <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">Track return requests, download labels, and open claims.</p>
      </header>

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Active returns */}
        <DashCard
          id="rc-active"
          icon="rc-shield"
          title={
            <span className="inline-flex items-center gap-2">
              Active returns <Chip>{String(returns.length)}</Chip>
            </span>
          }
          sub="Free returns within 30 days of delivery. We collect large items from your door."
          action={
            <button type="button" onClick={() => setCreating(true)} className={`${smallBtn} group`}>
              <Icon name="rc-plus" size={18} tint="currentColor" className="transition-transform duration-300 group-hover:rotate-90" />
              New return
            </button>
          }
        >
          {returns.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[rgb(166_162_158/0.7)] px-6 py-10 text-center">
              <p className="font-heading text-lg text-text-primary">No active returns</p>
              <p className="font-body text-sm text-text-secondary">When you start a return, you can follow it here step by step.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[rgb(181_170_159/0.35)] [&>li:first-child>div>div]:pt-2 [&>li:last-child>div>div]:pb-0">
              {returns.map((r) => (
                <li
                  key={r.id}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ${leaving === r.id ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"}`}
                >
                  <div className="overflow-hidden">
                    <ReturnCard
                      r={r}
                      onLabel={() => setLabelFor(r)}
                      onReport={() => {
                        download(
                          `oaklen-return-${r.id}.txt`,
                          `Oaklen return report\n\nReturn #${r.id}\nItem: ${r.item}\nOrder #${r.order}\nRequested: ${r.requested}\nAmount: ${r.price}\nStatus: ${r.review ? "In review" : steps[r.stage]}\n`,
                        );
                        say("Report downloaded");
                      }}
                      onCancel={() => setCancelling(r)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DashCard>

        {/* Past returns */}
        <DashCard id="rc-past" icon="rc-history" title="Past returns" sub="Finished returns and refunds from the last 12 months.">
          <Rows>
            <Row
              lead={
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[rgb(121_114_103/0.07)]">
                  <Image src="/images/rc-sideboard.webp" alt="" fill sizes="56px" className="object-contain p-[6%]" />
                </span>
              }
              title="Mid-century sideboard"
              chip={<Chip tone="ok">Refunded</Chip>}
              desc="Order #12011 · $1,240 to Visa •••• 4242 on Dec 12, 2025"
            />
          </Rows>
        </DashCard>

        <OpenClaim say={say} />
      </div>

      {creating && (
        <NewReturnDialog
          taken={returns.map((r) => r.order)}
          onClose={() => setCreating(false)}
          onCreate={(o) => {
            setReturns((l) => [
              ...l,
              { id: String(234580 + l.length), item: o.item, order: o.order, requested: today(), price: o.price, img: o.img, stage: 0, review: true },
            ]);
            setCreating(false);
            say("Return requested. We'll email your label soon");
          }}
        />
      )}

      {cancelling && (
        <Dialog title="Cancel this return?" onClose={() => setCancelling(null)}>
          <p className="mt-2 font-body text-base text-text-secondary">
            Your request for the <strong className="font-medium text-text-primary">{cancelling.item.toLowerCase()}</strong> will be withdrawn and the item stays
            yours. You can start a new return within 30 days of delivery.
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setCancelling(null)} className={`${ghostBtn} h-12`}>
              Keep return
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                const id = cancelling.id;
                setCancelling(null);
                setLeaving(id);
                window.setTimeout(() => {
                  setReturns((l) => l.filter((x) => x.id !== id));
                  setLeaving(null);
                }, 300);
                say("Return cancelled");
              }}
              className={btn("destructive", "md")}
            >
              Cancel return
            </button>
          </div>
        </Dialog>
      )}

      {labelFor && (
        <Dialog title="Return label" onClose={() => setLabelFor(null)}>
          <div className="mt-4 rounded-xl border border-dashed border-[#827367] bg-white p-5 font-body text-sm text-text-primary">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.6px] text-text-secondary uppercase">Ship to</p>
                <p className="mt-1 leading-5">
                  Oaklen Returns Center
                  <br />
                  2201 Harbor Way, Dock 4
                  <br />
                  Oakland, CA 94607
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs tracking-[0.6px] text-text-secondary uppercase">Return</p>
                <p className="mt-1 font-heading text-lg">#{labelFor.id}</p>
              </div>
            </div>
            <div aria-hidden="true" className="mt-5 flex h-16 items-stretch gap-[2px]">
              {Array.from({ length: 58 }, (_, i) => (
                <span key={i} className="bg-text-primary" style={{ width: [1, 2, 1, 3, 1, 2][(i * 7 + Number(labelFor.id)) % 6] }} />
              ))}
            </div>
            <p className="mt-2 text-center font-mono text-xs tracking-[0.3em]">1Z 84O {labelFor.id} {labelFor.order}</p>
          </div>
          <p className="mt-3 font-body text-sm text-text-secondary">Print it and tape it to the box, or show the code at any drop-off point.</p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setLabelFor(null)} className={`${ghostBtn} h-12`}>
              Close
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                download(`oaklen-return-label-${labelFor.id}.txt`, `Oaklen return label\n\nReturn #${labelFor.id} · Order #${labelFor.order}\nShip to: Oaklen Returns Center, 2201 Harbor Way, Dock 4, Oakland, CA 94607\n`);
                say("Label downloaded");
              }}
              className="btn-liquid inline-flex h-12 items-center justify-center gap-2 rounded-full bg-btn-primary px-6 font-heading text-base text-text-inverse"
            >
              <Icon name="rc-download" size={20} />
              Download label
            </button>
          </div>
        </Dialog>
      )}

      {toast}
    </div>
  );
}

function ReturnCard({ r, onLabel, onReport, onCancel }: { r: Ret; onLabel: () => void; onReport: () => void; onCancel: () => void }) {
  const badge: { tone: "warn" | "info" | "ok"; text: string } = r.review
    ? { tone: "warn", text: "In review" }
    : r.stage === 2
      ? { tone: "info", text: "In transit" }
      : { tone: "ok", text: steps[r.stage] };
  // r.stage is the step happening now; earlier steps are done.
  const current = r.stage;
  const stepLabel = (i: number) => (r.review && i === current ? (i === 0 ? "Request in review" : "Label approval — In review") : i === 2 && i === current ? "In transit to warehouse" : steps[i]);

  return (
    <div className="flex flex-col gap-6 py-8">
      {/* Item */}
      <div className="flex items-start gap-4">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[rgb(121_114_103/0.07)] md:size-16">
          <Image src={`/images/${r.img}.webp`} alt="" fill sizes="64px" className="object-contain" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-body text-base leading-6 text-text-primary">
            {r.item.charAt(0) + r.item.slice(1).toLowerCase()}
            <Chip tone={badge.tone}>{badge.text}</Chip>
          </p>
          <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">
            Return #{r.id} · Order #{r.order} · Requested {r.requested}
          </p>
        </div>
        <p className="shrink-0 font-heading text-lg leading-6 text-text-primary tabular-nums">{r.price}</p>
      </div>

      {/* Progress: one slim bar split into the four steps, with where it is now and what comes next */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-body text-sm leading-5">
          <p className="text-text-primary">
            <span className="text-text-secondary">Step {current + 1} of {steps.length} · </span>
            {stepLabel(current)}
          </p>
          {current < steps.length - 1 && <p className="text-text-secondary">Next: {steps[current + 1]}</p>}
        </div>
        <ol aria-label="Return progress" className="mt-3 grid grid-cols-4 gap-1.5">
          {steps.map((st, i) => (
            <li key={st} aria-current={i === current ? "step" : undefined} className="flex flex-col gap-2">
              <span
                aria-hidden="true"
                className={`h-1.5 rounded-full ${
                  i < current ? "bg-[#5aa17d]" : i === current ? (r.review ? "bg-[#e0b25b]" : "bg-[#4890d4]") : "bg-[rgb(121_114_103/0.12)]"
                }`}
              />
              <span className={`hidden font-body text-xs leading-4 md:block ${i <= current ? "text-text-primary" : "text-[rgb(121_114_103/0.6)]"}`}>{st}</span>
              <span className="sr-only">{i < current ? "Done" : i === current ? "Current step" : "Not reached yet"}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Note */}
      {r.review ? (
        <CardNote icon="rc-info-warning" tone="warn">
          Waiting on label approval. We&rsquo;re checking your return, which usually takes 1–2 business days. We&rsquo;ll email you when the label is ready.
        </CardNote>
      ) : (
        <CardNote icon="rc-info">Refunds are usually processed within 5–7 business days of reaching our warehouse.</CardNote>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2 max-sm:[&>*]:flex-1">
        {r.review ? (
          <>
            <button type="button" onClick={onReport} className={smallBtn}>
              <Icon name="rc-download" size={18} tint="currentColor" />
              Download report
            </button>
            <button type="button" onClick={onCancel} className="inline-flex h-10 items-center justify-center rounded-full px-4 font-heading text-sm text-[#b42828] transition-colors hover:bg-[rgb(255_234_234/0.7)]">
              Cancel return
            </button>
          </>
        ) : (
          <>
            <Link href="/account/tracking" className={smallDarkBtn}>
              <Icon name="rc-track" size={18} tint="currentColor" />
              Track return
            </Link>
            <button type="button" onClick={onLabel} className={smallBtn}>
              <Icon name="rc-eye" size={18} tint="currentColor" />
              View label
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function NewReturnDialog({ taken, onClose, onCreate }: { taken: string[]; onClose: () => void; onCreate: (o: (typeof orders)[number]) => void }) {
  const open = orders.filter((o) => !taken.includes(o.order));
  const [pick, setPick] = useState<(typeof orders)[number] | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  return (
    <Dialog title="Start a return" onClose={onClose}>
      <p className="mt-2 font-body text-base text-text-secondary">Pick the item and tell us why. We&rsquo;ll review it and email a label.</p>
      <form
        className="mt-5 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (pick && reason) onCreate(pick);
        }}
      >
        <div className="flex flex-col gap-1">
          <span className={label}>Order</span>
          {open.length ? (
            <Menu
              label="Order"
              sheetTitle="Choose an order"
              block
              trigger={(p) => (
                <button type="button" {...p} className={`${fieldBox} group ${tried && !pick ? "border-[#df3c3c]" : ""}`}>
                  <span className={`min-w-0 flex-1 truncate font-body text-lg leading-6 ${pick ? "text-text-primary" : "text-[#6d6561]"}`}>
                    {pick ? `#${pick.order} · ${pick.item}` : "Choose an order…"}
                  </span>
                  <Icon name="rc-chevron" size={24} className="transition-transform duration-300 group-aria-expanded:rotate-180" />
                </button>
              )}
              items={open.map((o) => ({ label: `#${o.order} · ${o.item}`, on: pick?.order === o.order, onSelect: () => setPick(o) }))}
            />
          ) : (
            <p className="font-body text-base text-text-secondary">All your recent orders already have a return.</p>
          )}
        </div>
        <fieldset>
          <legend className={label}>Reason</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Changed my mind", "Doesn't fit my space", "Arrived damaged", "Not as described"].map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={reason === x}
                onClick={() => setReason(x)}
                className={`rounded-full border px-4 py-2 font-body text-sm transition-colors ${
                  reason === x ? "border-btn-primary bg-btn-primary text-text-inverse" : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary hover:border-text-primary"
                }`}
              >
                {x}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="-mt-2 min-h-5 font-body text-sm text-[#df3c3c]" role="alert">
          {tried && (!pick ? "Choose an order to return" : !reason ? "Pick a reason" : "")}
        </p>
        <div className="dlg-actions flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            Request return
          </button>
        </div>
      </form>
    </Dialog>
  );
}

const issues = ["Damaged in delivery", "Missing parts", "Wrong item", "Something else"];

function OpenClaim({ say }: { say: (m: string) => void }) {
  const [pick, setPick] = useState<(typeof orders)[number] | null>(null);
  const [issue, setIssue] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const reset = () => {
    setPick(null);
    setIssue(null);
    setText("");
    setPhotos([]);
    setTried(false);
  };

  return (
    <section aria-labelledby="rc-claim" className={card}>
      <div className="flex items-start gap-4 px-6 pt-6 md:px-8 md:pt-8">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[rgb(121_114_103/0.08)]">
          <Icon name="rc-info" size={22} />
        </span>
        <div>
          <h2 id="rc-claim" className={title}>
            Open a claim
          </h2>
          <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">Damaged, missing or wrong item? Most claims are resolved in 3–5 days.</p>
        </div>
      </div>

      {done ? (
        <div className="flex flex-col items-start gap-3 px-5 py-6 md:flex-row md:items-center md:p-8">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[rgb(185_228_198/0.28)]">
            <Icon name="rc-step-done" size={28} />
          </span>
          <div className="flex-1">
            <p className="font-body text-lg text-text-primary">Claim {done} is open</p>
            <p className="font-body text-base text-text-secondary">We&rsquo;ll reply by email within 1 business day.</p>
          </div>
          <button type="button" onClick={() => setDone(null)} className={`${ghostBtn} h-12 max-md:w-full`}>
            Open another claim
          </button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!pick || !issue || text.trim().length < 10) return;
            setSending(true);
            window.setTimeout(() => {
              const id = `#C-${1040 + Math.floor(Math.random() * 50)}`;
              setSending(false);
              setDone(id);
              reset();
              say(`Claim ${id} opened`);
            }, 900);
          }}
          className="flex flex-col gap-5 px-5 py-6 md:p-8"
        >
          <div className="flex flex-col gap-1">
            <span className={label}>Select order</span>
            <Menu
              label="Select order"
              sheetTitle="Select order"
              block
              trigger={(p) => (
                <button type="button" {...p} className={`${fieldBox} group ${tried && !pick ? "border-[#df3c3c]" : ""}`}>
                  {pick && (
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-[rgb(121_114_103/0.07)]">
                      <Image src={`/images/${pick.img}.webp`} alt="" fill sizes="40px" className="object-contain" />
                    </span>
                  )}
                  <span className={`min-w-0 flex-1 truncate font-body text-lg leading-6 ${pick ? "text-text-primary" : "text-text-primary"}`}>
                    {pick ? `#${pick.order} · ${pick.item}` : (
                      <>
                        <span className="md:hidden">Choose an order…</span>
                        <span className="hidden md:inline">Choose an order to report an issue…</span>
                      </>
                    )}
                  </span>
                  <Icon name="rc-chevron" size={24} className="transition-transform duration-300 group-aria-expanded:rotate-180" />
                </button>
              )}
              items={orders.map((o) => ({ label: `#${o.order} · ${o.item}`, on: pick?.order === o.order, onSelect: () => setPick(o) }))}
            />
            {tried && !pick && <p className="font-body text-xs text-[#df3c3c]">Choose the order with the problem</p>}
          </div>

          {pick && (
            <div className="flex animate-[fade-in_300ms_ease-out] flex-col gap-5">
              <fieldset>
                <legend className={label}>What happened?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {issues.map((x) => (
                    <button
                      key={x}
                      type="button"
                      aria-pressed={issue === x}
                      onClick={() => setIssue(x)}
                      className={`rounded-full border px-4 py-2 font-body text-sm transition-colors ${
                        issue === x ? "border-btn-primary bg-btn-primary text-text-inverse" : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary hover:border-text-primary"
                      }`}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                {tried && !issue && <p className="mt-1 font-body text-xs text-[#df3c3c]">Pick what went wrong</p>}
              </fieldset>

              <TextArea
                id="rc-details"
                label="Details"
                required
                rows={4}
                min={10}
                max={1000}
                value={text}
                onChange={setText}
                placeholder="Tell us what you noticed, and where on the item."
                error={tried && text.trim().length < 10 ? "Add a few words so we can help faster" : undefined}
              />

              <div>
                <span className={label}>Photos (optional)</span>
                <div className="mt-2 flex flex-wrap gap-3">
                  {photos.map((src, i) => (
                    <span key={src} className="group relative size-20 overflow-hidden rounded-xl border border-[rgb(181_170_159/0.42)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                      <button
                        type="button"
                        aria-label={`Remove photo ${i + 1}`}
                        onClick={() => setPhotos((l) => l.filter((x) => x !== src))}
                        className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-[rgb(47_39_34/0.7)] text-sm text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {photos.length < 4 && (
                    <button
                      type="button"
                      onClick={() => file.current?.click()}
                      className="flex size-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#827367] font-body text-xs text-text-secondary transition-colors hover:border-text-primary hover:bg-white"
                    >
                      <Icon name="rc-plus" size={20} />
                      Add photo
                    </button>
                  )}
                  <input
                    ref={file}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      const add = Array.from(e.target.files ?? []).slice(0, 4 - photos.length).map((f) => URL.createObjectURL(f));
                      setPhotos((l) => [...l, ...add]);
                      e.target.value = "";
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 md:flex-row md:gap-6">
                <button type="submit" disabled={sending} className={`${dark} disabled:opacity-80`}>
                  {sending && <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                  {sending ? "Sending…" : "Submit claim"}
                </button>
                <button type="button" onClick={reset} className={`${outline} md:w-[174px]`}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
