"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextField, focusFirstInvalid } from "@/components/ui/TextField";
import { AccountPageHead, Dialog, ghostBtn, pagePad, primaryBtn, Spinner, Toggle, useToast } from "./accountKit";
import { CardActions, Chip, DashCard, DataGrid, DataPair, Row, Rows, smallBtn } from "./cardKit";

// Figma "User dashboard_Change password" (desktop 1920, tablet 1200, mobile 390): update password
// form, two-factor authentication settings, and the forgot-password reset link.

const rules = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "Upper and lower case letters", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: "A number", test: (p: string) => /\d/.test(p) },
  { label: "A symbol, like ! or #", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];
const strength = [
  { label: "Too weak", color: "#df3c3c" },
  { label: "Weak", color: "#df3c3c" },
  { label: "Fair", color: "#c68c6d" },
  { label: "Good", color: "#5aa17d" },
  { label: "Strong", color: "#10654d" },
];

// No 0/O or 1/I so the codes are easy to copy by hand.
const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const makeCodes = () =>
  Array.from({ length: 8 }, () => {
    const chunk = () => Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join("");
    return `${chunk()}-${chunk()}`;
  });

export function PasswordView() {
  const { say, toast } = useToast();
  return (
    <div className={pagePad}>
      <AccountPageHead crumb="Change password" title="Change password" sub="Keep your account secure with a strong, unique password." />
      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        <UpdatePassword say={say} />
        <TwoFactor say={say} />
        <ForgotPassword say={say} />
      </div>
      {toast}
    </div>
  );
}

