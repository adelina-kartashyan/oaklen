"use client";

import Link from "next/link";
import { useState } from "react";
import { Select } from "@/components/ui/Select";
import { AccountPageHead, Dialog, ghostBtn, pagePad, primaryBtn, Toggle, useToast } from "./accountKit";
import { Chip, DashCard, Row, Rows, smallBtn } from "./cardKit";

// Settings under Support: shop preferences, notifications, privacy, display and your data.
// Every card follows the shared card pattern; switches save straight away and confirm with a toast.

type Key =
  | "orderEmail"
  | "orderSms"
  | "push"
  | "priceDrops"
  | "offers"
  | "recommend"
  | "recent"
  | "usage"
  | "motion"
  | "underline";

const groups: { id: string; icon: string; title: string; sub: string; rows: { k: Key; title: string; desc: string }[] }[] = [
  {
    id: "st-notify",
    icon: "dash-bell",
    title: "Notifications",
    sub: "Choose how we keep you posted about orders and saved items.",
    rows: [
      { k: "orderEmail", title: "Order and delivery updates by email", desc: "Confirmations, dispatch and delivery slots" },
      { k: "orderSms", title: "Delivery texts", desc: "A text on the day, with your delivery window" },
      { k: "push", title: "Browser notifications", desc: "Pop-up alerts while Oaklen is open" },
      { k: "priceDrops", title: "Price drops on saved items", desc: "When something on your wishlist goes on sale" },
      { k: "offers", title: "Offers and new collections", desc: "At most two emails a month" },
    ],
  },
  {
    id: "st-privacy",
    icon: "pw-shield",
    title: "Privacy",
    sub: "Control what we use to tailor the shop to you.",
    rows: [
      { k: "recommend", title: "Personalised recommendations", desc: "Suggestions based on what you browse and buy" },
      { k: "recent", title: "Remember recently viewed", desc: "Keep a short list of pieces you looked at" },
      { k: "usage", title: "Share anonymous usage data", desc: "Helps us improve the site. Never sold." },
    ],
  },
  {
    id: "st-display",
    icon: "dash-eye",
    title: "Display and accessibility",
    sub: "Make the site comfortable to use.",
    rows: [
      { k: "motion", title: "Reduce motion", desc: "Fewer animations and no parallax" },
      { k: "underline", title: "Always underline links", desc: "Easier to spot links in text" },
    ],
  },
];

const start: Record<Key, boolean> = {
  orderEmail: true,
  orderSms: true,
  push: false,
  priceDrops: true,
  offers: false,
  recommend: true,
  recent: true,
  usage: false,
  motion: false,
  underline: false,
};

export function SettingsView() {
  const [on, setOn] = useState(start);
  const [prefs, setPrefs] = useState({ language: "English (US)", region: "United States", currency: "USD ($)", units: "Inches" });
  const [deleting, setDeleting] = useState(false);
  const { say, toast } = useToast();

  const flip = (k: Key, title: string, v: boolean) => {
    setOn((s) => ({ ...s, [k]: v }));
    say(`${title} ${v ? "on" : "off"}`);
  };
  const pick = (k: keyof typeof prefs, label: string) => (v: string) => {
    setPrefs((p) => ({ ...p, [k]: v }));
    say(`${label} set to ${v}`);
  };

  return (
    <div className={pagePad}>
      <AccountPageHead trail={["Help", "Support"]} crumb="Settings" title="Settings" sub="Shop preferences, notifications and privacy in one place." />

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        <DashCard id="st-prefs" icon="acc-globe" title="Shop preferences" sub="Used for prices, sizes and delivery estimates.">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <Select label="Language" value={prefs.language} onChange={pick("language", "Language")} options={["English (US)", "English (UK)", "Français", "Deutsch", "Español"]} />
            <Select label="Country or region" flags value={prefs.region} onChange={pick("region", "Region")} options={["United States", "Canada", "United Kingdom", "Germany", "France"]} />
            <Select label="Currency" value={prefs.currency} onChange={pick("currency", "Currency")} options={["USD ($)", "CAD ($)", "GBP (£)", "EUR (€)"]} />
            <Select label="Measurements" value={prefs.units} onChange={pick("units", "Measurements")} options={["Inches", "Centimetres"]} />
          </div>
        </DashCard>

        {groups.map((g) => {
          const count = g.rows.filter((r) => on[r.k]).length;
          return (
            <DashCard
              key={g.id}
              id={g.id}
              icon={g.icon}
              title={g.title}
              sub={g.sub}
              action={<Chip tone={count ? "ok" : "muted"}>{count} of {g.rows.length} on</Chip>}
            >
              <Rows>
                {g.rows.map((r) => (
                  <Row key={r.k} title={r.title} desc={r.desc} right={<Toggle on={on[r.k]} label={r.title} onChange={(v) => flip(r.k, r.title, v)} />} />
                ))}
              </Rows>
              {g.id === "st-notify" && (
                <p className="mt-5 font-body text-sm leading-5 text-text-secondary">
                  Choose which address these go to in{" "}
                  <Link href="/account/emails" className="font-medium text-text-accent underline underline-offset-2 hover:text-text-primary">
                    Manage emails
                  </Link>
                  .
                </p>
              )}
            </DashCard>
          );
        })}

        <DashCard id="st-data" icon="dash-settings" title="Your data" sub="Take a copy of your information, or close your account.">
          <Rows>
            <Row
              title="Download your data"
              desc="Orders, addresses, reviews and preferences as a file"
              right={
                <button type="button" className={smallBtn} onClick={() => say("We’ll email you a download link within 24 hours")}>
                  Request copy
                </button>
              }
            />
            <Row
              title="Delete account"
              desc="Removes your account and saved items. Open orders still arrive."
              right={
                <button type="button" className={`${smallBtn} !text-[#b42828]`} onClick={() => setDeleting(true)}>
                  Delete
                </button>
              }
            />
          </Rows>
        </DashCard>
      </div>

      {deleting && (
        <Dialog title="Delete your account?" onClose={() => setDeleting(false)} narrow>
          <p className="font-body text-base leading-6 text-text-secondary">
            Your saved items, addresses and reviews will be removed. Orders already on their way will still be delivered. This can’t be undone.
          </p>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className={ghostBtn} onClick={() => setDeleting(false)}>
              Keep account
            </button>
            <button
              type="button"
              className={`${primaryBtn} bg-[#b42828]`}
              onClick={() => {
                setDeleting(false);
                say("This is a prototype, so nothing was deleted");
              }}
            >
              Delete account
            </button>
          </div>
        </Dialog>
      )}
      {toast}
    </div>
  );
}
