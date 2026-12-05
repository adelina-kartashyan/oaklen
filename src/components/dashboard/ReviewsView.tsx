"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { FieldMessage, TextArea, focusFirstInvalid } from "@/components/ui/TextField";
import { Dialog, ghostBtn, pagePad, primaryBtn, useToast } from "./accountKit";
import { CardNote, Chip, DashCard, Row, Rows, smallBtn, smallDarkBtn } from "./cardKit";
import { btn } from "@/components/ui/buttons";

const quietBtn = btn("quiet", "sm");

// Figma "User dashboard_Reviews" (desktop 3062:32707, tablet 3735:59104, mobile 3753:40651).

type Product = { id: string; name: string; sub: string; img: string };
type Review = { id: string; product: Product; rating: number; text: string; date: string; helpful: number; edited?: boolean };

const TODAY = "2026-11-18"; // the prototype's "today"
const PLATINUM = 3000;
const PER_REVIEW = 50;
const MONTH_GOAL = 5;

const soren: Product = { id: "soren", name: "Soren Dining Chair", sub: "Warm oak finish and mustard upholstery", img: "/images/rv-soren.webp" };
const oakcrest: Product = { id: "oakcrest", name: "Oak Crest Dining Chair", sub: "Natural wood", img: "/images/rv-oakcrest.webp" };
const mora: Product = { id: "mora", name: "Mora Lounge Chair", sub: "Olive upholstery, oak legs", img: "/images/rv-mora.webp" };
const arden: Product = { id: "arden", name: "Arden Accent Chair", sub: "Deep red bouclé, swivel base", img: "/images/rv-arden.webp" };

const startReviews: Review[] = [
  {
    id: "r-mora",
    product: mora,
    rating: 5,
    text: "A beautifully balanced chair that feels both minimal and inviting. The olive upholstery is subtle, and the shape is incredibly comfortable for long evenings.",
    date: "2026-11-09",
    helpful: 12,
  },
  {
    id: "r-arden",
    product: arden,
    rating: 4,
    text: "The perfect statement piece without feeling overwhelming. The deep red tone adds warmth, and the generous seat makes it genuinely comfortable for reading or relaxing.",
    date: "2026-11-02",
    helpful: 7,
  },
];

const fmtDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const avgOf = (l: Review[]) => (l.length ? Math.round((l.reduce((s, r) => s + r.rating, 0) / l.length) * 10) / 10 : 0);


function Thumb({ p, small }: { p: Product; small?: boolean }) {
  return (
    <span className={`relative shrink-0 overflow-hidden rounded-xl border-[0.5px] border-[rgb(181_170_159/0.42)] bg-[rgb(121_114_103/0.07)] ${small ? "size-14 md:size-20" : "size-20"}`}>
      <img src={p.img} alt="" className="size-full object-contain" />
    </span>
  );
}

// A circular progress ring. The arc grows from the top when it mounts.
function Ring({ pct, size, stroke, track, children, gradient }: { pct: number; size: number; stroke: number; track: string; children: React.ReactNode; gradient: [string, string] }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(t);
  }, []);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="absolute inset-0 -rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={gradient[0]} />
            <stop offset="1" stopColor={gradient[1]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke / 2} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={shown ? c * (1 - pct / 100) : c}
          className="transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </svg>
      {children}
    </span>
  );
}

