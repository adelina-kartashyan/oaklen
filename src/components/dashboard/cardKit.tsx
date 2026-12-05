"use client";

import { Icon } from "@/components/ui/Icon";
import { btn } from "@/components/ui/buttons";

// One card pattern for every dashboard page, so data reads the same everywhere:
//   header   icon tile · title · one line of context · optional action on the right (no divider)
//   body     label/value pairs (small grey label, larger dark value), status chips for state
//   rows     dividers only between repeating rows, never under the header
//   actions  one dark primary action, the rest outline; bottom-right on desktop, full width on phones
// Small buttons (40px) are text only: icons are hidden on them and kept for the big 48–56px buttons.
// Spacing: 24px padding on phones, 32px from tablet up, 20px between pairs, 24px between groups.

export const cardShell = "rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav p-6 md:p-8";

/** Cards you act on (addresses, contact options) lift a little with a soft shadow on hover. */
export const cardLift =
  "transition-[box-shadow,transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-[rgb(181_170_159/0.55)] hover:shadow-[0_14px_36px_rgb(47_39_34/0.08)] motion-reduce:hover:translate-y-0";

export function DashCard({
  id,
  icon,
  title,
  sub,
  action,
  children,
  className = "",
}: {
  id: string;
  icon?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={`${cardShell} ${className}`}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        {icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[rgb(121_114_103/0.08)]">
            <Icon name={icon} size={22} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 id={id} className="font-heading text-lg leading-6 text-text-primary md:text-xl md:leading-7">
            {title}
          </h2>
          {sub && <div className="mt-0.5 font-body text-sm leading-5 text-text-secondary">{sub}</div>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2 max-sm:has-[button,a]:basis-full max-sm:[&>a]:flex-1 max-sm:[&>button]:flex-1">{action}</div>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}

/** Label above value. Values always outrank labels. */
export function DataPair({ label, children, chip }: { label: string; children: React.ReactNode; chip?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="font-body text-sm leading-5 text-text-secondary">{label}</dt>
      <dd className="mt-1 flex flex-wrap items-center gap-2 font-body text-base leading-6 text-text-primary">
        <span className="min-w-0 break-words">{children}</span>
        {chip}
      </dd>
    </div>
  );
}

export function DataGrid({ children, cols = 2 }: { children: React.ReactNode; cols?: 2 | 3 }) {
  return <dl className={`grid grid-cols-1 gap-x-6 md:gap-x-8 gap-y-5 ${cols === 3 ? "grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>{children}</dl>;
}

type Tone = "ok" | "warn" | "bad" | "info" | "muted";
const tones: Record<Tone, string> = {
  ok: "bg-[rgb(185_228_198/0.35)] text-[#10654d]",
  warn: "bg-[rgb(255_231_163/0.5)] text-[#935031]",
  bad: "bg-[rgb(255_217_217/0.6)] text-[#b42828]",
  info: "bg-[rgb(218_233_244/0.7)] text-[#1f6fae]",
  muted: "bg-[rgb(121_114_103/0.1)] text-text-secondary",
};
export function Chip({ tone = "muted", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex h-7 shrink-0 items-center gap-2 rounded-full px-3 font-body text-sm leading-none font-medium ${tones[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

/** Repeating rows inside a card (settings, emails, devices). Lines sit only between rows. */
export function Rows({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-[rgb(181_170_159/0.35)]">{children}</ul>;
}
export function Row({
  title,
  desc,
  right,
  chip,
  lead,
  className = "",
  stack,
}: {
  title: React.ReactNode;
  desc?: React.ReactNode;
  right?: React.ReactNode;
  chip?: React.ReactNode;
  /** Icon name (shown in a 40px tile) or any node, before the text. */
  lead?: string | React.ReactNode;
  className?: string;
  /** Put the actions on their own full-width line on phones (for two or more buttons). */
  stack?: boolean;
}) {
  return (
    <li className={`flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0 ${className}`}>
      {lead &&
        (typeof lead === "string" ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[rgb(121_114_103/0.08)]">
            <Icon name={lead} size={22} />
          </span>
        ) : (
          lead
        ))}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-body text-base leading-6 text-text-primary">
          {title}
          {chip}
        </p>
        {desc && <p className="mt-0.5 font-body text-sm leading-5 text-text-secondary">{desc}</p>}
      </div>
      {right && <div className={`flex shrink-0 items-center gap-2 ${stack ? "max-sm:basis-full max-sm:[&>*]:flex-1" : ""}`}>{right}</div>}
    </li>
  );
}

/** A quiet note inside a card (privacy, tips). */
const noteTones = {
  muted: "bg-[rgb(121_114_103/0.06)] text-text-secondary",
  info: "bg-[rgb(218_233_244/0.55)] text-[#1f5f93]",
  warn: "bg-[rgb(255_231_163/0.38)] text-[#7a4127]",
};
export function CardNote({ icon, children, tone = "muted" }: { icon?: string; children: React.ReactNode; tone?: keyof typeof noteTones }) {
  return (
    <p className={`flex items-start gap-2 rounded-xl px-4 py-3 font-body text-sm leading-5 ${noteTones[tone]}`}>
      {icon && <Icon name={icon} size={18} className="mt-px shrink-0" />}
      <span>{children}</span>
    </p>
  );
}

/** Card footer actions: primary last in the DOM order on desktop (right), first on phones (top). */
export function CardActions({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end ${className}`}>{children}</div>;
}

/** Small dark action, for the one thing a row asks you to do (Connect, Verify). */
export const smallDarkBtn = btn("primary", "sm");

/** Small outline action for card headers and rows (40px). */
export const smallBtn = btn("secondary", "sm");
