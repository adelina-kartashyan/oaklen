"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/account/Avatar";
import { Icon } from "@/components/ui/Icon";
import { Composer } from "@/components/ui/TextField";

/*
 * "Chat with us" window.
 *
 * Built around how people actually reach out:
 *  - Topics are ordered by how often they're asked (share of last month's chats), so most people
 *    get to an answer in one tap instead of typing. The page you're on adds a matching topic first.
 *  - Every answer ends with the next step as a link, and a person is always one tap away.
 *  - Not everyone wants to chat: phone and email are always visible, with opening hours.
 *
 * Accessibility:
 *  - A labelled dialog. Focus goes to the message box when it opens, Escape closes it and focus
 *    returns to the Chat button. On phones it fills the screen and keeps focus inside.
 *  - Messages are a live log, so screen readers read each new reply once; "Mara is typing" is a
 *    polite status. Each message says who wrote it.
 *  - A "Larger text" switch inside the chat, 44px targets, visible focus, motion only when allowed.
 */

type Msg = { id: number; from: "agent" | "me"; text: string; link?: { label: string; href: string } };

const topics = [
  { key: "order", label: "Where’s my order?", share: 38 },
  { key: "delivery", label: "Change my delivery date", share: 21 },
  { key: "returns", label: "Returns and refunds", share: 17 },
  { key: "fit", label: "Sizes and room fit", share: 14 },
  { key: "person", label: "Talk to a person", share: 10 },
];

const answers: Record<string, Msg["link"] & { text: string }> = {
  order: { text: "I can help with that. Your Soren sofa is out for delivery on Thursday between 9 am and 1 pm. You can follow it live on the map.", label: "Track my order", href: "/account/tracking" },
  delivery: { text: "You can move a delivery up to 48 hours before the slot. Pick a new day from your order and we’ll confirm by email.", label: "Open my orders", href: "/account/orders" },
  returns: { text: "Returns are free for 30 days. Start one from your account and print the label or show the QR code at drop-off.", label: "Start a return", href: "/account/returns" },
  fit: { text: "Every product page lists the exact measurements, and the room planner shows how a piece fits your space. Want me to check a doorway width for you?", label: "Open the room planner", href: "/shop" },
  product: { text: "Happy to help with this piece. It’s 32 inches wide and 30 deep, and the cover is removable and washable. What would you like to know?", label: "See all details", href: "#details" },
  person: { text: "Connecting you with someone from our team. Mara usually replies within 2 minutes. You can keep browsing; this chat stays open.", label: "", href: "" },
  other: { text: "Thanks! A member of our team will reply here in about 2 minutes. If it’s urgent, you can also call us.", label: "", href: "" },
};

function guess(text: string) {
  const t = text.toLowerCase();
  if (/(where|track|order|arriv|deliver(y|ed)? status)/.test(t)) return "order";
  if (/(date|resched|move|slot)/.test(t)) return "delivery";
  if (/(return|refund|exchange)/.test(t)) return "returns";
  if (/(size|fit|measure|dimension|room)/.test(t)) return "fit";
  if (/(person|human|agent|someone)/.test(t)) return "person";
  return "other";
}

/** The footer's "Chat with us" button and the chat window it opens. */
export function ChatLauncher({ className, label = "Chat with us", icon = true }: { className: string; label?: string; icon?: boolean }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={btn} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={className}>
        {icon && <Icon name="message" size={28} />}
        {label}
      </button>
      {open && (
        <ChatPanel
          onClose={() => {
            setOpen(false);
            btn.current?.focus();
          }}
        />
      )}
    </>
  );
}