// Figma "Segmented controls": a light pill track, the chosen item is a white pill.
function Segmented<T extends string>({ label, value, options, onChange, full }: { label: string; value: T; options: { v: T; label: string; short?: string }[]; onChange: (v: T) => void; full?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className={`flex items-center gap-1 rounded-[56px] bg-[rgb(216_212_203/0.31)] p-1 ${full ? "w-full md:w-auto" : ""}`}>
      {options.map((o) => {
        const on = o.v === value;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.v)}
            className={`flex h-10 flex-1 items-center justify-center rounded-[56px] border-[0.5px] px-4 font-heading text-sm tracking-[0.6px] whitespace-nowrap transition-[background-color,color,box-shadow,border-color] duration-200 md:h-12 md:flex-none md:px-6 md:text-base ${
              on
                ? "border-[rgb(166_162_158/0.82)] bg-white text-text-primary shadow-[0_0_0.7px_rgb(183_178_175/0.71)]"
                : "border-transparent text-[#827367] hover:text-text-primary"
            }`}
          >
            {o.short ? (
              <>
                <span className="md:hidden">{o.short}</span>
                <span className="max-md:hidden">{o.label}</span>
              </>
            ) : (
              o.label
            )}
          </button>
        );
      })}
    </div>
  );
}

function StarsRow({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon key={i} name={value >= i + 1 ? "star" : "star-empty"} size={16} />
      ))}
    </span>
  );
}

type Sort = "recent" | "high" | "low";
type Filter = "all" | "verified" | "five";

