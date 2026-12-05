"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { Chip, DashCard, Row, Rows, smallBtn } from "./cardKit";
import { AccountPageHead, Dialog, ghostBtn, pagePad, primaryBtn, Toggle, useToast } from "./accountKit";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_manage emails" (desktop 1920, tablet 1200, mobile 390): the addresses card
// (primary, secondary, pending) with Add email, and the email preferences card with toggles.

type Email = { id: number; address: string; status: "primary" | "secondary" | "pending" };

const mask = (e: string) => {
  const [user, domain] = e.split("@");
  return `${user[0]}${"•".repeat(Math.max(3, user.length - 1))}@${domain}`;
};

const start: Email[] = [
  { id: 1, address: "jeromejones@gmail.com", status: "primary" },
  { id: 2, address: "jerome@work.com", status: "secondary" },
  { id: 3, address: "jeromejones@icloud.com", status: "pending" },
];

export function EmailsView() {
  const [emails, setEmails] = useState(start);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Email | null>(null);
  const [resent, setResent] = useState<Set<number>>(() => new Set());
  const [prefs, setPrefs] = useState({ twoFactor: true, marketing: true, alerts: true });
  const { say, toast } = useToast();

  const setPrimary = (id: number) => {
    setEmails((l) =>
      l
        .map((e) => (e.id === id ? { ...e, status: "primary" as const } : e.status === "primary" ? { ...e, status: "secondary" as const } : e))
        .sort((a, b) => ["primary", "secondary", "pending"].indexOf(a.status) - ["primary", "secondary", "pending"].indexOf(b.status)),
    );
    say("Primary email updated");
  };

  const resend = (e: Email) => {
    setResent((s) => new Set(s).add(e.id));
    say(`Verification email sent to ${mask(e.address)}`);
  };

  return (
    <div className={pagePad}>
      <AccountPageHead crumb="Manage emails" title="Manage emails" sub="Add, remove, or change your email addresses." />

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Addresses */}
        <DashCard
          id="em-addresses"
          icon="em-mail"
          title="Email addresses"
          sub="Your primary email is used to sign in and for receipts."
          action={
            <button type="button" onClick={() => setAdding(true)} className={`${smallBtn} group`}>
              <Icon name="em-plus" size={18} tint="currentColor" className="transition-transform duration-300 group-hover:rotate-90" />
              Add email
            </button>
          }
        >
          <Rows>
            {emails.map((e) => (
              <Row
                key={e.id}
                stack={e.status === "secondary"}
                title={
                  <span className="truncate" title={e.address}>
                    {mask(e.address)}
                  </span>
                }
                chip={
                  e.status === "primary" ? (
                    <Chip tone="ok">Primary</Chip>
                  ) : e.status === "pending" ? (
                    <Chip tone="warn">Pending</Chip>
                  ) : (
                    <Chip>Verified</Chip>
                  )
                }
                desc={
                  e.status === "pending" ? (
                    <>
                      Check your inbox to confirm.{" "}
                      <button
                        type="button"
                        onClick={() => resend(e)}
                        disabled={resent.has(e.id)}
                        className="text-text-primary underline underline-offset-2 hover:no-underline disabled:text-text-secondary disabled:no-underline"
                      >
                        {resent.has(e.id) ? "Sent, it can take a minute" : "Resend email"}
                      </button>
                    </>
                  ) : e.status === "primary" ? (
                    "Used for sign-in and receipts"
                  ) : (
                    "Backup for sign-in codes"
                  )
                }
                right={
                  e.status !== "primary" && (
                    <>
                      {e.status === "secondary" && (
                        <button type="button" onClick={() => setPrimary(e.id)} className={smallBtn}>
                          Make primary
                        </button>
                      )}
                      <button type="button" onClick={() => setRemoving(e)} className={`${smallBtn} hover:border-[#df3c3c] hover:text-[#b42828]`}>
                        Remove
                      </button>
                    </>
                  )
                }
              />
            ))}
          </Rows>
        </DashCard>

        {/* Preferences */}
        <DashCard id="em-prefs" icon="dash-bell" title="Email preferences" sub="Choose what we send you. Security emails can’t be turned off.">
          <Rows>
            {(
              [
                ["twoFactor", "Two-factor codes", "Always sent to your primary email"],
                ["marketing", "Marketing emails", "New collections, offers and design stories"],
                ["alerts", "Account security alerts", "Sign-in activity and password changes"],
              ] as const
            ).map(([k, title, desc]) => (
              <Row
                key={k}
                title={title}
                desc={desc}
                right={
                  <Toggle
                    on={prefs[k]}
                    label={title}
                    onChange={(v) => {
                      setPrefs((p) => ({ ...p, [k]: v }));
                      say(`${title} ${v ? "on" : "off"}`);
                    }}
                  />
                }
              />
            ))}
          </Rows>
        </DashCard>
      </div>

      {adding && (
        <AddEmailDialog
          existing={emails.map((e) => e.address)}
          onClose={() => setAdding(false)}
          onAdd={(address) => {
            setEmails((l) => [...l, { id: Date.now(), address, status: "pending" }]);
            setAdding(false);
            say(`Verification email sent to ${mask(address)}`);
          }}
        />
      )}

      {removing && (
        <Dialog
          title="Remove this email?"
          onClose={() => setRemoving(null)}
          icon={
            <span className="flex size-12 items-center justify-center rounded-xl bg-[rgb(255_234_234/0.56)]">
              <Icon name="acc-trash" size={24} />
            </span>
          }
        >
          <p className="mt-2 font-body text-base text-text-secondary">
            <strong className="font-medium text-text-primary">{mask(removing.address)}</strong> won&rsquo;t receive receipts or sign-in codes anymore. You can add it again later.
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setRemoving(null)} className={`${ghostBtn} h-12`}>
              Keep it
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                setEmails((l) => l.filter((x) => x.id !== removing.id));
                say("Email removed");
                setRemoving(null);
              }}
              className={btn("destructive", "md")}
            >
              Remove email
            </button>
          </div>
        </Dialog>
      )}

      {toast}
    </div>
  );
}


function AddEmailDialog({ existing, onClose, onAdd }: { existing: string[]; onClose: () => void; onAdd: (e: string) => void }) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const v = value.trim().toLowerCase();
  const error = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
    ? "Enter an email like name@example.com"
    : existing.includes(v)
      ? "That email is already on your account"
      : null;
  return (
    <Dialog title="Add an email" onClose={onClose}>
      <p className="mt-2 font-body text-base text-text-secondary">We&rsquo;ll send a link to confirm it&rsquo;s yours.</p>
      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (!error) onAdd(v);
        }}
        noValidate
      >
        <TextField
          size="md"
          id="em-new"
          label="Email address"
          type="email"
          autoFocus
          autoComplete="email"
          leftIcon="em-mail"
          value={value}
          onChange={setValue}
          onBlur={() => value && setTouched(true)}
          placeholder="name@example.com"
          error={touched && error ? error : undefined}
          matched={!!value && !error}
        />
        <div className="dlg-actions mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
            Cancel
          </button>
          <button type="submit" className={primaryBtn}>
            Send verification
          </button>
        </div>
      </form>
    </Dialog>
  );
}
