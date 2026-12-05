"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { navigate } from "@/lib/navigate";
import { checkout } from "@/lib/store";

type View = "guest" | "register";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

// Figma "Feature badge": soft brand fill, gold dot.
export function FeatureBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-8 items-center gap-1 rounded-[40px] border border-[rgb(181_170_159/0.42)] bg-[rgb(237_209_170/0.22)] px-4 font-body text-sm leading-[18px] font-medium text-[#693f22]">
      <span className="size-2 rounded-2xl bg-[#d29d47]" />
      {children}
    </span>
  );
}

export function OrDivider() {
  return (
    <div className="flex w-full items-center gap-[22px]" role="separator">
      <span className="h-px flex-1 bg-[rgb(181_170_159/0.42)]" />
      <span className="font-body text-base leading-6 text-placeholder">Or</span>
      <span className="h-px flex-1 bg-[rgb(181_170_159/0.42)]" />
    </div>
  );
}

// Figma Button/UI primary (64px). Disabled uses bg-disabled and muted label.
function PrimaryButton({
  children,
  icon,
  leftIcon,
  disabled,
  onClick,
  type = "button",
}: {
  children: React.ReactNode;
  icon?: string;
  leftIcon?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-14 w-full items-center justify-center gap-2 rounded-btn bg-btn-primary py-4 pr-6 pl-8 font-heading text-lg text-text-inverse btn-liquid active:bg-btn-primary disabled:bg-[rgb(121_114_103/0.13)] disabled:text-[rgb(166_162_158/0.82)] md:min-h-16 md:py-5"
    >
      {leftIcon && <Icon name={leftIcon} size={24} />}
      {children}
      {icon && <Icon name={disabled ? "arrow-muted" : icon} size={24} />}
    </button>
  );
}

function SocialButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-center gap-2 rounded-btn border border-border-carousel bg-white px-2 py-4 font-heading text-lg text-text-secondary transition-colors hover:border-btn-primary hover:text-text-primary active:bg-[#f3f1ed] md:min-h-16 md:py-5"
    >
      <Icon name={icon} size={24} />
      {label}
    </button>
  );
}

function AccentLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-heading text-lg leading-6 tracking-[0.6px] text-text-accent underline underline-offset-4 hover:text-[#6e5226]"
    >
      {children}
    </button>
  );
}

export function Trust() {
  const items = [
    { icon: "shield-accent", label: "Secure", size: 20 },
    { icon: "lock", label: "Encrypted", size: 20 },
    { icon: "check-circle-accent", label: "No spam", size: 17 },
  ];
  return (
    <ul className="flex w-full items-start justify-between">
      {items.map((t) => (
        <li key={t.label} className="flex h-7 items-center gap-1 px-3.5 font-body text-sm leading-[18px] text-text-secondary">
          <Icon name={t.icon} size={t.size} />
          {t.label}
        </li>
      ))}
    </ul>
  );
}