function UpdatePassword({ say }: { say: (m: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [changed, setChanged] = useState("Aug 14, 2026");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);

  const passed = rules.filter((r) => r.test(next)).length;
  const errors = {
    current: !current ? "Enter your current password" : undefined,
    next: !next
      ? "Choose a new password"
      : !rules[0].test(next) || passed < 3
        ? "Make it stronger: meet at least 3 of the rules below, including 8+ characters"
        : next === current
          ? "Your new password must be different from the current one"
          : undefined,
    confirm: !confirm ? "Type your new password again" : confirm !== next ? "Passwords don't match" : undefined,
  };
  const valid = !errors.current && !errors.next && !errors.confirm;

  const close = () => {
    setCurrent("");
    setNext("");
    setConfirm("");
    setTried(false);
    setEditing(false);
  };

  return (
    <DashCard
      id="pw-update"
      icon="pw-lock"
      title="Password"
      sub={editing ? "Choose a strong password you don’t use anywhere else." : "Use it to sign in on any device."}
      action={
        !editing && (
          <button type="button" onClick={() => setEditing(true)} className={smallBtn} aria-controls="pw-form" aria-expanded={false}>
            Change password
          </button>
        )
      }
    >
      {!editing ? (
        <DataGrid cols={3}>
          <DataPair label="Password">
            <span className="tracking-[3px]">••••••••••</span>
          </DataPair>
          <DataPair label="Last changed">{changed}</DataPair>
          <DataPair label="Strength">
            <Chip tone="ok">Strong</Chip>
          </DataPair>
        </DataGrid>
      ) : (
        <form
          id="pw-form"
          noValidate
          className="animate-[fade-in_250ms_ease-out]"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!valid) return focusFirstInvalid(e.currentTarget);
            setSaving(true);
            window.setTimeout(() => {
              setSaving(false);
              setChanged("Just now");
              close();
              say("Password updated");
            }, 900);
          }}
        >
          <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
            <div className="md:col-span-2 md:max-w-[calc(50%-16px)]">
              <TextField
                label="Current password"
                type="password"
                value={current}
                onChange={setCurrent}
                placeholder="Enter current password"
                leftIcon="pw-lock-input"
                autoComplete="current-password"
                autoFocus
                error={tried ? errors.current : undefined}
              />
            </div>
            <TextField
              label="New password"
              type="password"
              value={next}
              onChange={setNext}
              placeholder="Create a new password"
              leftIcon="pw-lock-input"
              autoComplete="new-password"
              error={tried ? errors.next : undefined}
            />
            <TextField
              label="Confirm new password"
              type="password"
              value={confirm}
              onChange={setConfirm}
              placeholder="Type it again"
              leftIcon="pw-lock-input"
              autoComplete="new-password"
              error={tried ? errors.confirm : undefined}
              success={!!confirm && confirm === next && !errors.next ? "Passwords match" : undefined}
            />
          </div>
          <div className="mt-5 rounded-xl bg-[rgb(121_114_103/0.06)] p-4" aria-live="polite">
            <div className="flex items-center gap-3">
              <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 rounded-full transition-colors duration-300"
                    style={{ backgroundColor: next && passed >= i ? strength[passed].color : "rgb(216 212 203 / 0.8)" }}
                  />
                ))}
              </div>
              <span className="w-16 text-right font-body text-sm font-semibold" style={{ color: next ? strength[passed].color : "rgb(109 101 97)" }}>
                {next ? strength[passed].label : "Strength"}
              </span>
            </div>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {rules.map((r) => {
                const ok = r.test(next);
                return (
                  <li key={r.label} className={`flex items-center gap-2 font-body text-sm transition-colors ${ok ? "text-[#10654d]" : "text-text-secondary"}`}>
                    <span className={`flex size-4 shrink-0 items-center justify-center rounded-full transition-colors ${ok ? "bg-[#5aa17d]" : "border border-[rgb(166_162_158/0.82)]"}`}>
                      {ok && <Icon name="pw-check" size={12} />}
                    </span>
                    {r.label}
                    <span className="sr-only">{ok ? "(met)" : "(not met)"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <CardActions>
            <button type="button" onClick={close} disabled={saving} className={ghostBtn}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={primaryBtn}>
              {saving && <Spinner />}
              {saving ? "Updating…" : "Update password"}
            </button>
          </CardActions>
        </form>
      )}
    </DashCard>
  );
}

function TwoFactor({ say }: { say: (m: string) => void }) {
  const [app, setApp] = useState(true);
  const [sms, setSms] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [used] = useState(0);
  const [viewing, setViewing] = useState(false);
  const [copied, setCopied] = useState(false);
  const list = codes ?? [];

  const set = (which: "app" | "sms", v: boolean) => {
    (which === "app" ? setApp : setSms)(v);
    const other = which === "app" ? sms : app;
    if (!v && !other) say("Two-factor is off. Your account is less protected");
    else say(`${which === "app" ? "Authenticator app" : "SMS backup"} ${v ? "on" : "off"}`);
  };

  return (
    <DashCard
      id="pw-2fa"
      icon="pw-shield"
      title="Two-factor authentication"
      sub="A second step when you sign in on a new device."
      action={app || sms ? <Chip tone="ok">Protected</Chip> : <Chip tone="bad">Off</Chip>}
    >
      <Rows>
        {(
          [
            ["app", "Authenticator app", "Codes from Google Authenticator or similar", app],
            ["sms", "SMS backup", "Text codes to +1 (555) 214‑8830", sms],
          ] as const
        ).map(([k, title, desc, on]) => (
          <Row key={k} title={title} desc={desc} chip={on ? <Chip tone="ok">On</Chip> : <Chip>Off</Chip>} right={<Toggle on={on} label={title} onChange={(v) => set(k, v)} />} />
        ))}
        <Row
          title="Recovery codes"
          desc="Use one if you lose your phone. Each works once."
          chip={<Chip tone={8 - used > 2 ? "muted" : "warn"}>{8 - used} left</Chip>}
          right={
            <button
              type="button"
              onClick={() => {
                if (!codes) setCodes(makeCodes());
                setCopied(false);
                setViewing(true);
              }}
              className={smallBtn}
            >
              View codes
            </button>
          }
        />
      </Rows>
      {viewing && (
        <Dialog
          title="Recovery codes"
          onClose={() => setViewing(false)}
          icon={
            <span className="flex size-12 items-center justify-center rounded-xl bg-[rgb(185_228_198/0.28)]">
              <Icon name="pw-shield" size={24} />
            </span>
          }
        >
          <p className="mt-2 font-body text-base text-text-secondary">
            Use one of these if you lose access to your authenticator app. Each code works once. Keep them somewhere safe, like a password manager.
          </p>
          <ol className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[rgb(121_114_103/0.07)] p-4 font-mono text-base tracking-wider text-text-primary">
            {list.map((c, i) => (
              <li key={c + i} className="flex gap-2">
                <span className="w-4 text-right text-text-secondary">{i + 1}</span>
                {c}
              </li>
            ))}
          </ol>
          <div className="dlg-actions mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setCodes(makeCodes());
                setCopied(false);
                say("New recovery codes created. Old ones no longer work");
              }}
              className={`${ghostBtn} h-12 sm:mr-auto`}
            >
              Generate new
            </button>
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([`Oaklen recovery codes\n\n${list.join("\n")}\n`], { type: "text/plain" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "oaklen-recovery-codes.txt";
                a.click();
                URL.revokeObjectURL(a.href);
              }}
              className={`${ghostBtn} h-12`}
            >
              Download
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                navigator.clipboard?.writeText(list.join("\n")).catch(() => {});
                setCopied(true);
              }}
              className={primaryBtn}
            >
              {copied && <Icon name="pw-check" size={20} />}
              {copied ? "Copied" : "Copy codes"}
            </button>
          </div>
        </Dialog>
      )}
    </DashCard>
  );
}

function ForgotPassword({ say }: { say: (m: string) => void }) {
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (!wait) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  return (
    <DashCard
      id="pw-forgot"
      icon="pw-question"
      title="Forgot your password?"
      sub={
        <>
          We’ll email a reset link to <span className="font-medium text-text-primary">j•••••••@gmail.com</span>
        </>
      }
      action={
        <button
          type="button"
          disabled={wait > 0}
          onClick={() => {
            setWait(30);
            say("Reset link sent to j•••••••@gmail.com");
          }}
          className={smallBtn}
        >
          {wait > 0 ? (
            <>
              <Icon name="check-input" size={16} />
              Resend in 0:{String(wait).padStart(2, "0")}
            </>
          ) : (
            <>
              <Icon name="pw-send" size={18} tint="currentColor" />
              Send reset link
            </>
          )}
        </button>
      }
    />
  );
}
