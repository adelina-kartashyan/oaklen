"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { CardNote, Chip, DashCard, Row, Rows, smallBtn, smallDarkBtn } from "./cardKit";
import { AccountPageHead, Dialog, ghostBtn, pagePad, Spinner, useToast } from "./accountKit";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_Social accounts" (desktop 1920, tablet 1200, mobile 390): the connected
// sign-in providers card and the login activity card.

type Provider = {
  id: "google" | "apple" | "facebook" | "x";
  name: string;
  icon: string;
  btnIcon?: string;
  connectLabel: string;
  hint?: string;
  who: string; // shown once connected
  dot?: boolean;
  connected: boolean;
};

const startProviders: Provider[] = [
  { id: "google", name: "Google", icon: "so-google", connectLabel: "Connect Google", who: "j•••••••@gmail.com", connected: true },
  { id: "apple", name: "Apple", icon: "so-apple", btnIcon: "so-apple-white", connectLabel: "Sign in with Apple", who: "j•••••@icloud.com", connected: false },
  { id: "facebook", name: "Facebook", icon: "so-facebook", connectLabel: "Connect Facebook", who: "Jerome Jones", dot: true, connected: true },
  { id: "x", name: "X (Twitter)", icon: "so-x", btnIcon: "so-x-white", connectLabel: "Connect X", hint: "Connect to sign in with your X account", who: "@jeromejones", connected: false },
];

type Session = { id: number; name: string; where: string; icon: string; current?: boolean };

const startSessions: Session[] = [
  { id: 1, name: "Chrome · macOS", where: "Los Angeles, CA · Active now", icon: "so-monitor-green", current: true },
  { id: 2, name: "Safari · iPhone", where: "Los Angeles, CA · 3 hours ago", icon: "so-phone" },
  { id: 3, name: "Firefox · Windows", where: "New York, NY · 2 days ago", icon: "so-monitor" },
];

