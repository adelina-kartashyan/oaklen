"use client";

import Link from "next/link";
import { useState } from "react";
import { Dialog, Spinner } from "@/components/dashboard/accountKit";
import { Icon } from "@/components/ui/Icon";
import { TextField, focusFirstInvalid } from "@/components/ui/TextField";
import { signIn } from "@/lib/session";

export type AuthView = "signin" | "register" | "reset" | "sent";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

const submitBtn =
  "btn-liquid flex h-14 w-full items-center justify-center gap-2 rounded-btn bg-btn-primary px-6 font-heading text-lg text-text-inverse transition-transform active:scale-[0.98] aria-busy:cursor-progress";
// Social sign-in: full-width, stacked, each with its full visible name ("Continue with Google"),
// so the accessible name matches what's on screen and long labels never squeeze.
const socialBtn =
  "relative flex h-14 w-full items-center justify-center gap-3 rounded-btn border border-[rgb(181_170_159/0.55)] bg-white px-14 font-heading text-lg text-text-primary transition-[border-color,background-color,transform] duration-200 hover:border-text-primary hover:bg-[rgb(237_209_170/0.22)] active:scale-[0.98] active:bg-[rgb(237_209_170/0.4)]";
// Secondary submit for checkout: when guest checkout is the main action, signing in steps back to an outline button.
const outlineBtn =
  "flex h-14 w-full items-center justify-center gap-2 rounded-btn border border-text-primary bg-white px-6 font-heading text-lg text-text-primary transition-[background-color,transform] duration-200 hover:bg-[rgb(237_209_170/0.28)] active:scale-[0.98] aria-busy:cursor-progress";
const textLink = "font-body text-base font-medium text-text-accent underline decoration-[rgb(153_116_61/0.4)] underline-offset-4 hover:decoration-current";

const titles: Record<AuthView, string> = {
  signin: "Welcome back",
  register: "Create your account",
  reset: "Reset your password",
  sent: "Check your inbox",
};

/**
 * Sign in / create account, opened from the user icon. Adapted from the checkout registration screen,
 * using the shared Dialog (focus trap, Escape, focus returns to the icon) and the 56px fields.
 * Submit buttons are never disabled: pressing them shows what's missing and moves focus to the first problem.
 */