// Figma "Home Pages Logged out / Log in register" (480 dialog) and the 390
// "Guest checkout or login in" and "Register" screens. Opens from "Proceed to Checkout"
// as an overlay: the page dims and the card sits on top (a sheet from below on phones).
export function AuthDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [view, setView] = useState<View>("guest");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(false);
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setView("guest");
    setTouched({});
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
  }, [view]);

  // Every path (guest, social, sign in, new account) leads to Checkout step 1, with the email filled in when we have it.
  const finish = (mail = "") => {
    checkout.set((c) => ({ ...c, email: mail.trim() || c.email }));
    navigate("/checkout");
  };
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const signInReady = emailOk(email) && password.length >= 8;
  const regReady = name.trim().length > 1 && emailOk(regEmail) && regPassword.length >= 8;

  // Social sign-in would return the account's email; in the prototype it continues with what's typed so far.
  const social = () => finish(email);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[rgb(47_39_34/0.32)] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className={`absolute inset-x-0 top-[72px] bottom-0 overflow-y-auto rounded-t-[20px] bg-white outline-none transition-all duration-300 md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[calc(100vh-48px)] md:w-[480px] md:-translate-x-1/2 md:rounded-[20px] md:border-[0.5px] md:border-[rgb(181_170_159/0.42)] ${
          open ? "opacity-100 md:-translate-y-1/2" : "translate-y-6 opacity-0 md:-translate-y-[46%]"
        }`}
      >
        {/* Top bar: X on the guest view (desktop), back chevron on register and on phones */}
        <div className={`flex items-center px-2.5 pt-2.5 ${view === "guest" ? "md:justify-end" : ""}`}>
          {view === "guest" ? (
            <>
              <button type="button" onClick={onClose} aria-label="Back to bag" className="rounded-full p-4 hover:bg-[#f3f1ed] md:hidden">
                <Icon name="chevron-left-24" size={24} />
              </button>
              <button type="button" onClick={onClose} aria-label="Close" className="hidden rounded-full p-4 hover:bg-[#f3f1ed] md:block">
                <Icon name="x" size={24} />
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setView("guest")} aria-label="Back" className="rounded-full p-4 hover:bg-[#f3f1ed]">
              <Icon name="chevron-left-24" size={24} />
            </button>
          )}
        </div>

        {view === "guest" && (
          <div className="flex flex-col items-center gap-4 px-6 pb-10 md:px-12 md:pb-14">
            <div className="flex w-full flex-col items-center gap-3">
              <FeatureBadge>Fastest option</FeatureBadge>
              <h2 id="auth-title" className="text-center font-heading text-[32px] leading-9 font-medium text-text-primary md:text-[32px]">
                Checkout as guest
              </h2>
              <p className="hidden text-center font-body text-sm leading-[18px] text-placeholder md:block">
                No account needed — fast &amp; hassle-free.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 pt-2 md:pt-4">
              <PrimaryButton
                leftIcon="user-inverse"
                icon="arrow-inverse"
                onClick={() => finish(email)}
              >
                Continue as guest
              </PrimaryButton>
              <p className="flex flex-wrap items-center gap-2 font-body text-base leading-6 text-placeholder">
                Have an account?
                <span className="flex items-center gap-1.5">
                  <AccentLink onClick={() => document.getElementById("auth-email")?.focus()}>Sign in</AccentLink>
                  <span aria-hidden="true" className="text-text-accent">
                    ·
                  </span>
                  <AccentLink onClick={() => setView("register")}>Sign up</AccentLink>
                </span>
              </p>
            </div>
            <OrDivider />
            <div className="flex w-full flex-col gap-3">
              <SocialButton icon="google" label="Continue with Google" onClick={social} />
              <SocialButton icon="apple" label="Continue with Apple" onClick={social} />
            </div>
            <OrDivider />

            <form
              id="auth-email"
              tabIndex={-1}
              noValidate
              className="flex w-full flex-col gap-6 outline-none"
              onSubmit={(e) => {
                e.preventDefault();
                touch("email");
                touch("password");
                const mobile = window.matchMedia("(max-width: 767px)").matches;
                if (mobile ? emailOk(email) : signInReady)
                  finish(email);
              }}
            >
              <div className="flex flex-col gap-4">
                {/* Desktop shows the email without a label; the 390 frame labels it "Email *" */}
                <div onBlur={() => touch("email")}>
                  <TextField size="lg"
                    label="Email"
                    required
                    type="email"
                    value={email}
                    onChange={setEmail}
                    placeholder="Email address"
                    icon="email"
                    autoComplete="email"
                    inputClassName="md:text-lg"
                    error={touched.email && !emailOk(email) ? "Enter a valid email address" : undefined}
                  />
                </div>
                <div className="hidden flex-col gap-3.5 md:flex">
                  <div onBlur={() => touch("password")}>
                    <TextField size="lg"
                      label="Password"
                      required
                      type="password"
                      value={password}
                      onChange={setPassword}
                      placeholder="Password"
                      autoComplete="current-password"
                      error={touched.password && password.length < 8 ? "At least 8 characters" : undefined}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex cursor-pointer items-center gap-1 font-body text-sm leading-[18px] font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={keep}
                        onChange={(e) => setKeep(e.target.checked)}
                        className="size-4 cursor-pointer appearance-none rounded-xs border border-text-secondary bg-white bg-center bg-no-repeat checked:border-btn-primary checked:bg-btn-primary checked:bg-[url(/icons/check-white.svg)] checked:bg-[length:12px]"
                      />
                      Keep me signed in
                    </label>
                    <a href="#" className="font-body text-sm leading-[18px] font-medium text-text-accent hover:underline">
                      Forgot password?
                    </a>
                  </div>
                </div>
              </div>
              <div className="md:hidden">
                <PrimaryButton type="submit" icon="arrow-inverse" disabled={!emailOk(email)}>
                  Continue
                </PrimaryButton>
              </div>
              <div className="hidden md:block">
                <PrimaryButton type="submit" icon="arrow-inverse" disabled={!signInReady}>
                  Sign in
                </PrimaryButton>
              </div>
            </form>
            <div className="h-px w-full bg-[rgb(181_170_159/0.42)]" />
            <Trust />
          </div>
        )}

        {view === "register" && (
          <div className="flex flex-col items-center gap-6 px-6 pb-10 md:px-12 md:pb-14">
            <div className="flex w-full flex-col items-center gap-3">
              <FeatureBadge>Free forever</FeatureBadge>
              <h2 id="auth-title" className="text-center font-heading text-[40px] leading-[48px] font-medium text-text-primary md:text-[32px] md:leading-9">
                Create account
              </h2>
              <p className="-mt-2 flex items-center gap-1.5 font-body text-sm leading-[18px] text-placeholder">
                Already have an account?
                <AccentLink onClick={() => setView("guest")}>Sign in</AccentLink>
              </p>
            </div>
            <form
              noValidate
              className="flex w-full flex-col gap-6"
              onSubmit={(e) => {
                e.preventDefault();
                setTouched({ name: true, regEmail: true, regPassword: true });
                if (regReady) finish(regEmail);
              }}
            >
              <div className="flex flex-col gap-3">
                <div onBlur={() => touch("name")}>
                  <TextField size="lg"
                    label="Name"
                    required
                    value={name}
                    onChange={setName}
                    autoComplete="name"
                    autoFocus
                    error={touched.name && name.trim().length < 2 ? "Enter your name" : undefined}
                  />
                </div>
                <div onBlur={() => touch("regEmail")}>
                  <TextField size="lg"
                    label="Email"
                    required
                    type="email"
                    value={regEmail}
                    onChange={setRegEmail}
                    placeholder="Email address"
                    icon="email"
                    autoComplete="email"
                    error={touched.regEmail && !emailOk(regEmail) ? "Enter a valid email address" : undefined}
                  />
                </div>
                <div onBlur={() => touch("regPassword")}>
                  <TextField size="lg"
                    label="Password"
                    required
                    type="password"
                    value={regPassword}
                    onChange={setRegPassword}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    error={touched.regPassword && regPassword.length < 8 ? "At least 8 characters" : undefined}
                  />
                </div>
              </div>
              <PrimaryButton type="submit" icon="arrow-inverse">
                Create an account
              </PrimaryButton>
            </form>
            <OrDivider />
            <div className="flex w-full flex-col gap-3">
              <SocialButton icon="google" label="Continue with Google" onClick={social} />
              <SocialButton icon="apple" label="Continue with Apple" onClick={social} />
            </div>
            <div className="pt-2 w-full">
              <Trust />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
