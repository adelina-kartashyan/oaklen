"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { btn } from "@/components/ui/buttons";
import { ArrowChip, arrowText } from "@/components/ui/ArrowChip";
import { Icon } from "@/components/ui/Icon";
import { TextField, focusFirstInvalid } from "@/components/ui/TextField";
import { catalog } from "@/lib/catalog";
import { useFavorites } from "@/lib/favorites";
import { bag } from "@/lib/store";

/*
 * Design your space: the design-help hub of a furniture shop.
 * Three ways in, ordered from least to most effort:
 *   1. A four-question room quiz that returns a matching set of real pieces within budget.
 *   2. A free 30-minute session with a designer (video or showroom), booked on the page.
 *   3. Real rooms to get inspired by, each with the pieces in it.
 * The quiz uses radio groups (arrow keys move, one choice per step), shows "Step X of 4",
 * moves focus to each new question and announces the result.
 */

type Product = (typeof catalog.products)[number];
const byId = (id: string) => catalog.products.find((p) => p.id === id) as Product;

const roomPieces: Record<string, string[]> = {
  living: ["linen-retreat-sofa", "haven-lounge-chair", "solis-pendant-lamp", "cane-lounge-chair", "harbor-loveseat"],
  dining: ["windsor-dining-chair", "solis-pendant-lamp", "sienna-accent-chair", "cane-lounge-chair"],
  porch: ["cane-lounge-chair", "harbor-loveseat", "sienna-accent-chair", "solis-pendant-lamp"],
  office: ["danish-court-lounge", "solis-pendant-lamp", "sienna-accent-chair", "windsor-dining-chair"],
};
const sizes = [
  { id: "small", label: "Small", hint: "Under 15 m² · 160 sq ft", pieces: 2 },
  { id: "medium", label: "Medium", hint: "15 to 25 m²", pieces: 3 },
  { id: "large", label: "Large", hint: "Over 25 m² · 270 sq ft", pieces: 4 },
];
const styles = [
  { id: "warm", label: "Warm minimal", hint: "Soft neutrals, oak, few pieces" },
  { id: "scandi", label: "Scandinavian", hint: "Light wood, clean lines" },
  { id: "mid", label: "Mid-century", hint: "Tapered legs, rich tones" },
  { id: "natural", label: "Natural", hint: "Rattan, cane and linen" },
];
const budgets = [
  { id: "1000", label: "Under $1,000", max: 1000 },
  { id: "2500", label: "$1,000 to $2,500", max: 2500 },
  { id: "5000", label: "$2,500 to $5,000", max: 5000 },
];

function pick(room: string, size: string, budget: string) {
  const n = sizes.find((s) => s.id === size)?.pieces ?? 3;
  const max = budgets.find((b) => b.id === budget)?.max ?? 2500;
  const out: Product[] = [];
  let total = 0;
  for (const id of roomPieces[room] ?? roomPieces.living) {
    const p = byId(id);
    if (!p || out.length >= n) continue;
    if (total + p.price <= max) {
      out.push(p);
      total += p.price;
    }
  }
  return { items: out, total };
}

export function DesignView() {
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <Intro />
      <Quiz />
      <Session />
      <Rooms />
    </div>
  );
}

/* ------------------------------------------------------------------ Intro */

const paths = [
  { n: "1", title: "Take the room quiz", body: "Four questions, about two minutes. You get pieces that fit your room and budget.", cta: "Start the quiz", href: "#quiz", image: "/images/help-samples-wide.webp" },
  { n: "2", title: "Talk to a designer", body: "A free 30-minute session by video or in one of our showrooms.", cta: "Book a session", href: "#session", image: "/images/help-expert.webp" },
  { n: "3", title: "Get inspired", body: "Real rooms with every piece in them, ready to shop.", cta: "See the rooms", href: "#rooms", image: "/images/room-living.webp" },
];

