"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRef, useState } from "react";
import { Flag } from "@/components/ui/Flag";
import { Select } from "@/components/ui/Select";
import { Icon } from "@/components/ui/Icon";
import { TextField, focusFirstInvalid } from "@/components/ui/TextField";
import { AccountPageHead, Dialog, ghostBtn, pagePad, primaryBtn, Toggle, useToast } from "./accountKit";
import { CardActions, Chip, DashCard, DataGrid, DataPair, Row, Rows, smallBtn, smallDarkBtn } from "./cardKit";
import { btn } from "@/components/ui/buttons";

// Figma "User dashboard_account" (desktop 1920, tablet 1200, mobile 390): membership banner,
// profile card with avatar and tabs (Profile, Security, Connected accounts), and the delete-account panel.

type Profile = { first: string; last: string; phone: string; gender: string; country: string; language: string };
const saved: Profile = {
  first: "Jerome",
  last: "Jones",
  phone: "(213) 555-0187",
  gender: "Male",
  country: "United States",
  language: "English",
};
const genders = ["Male", "Female", "Non-binary", "Prefer not to say"];
const countries = ["United States", "Canada", "United Kingdom", "Germany", "France", "Armenia"];
const languages = ["English", "Español", "Français", "Deutsch"];

const tabs = [
  { key: "profile", label: "Profile", short: "Profile" },
  { key: "security", label: "Security", short: "Security" },
  { key: "connected", label: "Connected accounts", short: "Accounts" },
] as const;
type Tab = (typeof tabs)[number]["key"];

export function AccountView() {
  const [tab, setTab] = useState<Tab>("profile");
  const [avatar, setAvatar] = useState("/images/acc-avatar.webp");
  const { say, toast } = useToast();
  const [deleting, setDeleting] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  return (
    <div className={pagePad}>
      <AccountPageHead crumb="Account Details" title="Account Details" mobileTitle="Profile" sub="Manage your profile, security and connected apps." />

      <div className="mt-4 flex flex-col gap-4 md:mt-10 md:gap-6">
        <MembershipBanner />

        {/* Profile card */}
        <section className="rounded-2xl border border-[rgb(181_170_159/0.5)] bg-nav pb-8 md:pb-12">
          <div className="flex flex-col items-center gap-4 px-5 pt-10 pb-8 text-center md:flex-row md:px-[72px] md:pt-14 md:pb-9 md:text-left lg:px-[100px]">
            <div className="relative size-[180px] shrink-0 rounded-full border border-border-mild p-[3px]">
              <span className="block size-full overflow-hidden rounded-full bg-[rgb(216_212_203/0.31)]">
                <img src={avatar} alt="Jerome Jones" width={172} height={172} className="size-full object-cover object-top" />
              </span>
              <button
                type="button"
                onClick={() => file.current?.click()}
                aria-label="Change profile photo"
                className="group/cam absolute top-[145px] left-[94px] flex size-12 items-center justify-center rounded-full border border-border-mild bg-white"
              >
                <Icon name="acc-camera" size={24} tint="currentColor" className="text-[#5d5047] transition-colors duration-200 group-hover/cam:text-text-accent" />
              </button>
              <input
                ref={file}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setAvatar(URL.createObjectURL(f));
                    say("Profile photo updated");
                  }
                }}
              />
            </div>
            <div className="flex flex-col items-center gap-1 md:items-start">
              <p className="font-body text-2xl leading-[27px] text-text-primary">Jerome Jones</p>
              <p className="font-body text-sm leading-[25px] text-text-secondary">Member since January 2022</p>
              <span className="relative mt-1 inline-flex shrink-0 items-center justify-center gap-1.5 self-center overflow-hidden rounded-lg border-[0.667px] border-[#906221] py-2 pr-3.5 pl-3 whitespace-nowrap md:self-start">
                <img src="/images/acc-gold.webp" alt="" className="absolute inset-0 size-full object-cover" />
                <Icon name="acc-sparkle-sm" size={17} className="relative" />
                <span className="relative font-body text-sm leading-[18px] font-medium whitespace-nowrap text-[#8d5423]">Gold member</span>
              </span>
            </div>
          </div>

          <div className="px-5 md:px-[72px] lg:px-[100px]">
            <div className="mx-auto max-w-[1017px]">
              <div role="tablist" aria-label="Account settings" className="flex gap-[15px] border-b border-[rgb(130_115_103/0.55)] max-md:justify-between">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    id={`acc-tab-${t.key}`}
                    aria-selected={tab === t.key}
                    aria-controls={`acc-panel-${t.key}`}
                    onClick={() => setTab(t.key)}
                    className={`relative -mb-px px-1 py-2.5 font-body text-base leading-6 transition-colors max-md:flex-1 max-md:py-3 max-md:text-lg ${
                      tab === t.key ? "font-medium text-text-primary" : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    <span className="md:hidden">{t.short}</span>
                    <span className="hidden md:inline">{t.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[3px] origin-center rounded-full bg-text-primary transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] md:h-[2.5px] ${tab === t.key ? "scale-x-100" : "scale-x-0"}`}
                    />
                  </button>
                ))}
              </div>
              <div role="tabpanel" id={`acc-panel-${tab}`} aria-labelledby={`acc-tab-${tab}`} key={tab} className="animate-[fade-in_250ms_ease-out] pt-8 md:pt-10">
                {tab === "profile" && <ProfileForm onSaved={say} />}
                {tab === "security" && <SecurityPanel say={say} />}
                {tab === "connected" && <ConnectedPanel say={say} />}
              </div>
            </div>
          </div>
        </section>

        {/* Delete account */}
        <DashCard
          id="acc-danger"
          icon="acc-trash"
          title="Delete account"
          sub="Permanently removes your orders, wishlist, reviews and points. This can’t be undone."
          className="border-[rgb(251_135_135/0.6)]"
          action={
            <button
              type="button"
              onClick={() => setDeleting(true)}
              className={`${smallBtn} border-[rgb(251_135_135/0.85)] text-[#b42828] hover:border-[#df3c3c] hover:bg-[#df3c3c] hover:text-white`}
            >
              Delete account
            </button>
          }
        />
      </div>

      {deleting && (
        <DeleteDialog
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            setDeleting(false);
            say("This is a prototype, so nothing was deleted");
          }}
        />
      )}

      {toast}
    </div>
  );
}