function ChatPanel({ onClose }: { onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, from: "agent", text: "Hi, I’m Mara from Oaklen. Pick a topic below or type your question." },
  ]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [large, setLarge] = useState(false);
  const [onProduct, setOnProduct] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const inputId = useId();
  const n = useRef(1);

  useEffect(() => {
    setOnProduct(/product/.test(window.location.pathname));
    try {
      setLarge(localStorage.getItem("oaklen:chat-large") === "1");
    } catch {}
    document.getElementById(inputId)?.focus();
  }, [inputId]);

  useEffect(() => {
    try {
      localStorage.setItem("oaklen:chat-large", large ? "1" : "0");
    } catch {}
  }, [large]);

  // Escape closes; on phones (full screen) Tab stays inside the chat.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab" && window.innerWidth < 640 && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),textarea")];
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);

  useEffect(() => {
    const el = log.current;
    // Start at the top so the greeting and topics are seen first; follow new messages after that.
    if (!el || (msgs.length === 1 && !typing)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [msgs, typing]);

  const ask = (text: string, key = guess(text)) => {
    setMsgs((m) => [...m, { id: n.current++, from: "me", text }]);
    setTyping(true);
    window.setTimeout(() => {
      const a = answers[key];
      setTyping(false);
      setMsgs((m) => [...m, { id: n.current++, from: "agent", text: a.text, link: a.label ? { label: a.label, href: a.href } : undefined }]);
    }, 1100);
  };

  const list = onProduct ? [{ key: "product", label: "Questions about this piece", share: 0 }, ...topics] : topics;
  const started = msgs.length > 1;
  const body = large ? "text-lg leading-7" : "text-[15px] leading-6";

  return (
    <div
      ref={box}
      role="dialog"
      aria-labelledby={titleId}
      aria-modal="false"
      className="fixed inset-0 z-[60] flex flex-col bg-nav sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(680px,calc(100dvh-48px))] sm:w-[400px] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-[rgb(181_170_159/0.45)] sm:shadow-[0_24px_60px_rgb(47_39_34/0.22)] motion-safe:animate-[menu-pop_320ms_cubic-bezier(0.34,1.4,0.64,1)] sm:origin-bottom-right"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[rgb(181_170_159/0.35)] px-4 py-3 sm:px-5">
        <span className="relative">
          <Avatar name="Mara Lind" size={44} />
          <span aria-hidden="true" className="absolute right-0 bottom-0 size-3 rounded-full bg-[#2f9e6e] ring-2 ring-nav" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="font-heading text-lg leading-6 text-text-primary">
            Chat with Oaklen
          </h2>
          <p className="font-body text-[13px] leading-5 text-text-secondary">Mara and 2 others online · replies in about 2 min</p>
        </div>
        <button
          type="button"
          aria-pressed={large}
          onClick={() => setLarge((v) => !v)}
          className={`flex size-11 items-center justify-center rounded-full font-heading transition-colors ${large ? "bg-[rgb(237_209_170/0.5)]" : "hover:bg-[rgb(237_209_170/0.3)]"}`}
        >
          <span aria-hidden="true" className="text-sm">A</span>
          <span aria-hidden="true" className="text-lg">A</span>
          <span className="sr-only">Larger text</span>
        </button>
        <button type="button" onClick={onClose} className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-[rgb(237_209_170/0.3)]">
          <Icon name="x" size={22} />
          <span className="sr-only">Close chat</span>
        </button>
      </div>

      {/* Conversation */}
      <div ref={log} role="log" aria-live="polite" aria-label="Conversation" className="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
        <ol className="flex flex-col gap-3">
          {msgs.map((m) => (
            <li key={m.id} className={`flex flex-col gap-1.5 ${m.from === "me" ? "items-end" : "items-start"} motion-safe:animate-[rise-in_300ms_ease-out_both]`}>
              <span className="sr-only">{m.from === "me" ? "You said:" : "Mara said:"}</span>
              <p
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 font-body ${body} ${
                  m.from === "me" ? "rounded-br-md bg-btn-primary text-text-inverse" : "rounded-bl-md bg-[rgb(121_114_103/0.07)] text-text-primary"
                }`}
              >
                {m.text}
              </p>
              {m.link && (
                <Link
                  href={m.link.href}
                  onClick={onClose}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[rgb(181_170_159/0.55)] bg-white px-4 font-heading text-sm text-text-primary transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
                >
                  {m.link.label}
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </li>
          ))}
        </ol>

        {typing && (
          <div className="mt-3 flex items-center gap-2">
            <span className="flex h-9 items-center gap-1 rounded-2xl rounded-bl-md bg-[rgb(121_114_103/0.07)] px-4" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-pulse" style={{ animationDelay: `${i * 160}ms` }} />
              ))}
            </span>
          </div>
        )}
        <p role="status" className="sr-only">
          {typing ? "Mara is typing" : ""}
        </p>

        {!started && (
          <section aria-labelledby={`${titleId}-topics`} className="mt-6">
            <h3 id={`${titleId}-topics`} className="font-body text-[13px] font-medium text-text-secondary">
              {onProduct ? "Based on this page and what people ask most" : "What people ask us most"}
            </h3>
            <ul className="mt-3 flex flex-col gap-2">
              {list.map((t) => (
                <li key={t.key}>
                  <button
                    type="button"
                    onClick={() => ask(t.label, t.key)}
                    className="group flex min-h-12 w-full items-center gap-3 rounded-2xl border border-[rgb(181_170_159/0.45)] bg-white px-4 py-2.5 text-left transition-colors hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className={`block font-body font-medium text-text-primary ${large ? "text-lg" : "text-[15px]"}`}>{t.label}</span>
                      {t.share > 0 ? (
                        <span className="mt-1.5 flex items-center gap-2">
                          <span aria-hidden="true" className="h-1 w-24 overflow-hidden rounded-full bg-[rgb(121_114_103/0.1)]">
                            <span className="block h-full rounded-full bg-[#d29d47]" style={{ width: `${t.share * 2.4}%` }} />
                          </span>
                          <span className="font-body text-xs text-text-secondary">{t.share}% of chats</span>
                        </span>
                      ) : (
                        <span className="mt-0.5 block font-body text-xs text-text-secondary">Measurements, fabric and care for this piece</span>
                      )}
                    </span>
                    <Icon name="chevron-right" size={20} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-6 rounded-2xl bg-[rgb(121_114_103/0.05)] px-4 py-3">
          <p className="font-body text-[13px] font-medium text-text-primary">Prefer not to chat?</p>
          <p className="mt-1 font-body text-[13px] leading-5 text-text-secondary">
            Call{" "}
            <a href="tel:+15552148830" className="link-draw font-medium text-text-primary">
              +1 (555) 214-8830
            </a>{" "}
            or email{" "}
            <a href="mailto:help@oaklen.com" className="link-draw font-medium text-text-primary">
              help@oaklen.com
            </a>
            . Mon to Sat, 9 am to 6 pm.
          </p>
        </div>
      </div>

      {/* Message box */}
      <div className="border-t border-[rgb(181_170_159/0.35)] px-4 pt-3 pb-4 sm:px-5">
        <Composer
          id={inputId}
          label="Message Oaklen"
          value={draft}
          onChange={setDraft}
          placeholder="Type your question"
          onSend={() => {
            ask(draft.trim());
            setDraft("");
          }}
        />
        <p className="mt-2 font-body text-xs text-text-secondary">Enter to send · Shift+Enter for a new line · Esc to close</p>
      </div>
    </div>
  );
}