function Intro() {
  return (
    <section aria-labelledby="ds-title" className="flex flex-col gap-10">
      <div className="flex max-w-[680px] flex-col gap-3">
        <h1 id="ds-title" className="type-page text-text-primary">
          Design your space
        </h1>
        <p className="type-body-md text-text-secondary">
          Take a quick quiz, talk it through with one of our designers, or borrow ideas from real rooms. All of it is free.
        </p>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {paths.map((p) => (
          <li key={p.n}>
            <a href={p.href} className="group flex h-full flex-col gap-4">
              <span className="block overflow-hidden rounded-2xl bg-listing">
                <img src={p.image} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
              </span>
              <span className="flex flex-col gap-2">
                <span className="type-h8 text-text-primary">{p.title}</span>
                <span className="font-body text-base leading-6 text-text-secondary">{p.body}</span>
              </span>
              {/* Same text button with a round arrow chip as the home page info cards (the whole card is the link). */}
              <span className={`mt-auto self-start ${arrowText}`}>
                <span>{p.cta}</span>
                <ArrowChip />
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------- Quiz */

type Answers = { room: string; size: string; style: string; budget: string };
const steps = ["room", "size", "style", "budget"] as const;

function Quiz() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ room: "", size: "", style: "", budget: "" });
  const [done, setDone] = useState(false);
  const [added, setAdded] = useState(false);
  const fav = useFavorites();
  const head = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const key = steps[step];
  const ready = !!a[key];

  const go = (to: number) => {
    setStep(to);
    requestAnimationFrame(() => head.current?.focus());
  };
  const finish = () => {
    setDone(true);
    requestAnimationFrame(() => result.current?.focus());
  };
  const set = (k: keyof Answers) => (v: string) => setA((s) => ({ ...s, [k]: v }));
  const plan = done ? pick(a.room, a.size, a.budget) : null;
  const roomName = catalog.rooms.find((r) => r.id === a.room)?.name.toLowerCase() ?? "room";
  const styleName = styles.find((s) => s.id === a.style)?.label.toLowerCase();

  const questions = [
    { title: "Which room are you designing?", body: <RoomChoice value={a.room} onChange={set("room")} /> },
    { title: "How big is it?", body: <Choice name="size" options={sizes} value={a.size} onChange={set("size")} /> },
    { title: "Which style feels like you?", body: <Choice name="style" options={styles} value={a.style} onChange={set("style")} /> },
    { title: "What’s your budget for this room?", body: <Choice name="budget" options={budgets.map((b) => ({ ...b, hint: "" }))} value={a.budget} onChange={set("budget")} /> },
  ];

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="scroll-mt-28 rounded-3xl border border-[rgb(181_170_159/0.35)] bg-nav p-6 md:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="quiz-title" className="type-h2 text-text-primary">
            Find pieces that fit your room
          </h2>
        </div>
        {!done && (
          <p className="font-body text-sm text-text-secondary" aria-live="polite">
            Step {step + 1} of 4
          </p>
        )}
      </div>

      {!done ? (
        <>
          <div className="mt-6 grid grid-cols-4 gap-1.5" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s} className={`h-1.5 rounded-full transition-colors duration-500 ${i <= step ? "bg-[#d29d47]" : "bg-[rgb(121_114_103/0.12)]"}`} />
            ))}
          </div>
          <fieldset className="mt-8 min-w-0">
            <legend>
              <h3 ref={head} tabIndex={-1} className="font-heading text-xl text-text-primary outline-none md:text-2xl">
                {questions[step].title}
              </h3>
            </legend>
            <div className="mt-5">{questions[step].body}</div>
          </fieldset>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" className={`${btn("quiet", "md")} ${step === 0 ? "invisible" : ""}`} onClick={() => go(step - 1)}>
              Back
            </button>
            <button
              type="button"
              aria-disabled={!ready}
              className={`${btn("primary", "md")} ${ready ? "" : "cursor-not-allowed opacity-50"}`}
              onClick={() => ready && (step < 3 ? go(step + 1) : finish())}
            >
              {step < 3 ? "Next" : "See my pieces"}
              <Icon name="arrow-right" size={22} />
            </button>
          </div>
        </>
      ) : (
        plan && (
          <div className="mt-8">
            <h3 ref={result} tabIndex={-1} className="font-heading text-xl text-text-primary outline-none md:text-2xl">
              Your {styleName} {roomName}
            </h3>
            <p role="status" className="mt-1 font-body text-base text-text-secondary">
              {plan.items.length} {plan.items.length === 1 ? "piece" : "pieces"} for ${plan.total.toLocaleString()} total, within your budget.
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {plan.items.map((p) => (
                <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.35)] bg-white">
                  <Link href={`/products/${p.id}`} className="group flex flex-1 flex-col">
                    <span className="flex aspect-square items-center justify-center bg-listing">
                      <img src={p.images[0]} alt="" className="size-[82%] object-contain transition-transform duration-500 group-hover:scale-[1.03]" />
                    </span>
                    <span className="flex flex-col gap-1 p-4">
                      <span className="link-draw w-fit font-body text-base font-medium text-text-primary">{p.name}</span>
                      <span className="font-heading text-base text-text-secondary">${p.price.toLocaleString()}</span>
                    </span>
                  </Link>
                  <div className="px-4 pb-4">
                    <button type="button" className={`${btn("secondary", "sm")} w-full`} aria-pressed={fav.has(p.id)} onClick={() => fav.toggle(p.id)}>
                      {fav.has(p.id) ? "Saved" : "Save"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                className={btn("primary", "md")}
                onClick={() => {
                  bag.set((items) => [
                    ...items,
                    ...plan.items.map((p) => ({ key: `${p.id}|quiz`, id: p.id, name: p.name, price: p.price, image: p.images[0], qty: 1, material: "Recommended set", color: "Default" })),
                  ]);
                  setAdded(true);
                }}
              >
                {added ? "Added to bag" : "Add all to bag"}
              </button>
              <a href="#session" className={btn("secondary", "md")}>
                Refine it with a designer
              </a>
              <button type="button" className={btn("quiet", "md")} onClick={() => (setDone(false), setAdded(false), go(0))}>
                Start over
              </button>
            </div>
            <p aria-live="polite" className="sr-only">
              {added ? `${plan.items.length} pieces added to your bag` : ""}
            </p>
          </div>
        )
      )}
    </section>
  );
}