// Figma "Profile membership banner": gold strip with tier and benefits, then points progress.
function MembershipBanner() {
  return (
    <section aria-label="Membership" className="overflow-hidden rounded-xl border border-[rgb(181_170_159/0.42)] bg-nav">
      <div className="relative flex items-center justify-between gap-3 border-b-[0.5px] border-[rgb(166_162_158/0.82)] py-2.5 pr-3 pl-4 md:pr-4 md:pl-[30px]">
        <img src="/images/acc-banner.webp" alt="" className="absolute inset-0 size-full object-cover" />
        <p className="relative flex min-w-0 items-center gap-1 font-body text-base leading-6 font-medium text-text-secondary md:text-lg">
          <Icon name="acc-sparkle" size={24} className="shrink-0" />
          <span className="truncate">
            <span className="md:hidden">1,160 to Platinum</span>
            <span className="hidden md:inline">
              <span className="hidden lg:inline">You&rsquo;re on </span>
              <span className="text-[#8d5423]">Gold tier</span> · 1,160 pts to Platinum
              <span className="hidden font-normal desk:inline"> &nbsp;· Free express shipping, priority support &amp; more</span>
            </span>
          </span>
        </p>
        <Link
          href="/help"
          className="group relative flex h-10 shrink-0 items-center gap-1 rounded-full pr-3 pl-3 font-heading text-sm font-medium tracking-[0.6px] text-[#6d6561] hover:text-text-primary md:pl-6"
        >
          Gold benefits
          <Icon name="acc-arrow-sm" size={20} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className="flex h-[49px] items-center gap-4 px-4 md:px-[30px]">
        <span className="font-body text-sm leading-[18px] font-semibold text-[#8d5423]">1,840 pts</span>
        <span
          role="progressbar"
          aria-label="Points towards Platinum"
          aria-valuemin={0}
          aria-valuemax={3000}
          aria-valuenow={1840}
          className="relative h-1.5 flex-1 rounded-[10px] bg-[rgb(229_224_213/0.87)]"
        >
          <span
            className="absolute inset-y-0 left-0 w-[61%] origin-left animate-[underline-draw_1200ms_cubic-bezier(0.2,0.8,0.2,1)_both] rounded-[10px]"
            style={{ backgroundImage: "linear-gradient(90deg, rgb(239 201 88) 62%, rgb(252 237 182) 80%, rgb(255 252 244) 112%)" }}
          />
        </span>
        <span className="pl-1 font-body text-sm leading-[18px] font-semibold whitespace-nowrap text-[#414852] md:pl-3.5">
          3,000 pts ✦ Platinum
        </span>
      </div>
    </section>
  );
}


