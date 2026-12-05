"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { aiAnswers } from "@/components/help/helpData";
import { Composer, TextArea, TextField, focusFirstInvalid, fieldBoxState } from "@/components/ui/TextField";
import { Dialog, ghostBtn, pagePad, primaryBtn, useToast } from "./accountKit";
import { Chip, cardLift, smallBtn, smallDarkBtn } from "./cardKit";
import { helpSvgs } from "./helpIcons";

// Figma "User dashboard_Help & FAQ" (desktop 3100:67747, tablet 3732:39566, mobile 3732:40108).

function Svg({ name, size, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center [&>svg]:size-full ${className}`}
      style={size ? { width: size, height: size } : undefined}
      dangerouslySetInnerHTML={{ __html: helpSvgs[name] }}
    />
  );
}

// Same icon tile as the shared DashCard header.
function SectionIcon({ name }: { name: string }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[rgb(121_114_103/0.08)]">
      <Svg name={name} size={22} />
    </span>
  );
}

type Status = "awaiting" | "open" | "resolved";
type Msg = { from: "you" | "us"; text: string; at: string };
type Ticket = { id: string; title: string; order?: string; status: Status; updated: string; thread: Msg[] };

const startTickets: Ticket[] = [
  {
    id: "T-8820",
    title: "Sofa arrived with a torn seam",
    order: "45698",
    status: "awaiting",
    updated: "2 days ago",
    thread: [
      { from: "you", at: "Nov 16, 10:12", text: "Hi, my Linen Sofa was delivered yesterday and I noticed a torn seam on the left armrest cushion. I’ve attached photos showing the damage. Could you please advise on next steps?" },
    ],
  },
  {
    id: "T-9147",
    title: "Chair delivered with fabric tear",
    order: "47123",
    status: "resolved",
    updated: "1 day ago",
    thread: [
      { from: "you", at: "Nov 14, 18:40", text: "Hi, my Oak Dining Chair was delivered two days ago and I found a tear on the backrest cushion. I’ve attached photos of the damage. Could you please advise on the next steps?" },
      { from: "us", at: "Nov 15, 09:05", text: "Sorry about that, Jerome. We’ve sent a replacement cushion by express delivery, and you don’t need to return the old one." },
      { from: "you", at: "Nov 17, 12:30", text: "It arrived today and fits perfectly. Thank you!" },
    ],
  },
];

const faqs = [
  { id: "returns", q: "What is your return policy?", a: "You have 30 days from delivery to return any item in its original condition. We collect it for free, and your refund reaches your card within 3–5 working days of collection.", link: { label: "Start a return", href: "/account/returns" } },
  { id: "delivery", q: "How long does delivery take?", a: "Standard delivery takes 3–5 working days. Larger pieces come with white-glove delivery, and we text you a 2-hour window the day before.", link: { label: "Track deliveries", href: "/account/tracking" } },
  { id: "cancel", q: "Can I change or cancel my order?", a: "Yes. You can change or cancel an order within 24 hours of placing it, or any time before it ships. Open the order and choose Cancel order, or message us below.", link: { label: "Go to my orders", href: "/account/orders" } },
  { id: "loyalty", q: "How do loyalty points work?", a: "You earn 1 point for every $1 you spend and 50 points for each product review. At 3,000 points you reach Platinum, with free express shipping on every order.", link: { label: "See my reviews", href: "/account/reviews" } },
  { id: "assembly", q: "Where can I find assembly instructions?", a: "Every product page has a step-by-step video and a PDF guide, and the guide also comes in the box. Most pieces take 15–40 minutes. You can add professional assembly at checkout.", link: { label: "Browse products", href: "/shop" } },
  { id: "warranty", q: "What does the Oaklen warranty cover?", a: "The 2-year warranty covers faults in materials and craftsmanship, including frames, joints, mechanisms and stitching. Accidental damage isn’t covered, but we can arrange a repair at cost.", link: { label: "Open a claim", href: "/account/returns" } },
];

const topics: { label: string; icon: string; href?: string; faq?: string }[] = [
  { label: "Track my order", icon: "track", href: "/account/tracking" },
  { label: "Start a return", icon: "return", href: "/account/returns" },
  { label: "Cancel order", icon: "minus", faq: "cancel" },
  { label: "Delivery times", icon: "truck", faq: "delivery" },
  { label: "Loyalty points", icon: "star", faq: "loyalty" },
  { label: "Payment issues", icon: "card", href: "/account/payment" },
  { label: "Assembly help", icon: "wrench", faq: "assembly" },
  { label: "Warranty & repairs", icon: "shield", faq: "warranty" },
];

const orders = ["45698", "47123", "45210", "44987"];

const card = "overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav";
const title = "font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-7";
const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });


export function HelpView() {
  const [tickets, setTickets] = useState(startTickets);
  const [openTicket, setOpenTicket] = useState<string | null>(null);
  const [newTicket, setNewTicket] = useState(false);
  const [chat, setChat] = useState<"agent" | "ai" | null>(null);
  const [emailing, setEmailing] = useState(false);
  const [q, setQ] = useState("");
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [voted, setVoted] = useState<Record<string, "yes" | "no">>({});
  const { say, toast } = useToast();

  const shownFaqs = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? faqs.filter((f) => (f.q + " " + f.a).toLowerCase().includes(t)) : faqs;
  }, [q]);

  const jumpToFaq = (id: string) => {
    setQ("");
    setOpenFaq(id);
    requestAnimationFrame(() => document.getElementById(`faq-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  const addTicket = (t: { title: string; order?: string; text: string }) => {
    const id = `T-${9200 + tickets.length * 7}`;
    setTickets((l) => [{ id, title: t.title, order: t.order, status: "open", updated: "Just now", thread: [{ from: "you", at: `Today, ${now()}`, text: t.text }] }, ...l]);
    setOpenTicket(id);
    say(`Ticket #${id} created. We’ll reply within 24 hours.`);
  };

  return (
    <div className={pagePad}>
      <nav aria-label="Breadcrumb" className="hidden md:block">
        <ol className="flex flex-wrap items-center font-body text-base leading-6">
          {["Help", "Support"].map((l) => (
            <li key={l} className="flex items-center">
              <Link href="/help" className="text-border-input hover:text-text-primary hover:underline">
                {l}
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="font-medium text-text-primary">
            Help &amp; FAQ
          </li>
        </ol>
      </nav>
      <header className="md:mt-10">
        <h1 className="type-page text-text-primary">Help &amp; FAQ</h1>
        <p className="mt-3 hidden font-body text-lg leading-6 text-text-secondary md:block">Get help, explore FAQs, or reach our team directly.</p>
      </header>

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Contact cards */}
        <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
          <ContactCard
            icon="chat"
            tint="bg-[rgb(255_231_163/0.41)]"
            label="Live chat"
            status={
              <>
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#f7be42] opacity-60 motion-reduce:animate-none" />
                  <span className="relative size-2 rounded-full border-[1.5px] border-[#fffefc] bg-[#f7be42]" />
                </span>
                <span className="text-[#935031]">Online now · avg 2 min reply</span>
              </>
            }
            cta="Start chat"
            onClick={() => setChat("agent")}
            featured
          />
          <ContactCard icon="email" tint="bg-[rgb(211_242_254/0.7)]" label="Email us" status="Reply within 24 hours" cta="Write to us" onClick={() => setEmailing(true)} />
          <ContactCard icon="call" tint="bg-[rgb(159_224_110/0.23)]" label="Call us" status="Mon–Sat, 9 am – 7 pm" cta="+1 (800) 555-0142" href="tel:+18005550142" />
        </ul>

        {/* AI banner */}
        <section aria-label="AI assistant" className={`group/ai relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav p-6 md:flex-row md:items-center md:gap-6 md:px-8 md:py-7 ${cardLift}`}>
          <img src="/images/hf-ai-banner.webp" alt="" className="absolute inset-0 size-full object-cover opacity-70" />
          <div className="relative flex min-w-0 flex-1 items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(140deg,#2f2722_16%,#824c29_87%)]">
              <Svg name="sparkle" size={22} />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-7">Try our AI assistant first</p>
              <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">Instant answers to most questions, any time of day.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setChat("ai")}
            className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full border border-[#e0b25b] px-6 font-heading text-base font-medium text-[#8d5423] transition-transform duration-300 active:scale-[0.97]"
          >
            <img src="/images/wl-gold.webp" alt="" className="absolute inset-0 size-full object-cover" />
            <span className="relative">Ask AI</span>
            <Svg name="arrowR" size={20} className="relative transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </section>

        {/* Tickets */}
        <section aria-labelledby="hf-tickets" className={card}>
          <div className="flex flex-wrap items-start gap-x-4 gap-y-3 px-6 pt-6 pb-2 md:px-8 md:pt-8">
            <SectionIcon name="ticket" />
            <div className="min-w-0 flex-1">
              <h2 id="hf-tickets" className={title}>
                My tickets
              </h2>
              <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">We usually reply within a day.</p>
            </div>
            <button type="button" onClick={() => setNewTicket(true)} className={`${smallBtn} group max-sm:basis-full`}>
              <Icon name="pm-plus" size={18} tint="currentColor" className="transition-transform duration-300 group-hover:rotate-90" />
              New ticket
            </button>
          </div>
          <ul>
            {tickets.map((t) => (
              <TicketRow
                key={t.id}
                t={t}
                open={openTicket === t.id}
                onToggle={() => setOpenTicket((o) => (o === t.id ? null : t.id))}
                onReply={(text) => {
                  setTickets((l) => l.map((x) => (x.id === t.id ? { ...x, status: "awaiting", updated: "Just now", thread: [...x.thread, { from: "you", at: `Today, ${now()}`, text }] } : x)));
                  say("Reply sent");
                }}
                onResolve={() => {
                  setTickets((l) => l.map((x) => (x.id === t.id ? { ...x, status: x.status === "resolved" ? "open" : "resolved", updated: "Just now" } : x)));
                  say(t.status === "resolved" ? "Ticket reopened" : "Marked as resolved");
                }}
              />
            ))}
          </ul>
        </section>

        {/* Popular topics */}
        <section aria-labelledby="hf-topics" className={card}>
          <div className="flex items-start gap-4 px-6 pt-6 md:px-8 md:pt-8">
            <SectionIcon name="star" />
            <div className="min-w-0 flex-1">
              <h2 id="hf-topics" className={title}>
                Popular topics
              </h2>
              <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">Jump straight to the answer.</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2.5 px-6 pt-6 pb-6 md:px-8 md:pb-8">
            {topics.map((t) => {
              const cls =
                "inline-flex h-10 items-center gap-2 rounded-full border border-[rgb(181_170_159/0.55)] bg-white px-4 font-body text-sm text-text-primary transition-[border-color,background-color,transform] duration-200 hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] active:scale-[0.97]";
              const inner = (
                <>
                  {t.label}
                </>
              );
              return (
                <li key={t.label}>
                  {t.href ? (
                    <Link href={t.href} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => jumpToFaq(t.faq!)} className={cls}>
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* FAQ */}
        <section aria-labelledby="hf-faq" className={card}>
          <div className="flex items-start gap-4 px-6 pt-6 md:px-8 md:pt-8">
            <SectionIcon name="chat" />
            <div className="min-w-0 flex-1">
              <h2 id="hf-faq" className={title}>
                Help &amp; FAQ
              </h2>
              <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary" aria-live="polite">
                {shownFaqs.length} {shownFaqs.length === 1 ? "article" : "articles"}
              </p>
            </div>
          </div>
          <div className="px-6 pt-6 pb-2 md:px-8">
          <label className={`flex h-12 items-center gap-3 rounded-xl border-[0.8px] bg-white px-4 transition-[border-color,box-shadow] duration-200 ${fieldBoxState()}`}>
            <Svg name="search" size={22} className="opacity-70" />
            <span className="sr-only">Search help articles</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && q && (e.stopPropagation(), setQ(""))}
              placeholder="Search for assembly, returns, care, shipping…"
              className="min-w-0 flex-1 bg-transparent font-body text-base text-text-primary outline-none placeholder:text-[#6d6561] [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="flex size-8 items-center justify-center rounded-full hover:bg-[rgb(216_212_203/0.6)]">
                <Icon name="dash-x20" size={20} />
              </button>
            )}
          </label>
          </div>
          {shownFaqs.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <p className="font-body text-base text-text-secondary">No articles match “{q}”.</p>
              <button type="button" onClick={() => setChat("ai")} className={`${ghostBtn} h-10`}>
                Ask the AI assistant
              </button>
            </div>
          ) : (
            <ul className="pb-2 md:pb-4">
              {shownFaqs.map((f) => {
                const open = openFaq === f.id;
                return (
                  <li key={f.id} id={`faq-${f.id}`} className="mx-6 scroll-mt-28 border-b border-[rgb(181_170_159/0.35)] last:border-0 md:mx-8">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`faq-a-${f.id}`}
                        onClick={() => setOpenFaq(open ? null : f.id)}
                        className="group flex w-full items-center justify-between gap-4 py-5 text-left"
                      >
                        <span className="font-body text-base leading-6 text-text-primary transition-colors group-hover:text-text-accent md:text-lg">{f.q}</span>
                        <span className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-300 group-hover:bg-[rgb(237_209_170/0.28)] ${open ? "rotate-180" : ""}`}>
                          <Svg name="chev" size={20} />
                        </span>
                      </button>
                    </h3>
                    <div id={`faq-a-${f.id}`} role="region" className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="min-h-0 overflow-hidden" inert={!open}>
                        <div className="flex flex-col gap-4 pb-6">
                          <p className="font-body text-base leading-6 text-text-secondary">{f.a}</p>
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link href={f.link.href} className="inline-flex items-center gap-1 font-heading text-base text-text-primary underline-offset-4 hover:underline">
                              {f.link.label}
                              <Icon name="arrow-dark" size={20} />
                            </Link>
                            <span className="flex items-center gap-2 font-body text-sm text-text-secondary">
                              {voted[f.id] ? (
                                <span className="animate-[fade-in_300ms_ease-out] text-[#10654d]">Thanks for the feedback</span>
                              ) : (
                                <>
                                  Was this helpful?
                                  {(["yes", "no"] as const).map((v) => (
                                    <button
                                      key={v}
                                      type="button"
                                      onClick={() => {
                                        setVoted((m) => ({ ...m, [f.id]: v }));
                                        if (v === "no") setChat("ai");
                                      }}
                                      className="rounded-full border border-[rgb(166_162_158/0.82)] bg-white px-3 py-1 font-heading text-sm capitalize transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)] hover:text-text-primary"
                                    >
                                      {v}
                                    </button>
                                  ))}
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {newTicket && (
        <TicketDialog
          heading="New ticket"
          submit="Create ticket"
          onClose={() => setNewTicket(false)}
          onSend={(t) => {
            addTicket(t);
            setNewTicket(false);
          }}
        />
      )}
      {emailing && (
        <TicketDialog
          heading="Email our team"
          submit="Send email"
          note="We’ll reply to jerome.jones@email.com within 24 hours, and you can follow it here in My tickets."
          onClose={() => setEmailing(false)}
          onSend={(t) => {
            addTicket(t);
            setEmailing(false);
          }}
        />
      )}
      {chat && <ChatDialog key={chat} mode={chat} onClose={() => setChat(null)} onHuman={() => setChat("agent")} />}
      {toast}
    </div>
  );
}

function ContactCard({
  icon,
  tint,
  label,
  status,
  cta,
  onClick,
  href,
  featured,
}: {
  icon: string;
  tint: string;
  label: string;
  status: React.ReactNode;
  cta: string;
  onClick?: () => void;
  href?: string;
  featured?: boolean;
}) {
  const btn = `${featured ? smallDarkBtn : smallBtn} min-w-[160px]`;
  return (
    <li
      className={`group/cc flex flex-col items-center gap-4 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav px-6 py-8 text-center ${cardLift}`}
    >
      <span className={`flex size-14 items-center justify-center rounded-full ${tint}`}>
        <Svg name={icon} size={30} />
      </span>
      <div className="flex flex-col items-center gap-1">
        <h2 className="font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-7">{label}</h2>
        <p className="flex items-center gap-2 font-body text-sm leading-5 text-text-secondary">{status}</p>
      </div>
      {href ? (
        <a href={href} className={btn} aria-label={`Call us on ${cta}`}>
          {cta}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={btn}>
          {cta}
        </button>
      )}
    </li>
  );
}

function TicketRow({ t, open, onToggle, onReply, onResolve }: { t: Ticket; open: boolean; onToggle: () => void; onReply: (text: string) => void; onResolve: () => void }) {
  const [text, setText] = useState("");
  const first = t.thread[0].text;
  return (
    <li className="mx-6 border-b border-[rgb(181_170_159/0.35)] last:border-0 md:mx-8">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="group flex w-full items-start gap-4 py-6 text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-base leading-6 text-text-primary transition-colors group-hover:text-text-accent md:text-lg">{t.title}</span>
            <Chip tone={t.status === "resolved" ? "ok" : "warn"}>{t.status === "resolved" ? "Resolved" : t.status === "awaiting" ? "Awaiting reply" : "Open"}</Chip>
          </span>
          <span className="mt-0.5 font-body text-sm leading-5 text-text-secondary">
            Ticket #{t.id}
            {t.order ? ` · Order #${t.order}` : ""} · {t.status === "resolved" ? "Resolved" : "Updated"} {t.updated.toLowerCase()}
          </span>
          <span className={`mt-2 font-body text-sm leading-5 text-text-secondary ${open ? "" : "line-clamp-2"}`}>{first}</span>
        </span>
        <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-300 group-hover:bg-[rgb(237_209_170/0.28)] ${open ? "rotate-180" : ""}`}>
          <Svg name="chev" size={20} />
        </span>
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <div className="flex flex-col gap-3 pb-6">
            {t.thread.slice(1).map((m, i) => (
              <div key={i} className={`max-w-[560px] rounded-2xl px-4 py-3 ${m.from === "us" ? "self-start rounded-tl-sm bg-[rgb(216_212_203/0.31)]" : "self-end rounded-tr-sm bg-btn-primary text-text-inverse"}`}>
                <p className="font-body text-sm leading-5">{m.text}</p>
                <p className={`mt-1 font-body text-xs ${m.from === "us" ? "text-[#827367]" : "text-[rgb(255_252_244/0.6)]"}`}>
                  {m.from === "us" ? "Oaklen Care · " : ""}
                  {m.at}
                </p>
              </div>
            ))}
            {t.status !== "resolved" && (
              <Composer
                id={`reply-${t.id}`}
                label={`Reply to ticket ${t.id}`}
                value={text}
                onChange={setText}
                onSend={() => {
                  onReply(text.trim());
                  setText("");
                }}
                placeholder="Add a reply…"
              />
            )}
            <button type="button" onClick={onResolve} className="self-start font-heading text-sm text-text-secondary underline-offset-4 hover:text-text-primary hover:underline">
              {t.status === "resolved" ? "Reopen ticket" : "Mark as resolved"}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

function TicketDialog({ heading, submit, note, onClose, onSend }: { heading: string; submit: string; note?: string; onClose: () => void; onSend: (t: { title: string; order?: string; text: string }) => void }) {
  const [subject, setSubject] = useState("");
  const [order, setOrder] = useState<string>("");
  const [text, setText] = useState("");
  const [tried, setTried] = useState(false);
  const errs = { subject: subject.trim().length < 4 ? "Add a short subject" : "", text: text.trim().length < 10 ? "Tell us a little more so we can help" : "" };
  return (
    <Dialog title={heading} onClose={onClose}>
      <form
        noValidate
        className="mt-5 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (errs.subject || errs.text) return focusFirstInvalid(e.currentTarget);
          onSend({ title: subject.trim(), order: order || undefined, text: text.trim() });
        }}
      >
        <TextField id="tk-subject" label="Subject" required autoFocus value={subject} onChange={setSubject} placeholder="e.g. Wrong colour delivered" error={tried && errs.subject ? errs.subject : undefined} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 flex items-center gap-1 font-heading text-base leading-6 tracking-[0.6px] text-border-input">
            Related order <span className="font-body text-[10px] leading-4 tracking-normal text-[#6d6561]">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {["", ...orders].map((o) => (
              <button
                key={o || "none"}
                type="button"
                aria-pressed={order === o}
                onClick={() => setOrder(o)}
                className={`h-9 rounded-full border px-4 font-body text-sm transition-[background-color,border-color,color,transform] duration-200 active:scale-95 ${order === o ? "border-btn-primary bg-btn-primary text-text-inverse" : "border-[rgb(166_162_158/0.82)] bg-white text-text-secondary hover:border-btn-primary"}`}
              >
                {o ? `#${o}` : "None"}
              </button>
            ))}
          </div>
        </fieldset>
        <TextArea id="tk-text" label="Message" required rows={4} min={10} max={1000} value={text} onChange={setText} placeholder="What happened, and how can we help?" error={tried && errs.text ? errs.text : undefined} />
        {note && <p className="font-body text-sm text-text-secondary">{note}</p>}
        <div className="dlg-actions flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            {submit}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

type Line = { from: "you" | "them"; text: string };

function ChatDialog({ mode, onClose, onHuman }: { mode: "agent" | "ai"; onClose: () => void; onHuman: () => void }) {
  const ai = mode === "ai";
  const [lines, setLines] = useState<Line[]>([
    { from: "them", text: ai ? "Hi Jerome, I’m Oaklen’s assistant. Ask me about delivery, returns, assembly, care or warranty." : "Hi Jerome, this is Mia from Oaklen Care. How can I help today?" },
  ]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const log = end.current?.parentElement;
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
  }, [lines, typing]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = (msg: string) => {
    const t = msg.trim();
    if (!t) return;
    setLines((l) => [...l, { from: "you", text: t }]);
    setText("");
    setTyping(true);
    const hit = aiAnswers.find(([re]) => re.test(t));
    const reply = ai
      ? hit
        ? hit[1]
        : "I don’t have a quick answer for that one. You can chat with our team, they usually reply in about 2 minutes."
      : "Thanks, I’m looking into that now. Could you share your order number so I can check the details?";
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setLines((l) => [...l, { from: "them", text: reply }]);
    }, 1100);
  };

  return (
    <Dialog title={ai ? "AI assistant" : "Live chat"} onClose={onClose}>
      <p className="mt-1 flex items-center gap-2 font-body text-sm text-text-secondary">
        <span className="size-2 rounded-full bg-[#5aa17d]" />
        {ai ? "Instant answers, 24/7" : "Mia is online · avg 2 min reply"}
      </p>
      <div className="mt-4 flex h-[min(46dvh,360px)] flex-col gap-3 overflow-y-auto rounded-xl bg-[rgb(216_212_203/0.2)] p-4" role="log" aria-live="polite">
        {lines.map((l, i) => (
          <p
            key={i}
            className={`max-w-[85%] animate-[fade-in_250ms_ease-out] rounded-2xl px-4 py-2.5 font-body text-sm leading-5 ${l.from === "you" ? "self-end rounded-tr-sm bg-btn-primary text-text-inverse" : "self-start rounded-tl-sm bg-white text-text-primary shadow-[0_1px_2px_rgb(47_39_34/0.08)]"}`}
          >
            {l.text}
          </p>
        ))}
        {typing && (
          <span className="flex gap-1 self-start rounded-2xl rounded-tl-sm bg-white px-4 py-3" aria-label="Typing">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-bounce rounded-full bg-[#827367]" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </span>
        )}
        <div ref={end} />
      </div>
      {ai && lines.length === 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {["How long does delivery take?", "How do returns work?", "Is assembly included?"].map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-[rgb(166_162_158/0.82)] bg-white px-3 py-1.5 font-body text-sm text-text-secondary transition-colors hover:border-btn-primary hover:text-text-primary">
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="mt-3">
        <Composer id="chat-input" label="Message" autoFocus value={text} onChange={setText} onSend={() => send(text)} placeholder={ai ? "Ask a question…" : "Type a message…"} />
      </div>
      {ai && (
        <button type="button" onClick={onHuman} className="mt-3 font-heading text-sm text-text-secondary underline-offset-4 hover:text-text-primary hover:underline">
          Talk to a person instead
        </button>
      )}
    </Dialog>
  );
}