function RoomChoice({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const name = useId();
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {catalog.rooms.map((r) => (
        <label key={r.id} className="group relative cursor-pointer">
          <input type="radio" name={name} value={r.id} checked={value === r.id} onChange={() => onChange(r.id)} className="peer sr-only" />
          <span className="block overflow-hidden rounded-2xl border-2 border-transparent transition-[border-color,box-shadow] peer-checked:border-[#99743d] peer-checked:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#99743d]">
            <img src={r.image} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          </span>
          <span className="mt-2 flex items-center justify-between font-body text-base font-medium text-text-primary">
            {r.name}
            <span aria-hidden="true" className={`flex size-5 items-center justify-center rounded-full border ${value === r.id ? "border-[#99743d] bg-[#99743d]" : "border-border-input"}`}>
              {value === r.id && <span className="size-2 rounded-full bg-white" />}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}

function Choice({ name, options, value, onChange }: { name: string; options: { id: string; label: string; hint: string }[]; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {options.map((o) => {
        const on = value === o.id;
        return (
          <label
            key={o.id}
            className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-[background-color,border-color,box-shadow] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#99743d] ${
              on ? "border-[#99743d] bg-[rgb(237_209_170/0.3)] shadow-[inset_0_0_0_0.6px_#99743d]" : "border-[rgb(181_170_159/0.55)] bg-white hover:bg-[rgb(237_209_170/0.18)]"
            }`}
          >
            <input type="radio" name={`${name}-${id}`} value={o.id} checked={on} onChange={() => onChange(o.id)} className="sr-only" />
            <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${on ? "border-[#99743d] bg-[#99743d]" : "border-border-input"}`}>
              {on && <span className="size-2 rounded-full bg-white" />}
            </span>
            <span>
              <span className="block font-body text-base font-medium text-text-primary">{o.label}</span>
              {o.hint && <span className="block font-body text-sm text-text-secondary">{o.hint}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- Session */

const days = ["Mon 23", "Tue 24", "Wed 25", "Thu 26", "Fri 27"];
const times = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];
const full = new Set(["Mon 23|10:00", "Mon 23|13:00", "Tue 24|11:30", "Wed 25|16:00", "Thu 26|10:00", "Thu 26|11:30"]);

function Session() {
  const [format, setFormat] = useState<"video" | "showroom">("video");
  const [day, setDay] = useState(days[1]);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [booked, setBooked] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const errName = tried && !name.trim() ? "Enter your name" : undefined;
  const errEmail = tried && !/^\S+@\S+\.\S+$/.test(email) ? "Enter an email like name@example.com" : undefined;
  const errTime = tried && !time;

  return (
    <section id="session" aria-labelledby="session-title" className="grid scroll-mt-28 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <div className="flex flex-col gap-5">
        <h2 id="session-title" className="type-h2 text-text-primary">
          Talk it through with a designer
        </h2>
        <p className="type-body-md text-text-secondary">
          Bring photos or measurements. You leave with a layout sketch, a shortlist of pieces and fabric samples sent home, all for free.
        </p>
        <div className="flex items-center gap-3 rounded-2xl bg-[rgb(121_114_103/0.05)] p-4">
          <img src="/images/help-expert.webp" alt="" className="size-14 rounded-full object-cover" />
          <div>
            <p className="font-body text-base font-medium text-text-primary">Mara Lind and 6 other designers</p>
            <p className="font-body text-sm text-text-secondary">4.9 out of 5 from 1,200 sessions</p>
          </div>
        </div>
        <ul className="flex flex-col divide-y divide-[rgb(181_170_159/0.35)] border-y border-[rgb(181_170_159/0.35)] font-body text-base text-text-primary">
          {["A layout for your room, sent within 2 days", "Up to 5 fabric samples, free", "10% off pieces you order within 30 days"].map((t) => (
            <li key={t} className="flex items-center gap-3 py-3">
              <Icon name="check" size={18} />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl border border-[rgb(181_170_159/0.35)] bg-nav p-6 md:p-8">
        {booked ? (
          <div className="flex flex-col items-start gap-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-[rgb(185_228_198/0.45)]">
              <Icon name="check" size={24} tint="#10654d" />
            </span>
            <h3 ref={done} tabIndex={-1} className="font-heading text-2xl text-text-primary outline-none">
              You’re booked, {name.split(" ")[0]}
            </h3>
            <p role="status" className="font-body text-base leading-6 text-text-secondary">
              {format === "video" ? "Video call" : "Showroom visit"} on {day} November at {time}. We sent the details and a calendar invite to {email}.
            </p>
            <button type="button" className={btn("secondary", "md")} onClick={() => (setBooked(false), setTime(""), setTried(false))}>
              Book another time
            </button>
          </div>
        ) : (
          <form
            ref={form}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              setTried(true);
              if (!time || !name.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
                if (!time) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[data-slot]")?.focus());
                else focusFirstInvalid(form.current);
                return;
              }
              setBooked(true);
              requestAnimationFrame(() => done.current?.focus());
            }}
            className="flex flex-col gap-7"
          >
            <fieldset>
              <legend className="font-body text-sm font-semibold text-text-secondary">How would you like to meet?</legend>
              <div className="mt-3 inline-flex rounded-full bg-[rgb(121_114_103/0.07)] p-1">
                {(["video", "showroom"] as const).map((f) => (
                  <label key={f} className={`cursor-pointer rounded-full px-5 py-2.5 font-body text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#99743d] ${format === f ? "bg-white text-text-primary shadow-[0_2px_8px_rgb(47_39_34/0.1)]" : "text-text-secondary hover:text-text-primary"}`}>
                    <input type="radio" name="format" className="sr-only" checked={format === f} onChange={() => setFormat(f)} />
                    {f === "video" ? "Video call" : "In a showroom"}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="font-body text-sm font-semibold text-text-secondary">Day</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {days.map((d) => (
                  <label key={d} className={`cursor-pointer rounded-full border px-4 py-2 font-body text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#99743d] ${day === d ? "border-btn-primary bg-btn-primary text-text-inverse" : "border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:bg-[rgb(237_209_170/0.28)]"}`}>
                    <input type="radio" name="day" className="sr-only" checked={day === d} onChange={() => (setDay(d), setTime(""))} />
                    {d} Nov
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset aria-describedby={errTime ? "slot-err" : undefined}>
              <legend className="font-body text-sm font-semibold text-text-secondary">Time (Pacific time)</legend>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {times.map((t) => {
                  const taken = full.has(`${day}|${t}`);
                  return (
                    <label
                      key={t}
                      className={`flex h-11 items-center justify-center rounded-full border font-body text-sm tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#99743d] ${
                        taken
                          ? "cursor-not-allowed border-dashed border-[rgb(181_170_159/0.55)] text-[rgb(109_101_97/0.6)] line-through"
                          : time === t
                            ? "cursor-pointer border-[#99743d] bg-[rgb(237_209_170/0.45)] font-semibold text-text-primary"
                            : `cursor-pointer bg-white text-text-primary hover:bg-[rgb(237_209_170/0.28)] ${errTime ? "border-[#df3c3c]" : "border-[rgb(181_170_159/0.55)]"}`
                      }`}
                    >
                      <input data-slot type="radio" name="time" className="sr-only" disabled={taken} checked={time === t} onChange={() => setTime(t)} aria-label={`${t}${taken ? ", booked" : ""}`} />
                      <span aria-hidden="true">{t}</span>
                    </label>
                  );
                })}
              </div>
              {errTime && (
                <p id="slot-err" className="mt-2 font-body text-sm text-[#b42828]">
                  Pick a time that suits you.
                </p>
              )}
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Your name" required value={name} onChange={setName} autoComplete="name" error={errName} />
              <TextField label="Email" required type="email" value={email} onChange={setEmail} autoComplete="email" error={errEmail} />
            </div>

            <button type="submit" className={`${btn("primary", "lg")} w-full sm:w-auto sm:self-start`}>
              Book my free session
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Rooms */

function Rooms() {
  return (
    <section id="rooms" aria-labelledby="rooms-title" className="scroll-mt-28">
      <h2 id="rooms-title" className="type-h2 text-text-primary">
        Rooms to borrow ideas from
      </h2>
      <ul className="mt-8 grid gap-6 md:grid-cols-2">
        {catalog.rooms.map((r) => (
          <li key={r.id} className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-3xl">
              <img src={r.image} alt={`${r.name} styled with Oaklen furniture`} className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-[1.02]" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading text-xl text-text-primary">{r.name}</h3>
              <Link href="/shop" className="link-draw font-heading text-sm text-text-primary">
                Shop this room
              </Link>
            </div>
            <ul aria-label={`Pieces in the ${r.name.toLowerCase()}`} className="flex flex-wrap gap-2">
              {(roomPieces[r.id] ?? []).slice(0, 3).map((id) => {
                const p = byId(id);
                return (
                  <li key={id}>
                    <Link href={`/products/${id}`} className="flex items-center gap-2 rounded-full border border-[rgb(181_170_159/0.45)] bg-white py-1 pr-4 pl-1 font-body text-sm text-text-primary transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]">
                      <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-listing">
                        <img src={p.images[0]} alt="" className="size-7 object-contain" />
                      </span>
                      {p.name} · ${p.price}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
      <div className="mt-14 flex flex-col items-start gap-5 border-t border-[rgb(181_170_159/0.45)] pt-8 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="type-h8 text-text-primary">Still not sure where to start?</p>
          <p className="font-body text-base text-text-secondary">Our designers can help you pick a direction in half an hour.</p>
        </div>
        <a href="#session" className={btn("secondary", "md")}>
          Book a free session
        </a>
      </div>
    </section>
  );
}