// The same Select as Settings and checkout, so every dropdown looks and behaves alike.
function SelectField({ name, icon, value, options, onChange, flags }: { name: string; icon: string; value: string; options: string[]; onChange: (v: string) => void; flags?: boolean }) {
  return <Select label={name} icon={icon} value={value} options={options} onChange={onChange} flags={flags} />;
}

function ProfileForm({ onSaved }: { onSaved: (m: string) => void }) {
  const [base, setBase] = useState(saved);
  const [p, setP] = useState(saved);
  const set = (k: keyof Profile) => (v: string) => setP((o) => ({ ...o, [k]: v }));
  const dirty = (Object.keys(p) as (keyof Profile)[]).some((k) => p[k] !== base[k]);
  const missing = !p.first.trim() || !p.last.trim();
  const [tried, setTried] = useState(false);
  const [editing, setEditing] = useState(false);
  const need = (v: string, what: string) => (tried && !v.trim() ? `Enter your ${what}` : undefined);

  if (!editing)
    return (
      <div className="animate-[fade-in_250ms_ease-out]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-body text-sm leading-5 text-text-secondary">This is how we address you and where we send delivery updates.</p>
          <button type="button" onClick={() => setEditing(true)} className={`${smallBtn} max-sm:w-full`}>
            Edit profile
          </button>
        </div>
        <DataGrid cols={3}>
          <DataPair label="Name">
            {base.first} {base.last}
          </DataPair>
          <DataPair label="Phone" chip={<Chip tone="ok">Verified</Chip>}>
            {base.phone}
          </DataPair>
          <DataPair label="Gender">{base.gender}</DataPair>
          <DataPair label="Country/Region">
            <span className="inline-flex items-center gap-2">
              <Flag country={base.country} />
              {base.country}
            </span>
          </DataPair>
          <DataPair label="Language">{base.language}</DataPair>
        </DataGrid>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (missing) return focusFirstInvalid(e.currentTarget);
        setEditing(false);
        setTried(false);
        if (!dirty) return;
        setBase(p);
        onSaved("Profile updated");
      }}
      className="grid animate-[fade-in_250ms_ease-out] grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2"
    >
      <TextField id="acc-first" label="First name" leftIcon="acc-user" value={p.first} onChange={set("first")} autoComplete="given-name" error={need(p.first, "first name")} />
      <TextField id="acc-last" label="Last name" leftIcon="acc-user" value={p.last} onChange={set("last")} autoComplete="family-name" error={need(p.last, "last name")} />
      <TextField id="acc-phone" label="Phone number" leftIcon="acc-phone" type="tel" value={p.phone} onChange={set("phone")} autoComplete="tel" hint="Used only for delivery updates" />
      <SelectField name="Gender" icon="acc-circle" value={p.gender} options={genders} onChange={set("gender")} />
      <SelectField name="Country/Region" icon="acc-globe" flags value={p.country} options={countries} onChange={set("country")} />
      <SelectField name="Language" icon="acc-globe" value={p.language} options={languages} onChange={set("language")} />
      <CardActions className="mt-1 md:col-span-2">
        <button
          type="button"
          onClick={() => {
            setP(base);
            setTried(false);
            setEditing(false);
          }}
          className={ghostBtn}
        >
          Cancel
        </button>
        <button type="submit" className={primaryBtn}>
          Save changes
        </button>
      </CardActions>
    </form>
  );
}