export function AccountDialog({
  start = "signin",
  onClose,
  onSignedIn,
  onGuest,
}: {
  start?: AuthView;
  onClose: () => void;
  onSignedIn: (name: string) => void;
  /** Checkout mode: guest checkout leads, then sign in, social and create account. */
  onGuest?: (email: string) => void;
}) {
  const checkoutMode = !!onGuest;
  const [view, setView] = useState<AuthView>(start);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [keep, setKeep] = useState(true);
  const [news, setNews] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  const go = (v: AuthView) => {
    setTried(false);
    setPassword("");
    setView(v);
  };

  const errors = {
    name: view === "register" && name.trim().length < 2 ? "Enter your name" : undefined,
    email: !email.trim() ? "Enter your email address" : !emailOk(email) ? "Enter an email like name@example.com" : undefined,
    password:
      view === "signin" && !password
        ? "Enter your password"
        : view === "register" && password.length < 8
          ? "Use at least 8 characters"
          : undefined,
  };
  const show = (k: keyof typeof errors) => (tried ? errors[k] : undefined);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const needed = view === "reset" ? [errors.email] : [errors.name, errors.email, errors.password];
    if (needed.some(Boolean)) return focusFirstInvalid(e.currentTarget);
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      if (view === "reset") return go("sent");
      signIn(email, view === "register" ? name : undefined);
      onSignedIn(view === "register" ? name.trim().split(" ")[0] : "");
    }, 700);
  };

  // Social sign-in would return the account; the prototype signs in with a sample profile.
  const social = (provider: string) => {
    signIn(email && emailOk(email) ? email : `jerome.jones@${provider === "Apple" ? "icloud" : "gmail"}.com`, email ? undefined : "Jerome Jones", email ? undefined : "/images/acc-avatar.webp");
    onSignedIn("");
  };

  const subs: Record<AuthView, string> = {
    signin: checkoutMode
      ? "No account needed. Or sign in to use your saved addresses and track this order."
      : "Sign in to see your orders, saved pieces and returns.",
    register: checkoutMode ? "We\u2019ll take you straight back to checkout." : "Save favourites, track orders and check out faster.",
    reset: "Enter the email you signed up with and we\u2019ll send you a link to choose a new password.",
    sent: "",
  };

  return (
    <Dialog
      title={checkoutMode && view === "signin" ? "How would you like to check out?" : checkoutMode && view === "register" ? "Create an account" : titles[view]}
      wide
      onClose={onClose}
      icon={
        view === "sent" ? (
          <span className="flex size-12 items-center justify-center rounded-full bg-[rgb(185_228_198/0.4)]">
            <Icon name="check-input" size={24} />
          </span>
        ) : undefined
      }
    >
      {/* key: each view mounts fresh so autoFocus lands on its first field */}
      <div key={view} className="flex flex-col">
        {view === "sent" ? (
          <>
            <p className="mt-2 font-body text-base leading-6 text-text-secondary" role="status">
              If an account exists for <span className="font-medium text-text-primary">{email.trim()}</span>, a reset link is on its way. It expires in 30 minutes.
            </p>
            <button type="button" onClick={() => go("signin")} className={`${submitBtn} mt-8`} autoFocus>
              Back to sign in
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 font-body text-base leading-6 text-text-secondary">{subs[view]}</p>

            {checkoutMode && view === "signin" && (
              <>
                <div className="mt-8 flex flex-col gap-3">
                  <button type="button" onClick={() => onGuest?.(emailOk(email) ? email.trim() : "")} className={`${submitBtn} group`} autoFocus>
                    Continue as guest
                    <Icon name="arrow-inverse" size={24} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                  <p className="text-center font-body text-sm text-text-secondary">
                    <span aria-hidden="true" className="mr-2 inline-block size-1.5 -translate-y-0.5 rounded-full bg-[#4fd18b]" />
                    Fastest way. You can create an account after you order.
                  </p>
                </div>
                <div className="mt-8 flex items-center gap-4" role="separator" aria-label="Or sign in">
                  <span className="h-px flex-1 bg-[rgb(181_170_159/0.35)]" />
                  <span aria-hidden="true" className="font-body text-sm text-placeholder">
                    or sign in
                  </span>
                  <span className="h-px flex-1 bg-[rgb(181_170_159/0.35)]" />
                </div>
              </>
            )}

            <form noValidate onSubmit={submit} aria-busy={busy} className={`${checkoutMode && view === "signin" ? "mt-6" : "mt-8"} flex flex-col gap-5`}>
              {view === "register" && (
                <TextField size="lg" label="Full name" required value={name} onChange={setName} autoComplete="name" autoFocus error={show("name")} />
              )}
              <TextField
                size="lg"
                label="Email"
                required
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="name@example.com"
                autoComplete="email"
                autoFocus={view !== "register" && !(checkoutMode && view === "signin")}
                error={show("email")}
              />
              {view !== "reset" && (
                <TextField
                  size="lg"
                  label="Password"
                  required
                  type="password"
                  value={password}
                  onChange={setPassword}
                  autoComplete={view === "register" ? "new-password" : "current-password"}
                  hint={view === "register" ? "Use 8 or more characters." : undefined}
                  error={show("password")}
                />
              )}
              {view === "signin" && (
                <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-4">
                  <Check checked={keep} onChange={setKeep}>
                    Keep me signed in
                  </Check>
                  <button type="button" onClick={() => go("reset")} className="min-h-11 font-body text-sm font-medium text-text-accent underline-offset-4 hover:underline">
                    Forgot password?
                  </button>
                </div>
              )}
              {view === "register" && (
                <div className="-mt-2">
                  <Check checked={news} onChange={setNews}>
                    Send me design ideas and offers
                  </Check>
                </div>
              )}

              <button type="submit" className={`${checkoutMode && view === "signin" ? outlineBtn : submitBtn} mt-1`}>
                {busy && <Spinner />}
                {busy
                  ? "One moment\u2026"
                  : view === "signin"
                    ? checkoutMode
                      ? "Sign in and check out"
                      : "Sign in"
                    : view === "register"
                      ? checkoutMode
                        ? "Create account and check out"
                        : "Create account"
                      : "Send reset link"}
              </button>

              {view === "register" && (
                <p className="text-center font-body text-xs leading-5 text-text-secondary">
                  By creating an account you agree to our{" "}
                  <Link href="/help" className="underline underline-offset-2 hover:text-text-primary">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/help" className="underline underline-offset-2 hover:text-text-primary">
                    Privacy Policy
                  </Link>
                  .
                </p>
              )}
            </form>

            {view !== "reset" && (
              <>
                <div className="mt-8 flex items-center gap-4" role="separator" aria-label="Or continue with">
                  <span className="h-px flex-1 bg-[rgb(181_170_159/0.35)]" />
                  <span aria-hidden="true" className="font-body text-sm text-placeholder">
                    or continue with
                  </span>
                  <span className="h-px flex-1 bg-[rgb(181_170_159/0.35)]" />
                </div>
                <div className="mt-5 flex flex-col gap-3">
                  <button type="button" onClick={() => social("Google")} className={socialBtn}>
                    <Icon name="google" size={24} className="absolute left-5" />
                    Continue with Google
                  </button>
                  <button type="button" onClick={() => social("Apple")} className={socialBtn}>
                    <Icon name="apple" size={24} className="absolute left-5" />
                    Continue with Apple
                  </button>
                </div>
              </>
            )}

            <p className="mt-8 text-center font-body text-base text-text-secondary">
              {view === "signin" ? "New to Oaklen? " : view === "register" ? "Already have an account? " : ""}
              <button type="button" onClick={() => go(view === "signin" ? "register" : "signin")} className={textLink}>
                {view === "signin" ? "Create an account" : view === "register" ? "Sign in" : "Back to sign in"}
              </button>
            </p>
          </>
        )}
      </div>
    </Dialog>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-body text-sm font-medium text-text-secondary">
      <span className="relative flex size-5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer size-5 cursor-pointer appearance-none rounded-[5px] border border-text-secondary bg-white checked:border-btn-primary checked:bg-btn-primary"
        />
        <Icon name="check-white" size={14} className="pointer-events-none absolute top-[3px] left-[3px] hidden peer-checked:block" />
      </span>
      {children}
    </label>
  );
}