export function SocialView() {
  const [providers, setProviders] = useState(startProviders);
  const [busy, setBusy] = useState<Provider["id"] | null>(null);
  const [disconnecting, setDisconnecting] = useState<Provider | null>(null);
  const [sessions, setSessions] = useState(startSessions);
  const [leaving, setLeaving] = useState<Set<number>>(() => new Set());
  const [confirmAll, setConfirmAll] = useState(false);
  const { say, toast } = useToast();

  const count = providers.filter((p) => p.connected).length;
  const others = sessions.filter((s) => !s.current);

  const connect = (p: Provider) => {
    setBusy(p.id);
    // Stand-in for the provider's sign-in pop-up.
    window.setTimeout(() => {
      setProviders((l) => l.map((x) => (x.id === p.id ? { ...x, connected: true } : x)));
      setBusy(null);
      say(`${p.name} connected`);
    }, 900);
  };

  const logOut = (ids: number[]) => {
    setLeaving((s) => new Set([...s, ...ids]));
    window.setTimeout(() => {
      setSessions((l) => l.filter((s) => !ids.includes(s.id)));
      setLeaving((s) => new Set([...s].filter((i) => !ids.includes(i))));
    }, 280);
  };

  return (
    <div className={pagePad}>
      <AccountPageHead crumb="Social accounts" title="Social Accounts" mobileTitle="Social accounts" sub="Connect accounts to sign in faster and more securely." />

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        {/* Connected accounts */}
        <DashCard
          id="so-connected"
          icon="so-link"
          title="Connected accounts"
          sub="Sign in without a password. We never post or share your data."
          action={<Chip tone={count ? "ok" : "muted"}>{`${count} of ${providers.length} connected`}</Chip>}
        >
          <Rows>
            {providers.map((p) => (
              <Row
                key={p.id}
                lead={p.icon}
                title={p.name}
                chip={p.connected ? <Chip tone="ok">Connected</Chip> : undefined}
                desc={p.connected ? <span className="block truncate">{p.who}</span> : (p.hint ?? "Not connected")}
                right={
                  p.connected ? (
                    <button type="button" onClick={() => setDisconnecting(p)} className={smallBtn} aria-label={`Disconnect ${p.name}`}>
                      Disconnect
                    </button>
                  ) : (
                    <button type="button" onClick={() => connect(p)} disabled={busy === p.id} className={smallDarkBtn}>
                      {busy === p.id ? <Spinner /> : p.btnIcon && <Icon name={p.btnIcon} size={18} />}
                      {busy === p.id ? "Connecting…" : p.connectLabel}
                    </button>
                  )
                }
              />
            ))}
          </Rows>
          <div className="mt-6">
            <CardNote icon="so-shield">Connections are only used to confirm it’s you. You can disconnect anytime.</CardNote>
          </div>
        </DashCard>

        {/* Login activity */}
        <DashCard
          id="so-activity"
          icon="so-monitor"
          title="Where you’re signed in"
          sub={`${sessions.length} ${sessions.length === 1 ? "device" : "devices"}. Don’t recognise one? Log it out.`}
          action={
            <button type="button" onClick={() => setConfirmAll(true)} disabled={!others.length} className={`${smallBtn} text-[#b42828] hover:border-[#df3c3c] hover:text-[#b42828]`}>
              <Icon name="so-logout" size={18} tint="currentColor" />
              Log out all others
            </button>
          }
        >
          <Rows>
            {sessions.map((s) => (
              <Row
                key={s.id}
                className={`transition-opacity duration-300 ${leaving.has(s.id) ? "opacity-0" : ""}`}
                lead={s.icon}
                title={s.name}
                chip={s.current ? <Chip tone="ok">This device</Chip> : undefined}
                desc={s.where}
                right={
                  !s.current && (
                    <button
                      type="button"
                      onClick={() => {
                        logOut([s.id]);
                        say(`Logged out of ${s.name}`);
                      }}
                      aria-label={`Log out of ${s.name}`}
                      className={smallBtn}
                    >
                      Log out
                    </button>
                  )
                }
              />
            ))}
          </Rows>
        </DashCard>
      </div>

      {disconnecting && (
        <Dialog
          title={`Disconnect ${disconnecting.name}?`}
          onClose={() => setDisconnecting(null)}
          icon={
            <span className="flex size-12 items-center justify-center rounded-xl bg-[rgb(121_114_103/0.07)]">
              <Icon name={disconnecting.icon} size={28} />
            </span>
          }
        >
          <p className="mt-2 font-body text-base text-text-secondary">
            You won&rsquo;t be able to sign in with {disconnecting.name} anymore.
            {count === 1 ? " You'll still sign in with your email and password." : ""} You can connect it again anytime.
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setDisconnecting(null)} className={`${ghostBtn} h-12`}>
              Keep connected
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                setProviders((l) => l.map((x) => (x.id === disconnecting.id ? { ...x, connected: false } : x)));
                say(`${disconnecting.name} disconnected`);
                setDisconnecting(null);
              }}
              className={btn("destructive", "md")}
            >
              Disconnect
            </button>
          </div>
        </Dialog>
      )}

      {confirmAll && (
        <Dialog
          title="Log out of all other devices?"
          onClose={() => setConfirmAll(false)}
          icon={
            <span className="flex size-12 items-center justify-center rounded-xl bg-[rgb(255_234_234/0.56)]">
              <Icon name="so-logout" size={24} tint="#df3c3c" />
            </span>
          }
        >
          <p className="mt-2 font-body text-base text-text-secondary">
            {others.length === 1 ? "1 other device" : `${others.length} other devices`} will be signed out. You&rsquo;ll stay signed in on this one.
          </p>
          <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setConfirmAll(false)} className={`${ghostBtn} h-12`}>
              Cancel
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                logOut(others.map((s) => s.id));
                say("Logged out of all other devices");
                setConfirmAll(false);
              }}
              className={btn("destructive", "md")}
            >
              Log out others
            </button>
          </div>
        </Dialog>
      )}

      {toast}
    </div>
  );
}