export function ReviewsView() {
  const [reviews, setReviews] = useState(startReviews);
  const [pending, setPending] = useState<Product[]>([soren, oakcrest]);
  const [earned, setEarned] = useState(0); // points earned in this visit
  const [sort, setSort] = useState<Sort>("recent");
  const [filter, setFilter] = useState<Filter>("all");
  const [writing, setWriting] = useState<{ p: Product; r?: Review } | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const { say, toast } = useToast();

  const points = 1840 + earned;
  const pct = Math.min(100, Math.round((points / PLATINUM) * 100));
  const avg = avgOf(reviews);
  const thisMonth = reviews.filter((r) => r.date.slice(0, 7) === TODAY.slice(0, 7)).length;

  const shown = useMemo(() => {
    const l = reviews.filter((r) => (filter === "five" ? r.rating === 5 : true));
    return [...l].sort((a, b) => (sort === "recent" ? b.date.localeCompare(a.date) : sort === "high" ? b.rating - a.rating || b.date.localeCompare(a.date) : a.rating - b.rating || b.date.localeCompare(a.date)));
  }, [reviews, sort, filter]);

  const share = async (r: Review) => {
    const url = `${location.origin}/product?review=${r.id}`;
    try {
      if (navigator.share && matchMedia("(max-width: 767px)").matches) {
        await navigator.share({ title: `My review of ${r.product.name}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      say("Link to your review copied");
    } catch {
      say("Couldn’t copy the link. Try again.");
    }
  };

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
            Reviews
          </li>
        </ol>
      </nav>
      <header className="md:mt-10">
        <h1 className="type-page text-text-primary">Reviews</h1>
        <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">Your product reviews and pending submissions.</p>
      </header>

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Loyalty banner */}
        <section aria-label="Your reward points" className="flex flex-col gap-6 rounded-xl bg-btn-primary p-5 md:gap-8 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-4 md:gap-[22px]">
              <Ring pct={pct} size={60} stroke={4} track="rgb(240 175 36 / 0.35)" gradient={["#efc958", "#fffcf4"]}>
                <Icon name="rv-sparkle" size={20} className="-mt-3.5" />
                <span className="absolute bottom-[9px] font-body text-xs leading-[18px] text-[#ffecb4]">{pct}%</span>
              </Ring>
              <div className="flex min-w-0 flex-1 flex-col gap-2 md:gap-3">
                <p className="font-body text-base leading-6 text-[#e0b25b] uppercase">Gold member</p>
                <p className="font-heading text-2xl leading-[27px] text-[#e0b25b]">
                  <span key={points} className="inline-block animate-[pop-in_400ms_ease-out] font-bold text-[#fde29b]">
                    {points.toLocaleString("en-US")}
                  </span>{" "}
                  pts
                </p>
                <p className="font-body text-base leading-6 text-[rgb(255_252_244/0.72)] md:text-lg">
                  {pending.length > 0 ? (
                    <>
                      <span className="text-[#e0b25b]">
                        {pending.length} more {pending.length === 1 ? "review" : "reviews"}
                      </span>{" "}
                      = +{pending.length * PER_REVIEW} pts toward Platinum &amp; free express shipping ✦
                    </>
                  ) : (
                    <>
                      <span className="text-[#e0b25b]">All caught up.</span> Every delivered item has a review ✦
                    </>
                  )}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 md:flex md:flex-col md:items-end">
              <span className="inline-flex items-center justify-center rounded-lg border border-[#3e8d6c] bg-[rgb(16_101_77/0.25)] px-4 py-2 font-body text-sm leading-[18px] whitespace-nowrap text-[#8fd9b6]">
                {avg.toFixed(1)} ★ avg
              </span>
              <span className="inline-flex items-center justify-center rounded-lg border border-[#a2802d] bg-[rgb(224_178_91/0.12)] px-4 py-2 font-body text-sm leading-[18px] whitespace-nowrap text-[#e0b25b]">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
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
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-body text-sm leading-[18px]">
              <span className="font-semibold text-[#e0b25b]">Gold {points.toLocaleString("en-US")} pts</span>
              <span className="text-[rgb(255_252_244/0.72)]">Platinum {PLATINUM.toLocaleString("en-US")} pts</span>
            </div>
          </div>
        </section>

        {/* Pending reviews */}
        <DashCard
          id="rv-pending"
          icon="rv-star"
          title={
            <span className="inline-flex items-center gap-2">
              Waiting for your review {pending.length > 0 && <Chip tone="warn">{String(pending.length)}</Chip>}
            </span>
          }
          sub={
            thisMonth >= MONTH_GOAL ? (
              "Monthly bonus unlocked ✦"
            ) : (
              <>
                {thisMonth} of {MONTH_GOAL} reviews this month toward your bonus · +{PER_REVIEW} pts each
              </>
            )
          }
          action={
            <Link href="/account/orders" className={smallBtn}>
              All delivered items
            </Link>
          }
        >
          {pending.length === 0 ? (
            <CardNote icon="check-input">Nothing waiting. We’ll add items here once they’re delivered.</CardNote>
          ) : (
            <Rows>
              {pending.map((p) => (
                <Row
                  key={p.id}
                  className="animate-[fade-in_300ms_ease-out]"
                  lead={<Thumb p={p} small />}
                  title={p.name}
                  chip={<Chip tone="ok">{`+${PER_REVIEW} pts`}</Chip>}
                  desc={p.sub}
                  right={
                    <button type="button" onClick={() => setWriting({ p })} className={smallDarkBtn}>
                      <Icon name="ab-edit" size={18} tint="currentColor" />
                      Write a review
                    </button>
                  }
                />
              ))}
            </Rows>
          )}
        </DashCard>

        {/* My reviews */}
        <DashCard
          id="rv-mine"
          icon="rv-thumb"
          title="My reviews"
          sub={
            <span className="inline-flex flex-wrap items-center gap-x-2">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"} ·
              <span className="inline-flex items-center gap-1 text-text-primary">
                <StarsRow value={Math.round(avg)} /> {avg.toFixed(1)} average
              </span>
            </span>
          }
        >
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <Segmented
              label="Filter reviews"
              value={filter}
              onChange={setFilter}
              options={[
                { v: "all", label: "All" },
                { v: "verified", label: "Verified" },
                { v: "five", label: "5★ only" },
              ]}
            />
            <label className="flex items-center gap-2 font-body text-sm text-text-secondary">
              Sort by
              <span className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="h-10 cursor-pointer appearance-none rounded-[10px] border-[0.8px] border-border-input bg-white pr-9 pl-3 font-body text-sm text-text-primary outline-none transition-[border-color,box-shadow] hover:border-text-secondary focus:border-text-accent focus:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]"
                >
                  <option value="recent">Most recent</option>
                  <option value="high">Highest rated</option>
                  <option value="low">Lowest rated</option>
                </select>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary">
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </label>
          </div>

          {shown.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[rgb(166_162_158/0.7)] px-6 py-10 text-center">
              <p className="font-body text-base text-text-secondary">{reviews.length ? "No reviews match this filter." : "You haven’t reviewed anything yet."}</p>
              {reviews.length > 0 && (
                <button type="button" onClick={() => setFilter("all")} className={smallBtn}>
                  Show all reviews
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-[rgb(181_170_159/0.35)]">
              {shown.map((r) => (
                <li
                  key={r.id}
                  className={`flex flex-col gap-3 py-6 first:pt-0 last:pb-0 transition-colors duration-1000 ${fresh === r.id ? "animate-[fade-in_400ms_ease-out]" : ""}`}
                >
                  <div className="flex items-start gap-4">
                    <Thumb p={r.product} small />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-body text-base leading-6 text-text-primary">{r.product.name}</h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-sm leading-5 text-text-secondary">
                        <StarsRow value={r.rating} />
                        <span className="text-text-primary">{r.rating.toFixed(1)}</span>
                        <span>· {fmtDate(r.date)}</span>
                        {r.edited && <span>· Edited</span>}
                      </p>
                    </div>
                    <Chip tone="ok">Verified</Chip>
                  </div>
                  <p className="font-body text-base leading-6 text-text-primary sm:pl-[72px]">{r.text}</p>
                  <div className="flex flex-wrap items-center gap-x-1 gap-y-2 sm:pl-[72px]">
                    <span className="mr-2 inline-flex items-center gap-1.5 font-body text-sm text-text-secondary">
                      <Icon name="rv-thumb" size={16} />
                      {r.helpful} found this helpful
                    </span>
                    <span className="mr-auto inline-flex items-center gap-1 font-body text-sm text-[#10654d]">
                      · +{PER_REVIEW} pts earned
                    </span>
                    <button type="button" onClick={() => setWriting({ p: r.product, r })} aria-label={`Edit your review of ${r.product.name}`} className={quietBtn}>
                      <Icon name="ab-edit" size={16} tint="currentColor" />
                      Edit
                    </button>
                    <button type="button" onClick={() => share(r)} aria-label={`Share your review of ${r.product.name}`} className={quietBtn}>
                      <Icon name="rv-share" size={16} tint="currentColor" />
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(r)}
                      aria-label={`Delete your review of ${r.product.name}`}
                      className={`${quietBtn} text-[#b42828] hover:bg-[rgb(255_234_234/0.7)] hover:text-[#b42828]`}
                    >
                      <Icon name="pm-trash" size={16} tint="currentColor" />
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DashCard>
      </div>

      {writing && (
        <ReviewDialog
          p={writing.p}
          initial={writing.r}
          onClose={() => setWriting(null)}
          onSave={(rating, text) => {
            if (writing.r) {
              const id = writing.r.id;
              setReviews((l) => l.map((x) => (x.id === id ? { ...x, rating, text, edited: true } : x)));
              say("Review updated");
            } else {
              const id = `r-${writing.p.id}-${Date.now()}`;
              setReviews((l) => [{ id, product: writing.p, rating, text, date: TODAY, helpful: 0 }, ...l]);
              setPending((l) => l.filter((x) => x.id !== writing.p.id));
              setEarned((e) => e + PER_REVIEW);
              setFresh(id);
              setSort("recent");
              say(`Thanks! +${PER_REVIEW} pts added`);
            }
            setWriting(null);
          }}
        />
      )}

      {deleting && (
        <Dialog title="Delete this review?" onClose={() => setDeleting(null)}>
          <p className="mt-2 font-body text-base text-text-secondary">
            Your review of <strong className="font-medium text-text-primary">{deleting.product.name}</strong> will be removed from the product page. The points you earned stay, and the item goes back to Pending reviews.
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setDeleting(null)} className={`${ghostBtn} h-12`}>
              Keep review
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                const d = deleting;
                setReviews((l) => l.filter((x) => x.id !== d.id));
                setPending((l) => (l.some((p) => p.id === d.product.id) ? l : [...l, d.product]));
                setDeleting(null);
                say("Review deleted");
              }}
              className={btn("destructive", "md")}
            >
              Delete review
            </button>
          </div>
        </Dialog>
      )}
      {toast}
    </div>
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

const words = ["", "Not for me", "Could be better", "It’s good", "Really like it", "Love it"];

function ReviewDialog({ p, initial, onClose, onSave }: { p: Product; initial?: Review; onClose: () => void; onSave: (rating: number, text: string) => void }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState(initial?.text ?? "");
  const [tried, setTried] = useState(false);
  const shownRating = hover || rating;
  const MIN = 20;
  const errors = { rating: rating === 0 ? "Choose a star rating" : undefined, text: text.trim().length < MIN ? `Write at least ${MIN} characters` : undefined };
  const valid = !errors.rating && !errors.text;
  return (
    <Dialog title={initial ? "Edit your review" : "Write a review"} onClose={onClose}>
      <form
        noValidate
        className="mt-5 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (valid) onSave(rating, text.trim());
          else focusFirstInvalid(e.currentTarget);
        }}
      >
        <div className="flex items-center gap-3">
          <Thumb p={p} small />
          <div className="min-w-0">
            <p className="font-body text-base leading-6 text-text-primary">{p.name}</p>
            <p className="font-body text-sm leading-[18px] text-text-secondary">{p.sub}</p>
          </div>
        </div>
        <fieldset>
          <legend className="mb-1 flex items-center gap-1 font-heading text-base leading-6 tracking-[0.6px] text-border-input">
            Your rating
            <span aria-hidden="true" className="font-body text-lg text-[#693f22]">
              *
            </span>
          </legend>
          <div className="flex items-center gap-3">
            <div
              className="-ml-1.5 flex rounded-xl outline-none"
              onMouseLeave={() => setHover(0)}
              role="radiogroup"
              aria-label="Star rating"
              aria-invalid={tried && !!errors.rating}
              aria-describedby={tried && errors.rating ? "rv-rating-msg" : undefined}
              tabIndex={-1}
              onKeyDown={(e) => {
                const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const n = Math.min(5, Math.max(1, (rating || (step > 0 ? 0 : 6)) + step));
                setRating(n);
                (e.currentTarget.children[n - 1] as HTMLElement)?.focus();
              }}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  tabIndex={(rating || 1) === n ? 0 : -1}
                  onFocus={() => setHover(0)}
                  aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => setRating(n)}
                  className="flex size-11 items-center justify-center transition-transform active:scale-90"
                >
                  <Icon name={shownRating >= n ? "star-32" : "star-empty"} size={30} className={`transition-transform duration-200 ${shownRating >= n ? "scale-110" : ""}`} />
                </button>
              ))}
            </div>
            <span className="font-body text-sm text-text-secondary" aria-live="polite">
              {words[shownRating]}
            </span>
          </div>
          <FieldMessage id="rv-rating" tone={tried && errors.rating ? "error" : undefined} message={tried ? errors.rating : undefined} />
        </fieldset>
        <TextArea
          id="rv-text"
          label="Your review"
          required
          rows={5}
          min={MIN}
          max={2000}
          value={text}
          onChange={setText}
          placeholder="How does it look and feel at home? Is it comfortable?"
          error={tried ? errors.text : undefined}
        />
        {!initial && (
          <p className="flex items-center gap-2 rounded-lg bg-[rgb(185_228_198/0.28)] px-3 py-2 font-body text-sm text-[#10654d]">
            <Icon name="rv-star" size={16} /> You’ll earn +{PER_REVIEW} pts when you post.
          </p>
        )}
        <div className="dlg-actions flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            {initial ? "Save changes" : "Post review"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