function SecurityPanel({ say }: { say: (m: string) => void }) {
  const [twoStep, setTwoStep] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [sessions, setSessions] = useState([
    { id: 1, device: "MacBook Pro · Safari", place: "Yerevan, Armenia", when: "Active now", current: true },
    { id: 2, device: "iPhone 15 · Oaklen app", place: "Yerevan, Armenia", when: "2 hours ago", current: false },
    { id: 3, device: "Windows · Chrome", place: "Los Angeles, US", when: "12 March", current: false },
  ]);
  return (
    <div className="flex flex-col gap-8">
      <Rows>
        <Row
          title="Password"
          desc="Last changed 3 months ago"
          right={
            <Link href="/account/password" className={smallBtn}>
              Change
            </Link>
          }
        />
        <Row
          title="Two-step verification"
          chip={twoStep ? <Chip tone="ok">On</Chip> : <Chip tone="warn">Off</Chip>}
          desc="A code to your phone when you sign in on a new device"
          right={<Toggle on={twoStep} onChange={(v) => { setTwoStep(v); say(v ? "Two-step verification on" : "Two-step verification off"); }} label="Two-step verification" />}
        />
        <Row title="Sign-in alerts" desc="Email me when someone signs in from a new place" right={<Toggle on={alerts} onChange={setAlerts} label="Sign-in alerts" />} />
      </Rows>
      <div>
        <p className="mb-4 font-heading text-base text-text-primary">Where you&rsquo;re signed in</p>
        <Rows>
          {sessions.map((s) => (
            <Row
              key={s.id}
              title={s.device}
              chip={s.current ? <Chip tone="ok">This device</Chip> : undefined}
              desc={`${s.place} · ${s.when}`}
              right={
                !s.current && (
                  <button type="button" onClick={() => { setSessions((l) => l.filter((x) => x.id !== s.id)); say("Signed out of that device"); }} className={smallBtn}>
                    Sign out
                  </button>
                )
              }
            />
          ))}
        </Rows>
      </div>
    </div>
  );
}

function ConnectedPanel({ say }: { say: (m: string) => void }) {
  const [linked, setLinked] = useState<Record<string, boolean>>({ Google: true, Apple: false, Facebook: false });
  const meta: Record<string, string> = {
    Google: "jerome.jones@gmail.com",
    Apple: "Sign in with your Apple ID",
    Facebook: "Share wishlists with friends",
  };
  return (
    <Rows>
      {Object.keys(linked).map((k) => (
        <Row
          key={k}
          title={k}
          chip={linked[k] ? <Chip tone="ok">Connected</Chip> : undefined}
          desc={meta[k]}
          right={
            <button
              type="button"
              onClick={() => { setLinked((l) => ({ ...l, [k]: !l[k] })); say(linked[k] ? `${k} disconnected` : `${k} connected`); }}
              className={linked[k] ? smallBtn : smallDarkBtn}
            >
              {linked[k] ? "Disconnect" : "Connect"}
            </button>
          }
        />
      ))}
    </Rows>
  );
}

function DeleteDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  const [text, setText] = useState("");
  return (
    <Dialog
      title="Delete your account?"
      onClose={onClose}
      icon={
        <span className="flex size-12 items-center justify-center rounded-xl bg-[rgb(255_234_234/0.56)]">
          <Icon name="acc-trash" size={24} />
        </span>
      }
    >
      <p className="mt-2 font-body text-base text-text-secondary">
        Your orders, wishlist, reviews and 1,840 points will be removed for good. Type <strong className="text-text-primary">DELETE</strong> to confirm.
      </p>
      <div className="mt-4">
        <TextField label="Type DELETE to confirm" hideLabel autoFocus autoComplete="off" value={text} onChange={setText} placeholder="DELETE" inputClassName="uppercase tracking-[2px] placeholder:normal-case placeholder:tracking-normal" matched={text.trim().toUpperCase() === "DELETE"} />
      </div>
      <div className="dlg-actions mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={`${ghostBtn} h-12`}>
          Keep my account
        </button>
        <button
          type="button"
          disabled={text.trim().toUpperCase() !== "DELETE"}
          onClick={onConfirm}
          className={btn("destructive", "md")}
        >
          Delete account
        </button>
      </div>
    </Dialog>
  );
}
