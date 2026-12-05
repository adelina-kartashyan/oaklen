"use client";

import { useEffect, useState } from "react";
import { Select } from "@/components/ui/Select";
import { Icon } from "@/components/ui/Icon";
import { Autocomplete, type AutocompleteOption, type FieldStatus } from "@/components/ui/Autocomplete";
import { TextField } from "@/components/ui/TextField";
import { checkout, type Address } from "@/lib/store";
import { EditLink, HelpTip, InlineMessage, StepButton, StepIndicator, StepTitle } from "./StepParts";

const COUNTRIES: Record<string, string[]> = {
  "United States": ["Alabama", "Arizona", "California", "Colorado", "Florida", "Georgia", "Illinois", "Massachusetts", "Minnesota", "New York", "Oregon", "Texas", "Washington"],
  Canada: ["Alberta", "British Columbia", "Ontario", "Quebec"],
  "United Kingdom": ["England", "Northern Ireland", "Scotland", "Wales"],
  Netherlands: ["Noord-Holland", "Zuid-Holland", "Utrecht"],
};
// Sample places for the City autocomplete; a real build would call a places API (e.g. Google Places).
type City = AutocompleteOption & { country: string; region: string };
const city = (name: string, region: string, country: string, short = region): City => ({
  id: `${name}|${region}`,
  title: name,
  subtitle: `${short}, ${country}`,
  country,
  region,
});
const CITIES: City[] = [
  city("Los Angeles", "California", "United States", "CA"),
  city("San Francisco", "California", "United States", "CA"),
  city("San Diego", "California", "United States", "CA"),
  city("New York", "New York", "United States", "NY"),
  city("New York Mills", "Minnesota", "United States", "MN"),
  city("Austin", "Texas", "United States", "TX"),
  city("Seattle", "Washington", "United States", "WA"),
  city("Portland", "Oregon", "United States", "OR"),
  city("Chicago", "Illinois", "United States", "IL"),
  city("Boston", "Massachusetts", "United States", "MA"),
  city("Denver", "Colorado", "United States", "CO"),
  city("Miami", "Florida", "United States", "FL"),
  city("Toronto", "Ontario", "Canada", "ON"),
  city("Vancouver", "British Columbia", "Canada", "BC"),
  city("London", "England", "United Kingdom"),
  city("Edinburgh", "Scotland", "United Kingdom"),
  city("Amsterdam", "Noord-Holland", "Netherlands"),
  city("Rotterdam", "Zuid-Holland", "Netherlands"),
];
const POPULAR = ["Los Angeles|California", "New York|New York", "San Francisco|California", "Chicago|Illinois"].map((id) => CITIES.find((c) => c.id === id)!);
const searchCities = (q: string) =>
  new Promise<City[]>((done) => {
    const t = q.toLowerCase();
    const starts = CITIES.filter((c) => c.title.toLowerCase().startsWith(t));
    const contains = CITIES.filter((c) => !starts.includes(c) && `${c.title} ${c.subtitle}`.toLowerCase().includes(t));
    done([...starts, ...contains].slice(0, 5));
  });
const HOME_COUNTRY = "United States";

const empty: Address = {
  method: "delivery",
  first: "",
  last: "",
  street: "",
  city: "",
  country: "United States",
  region: "California",
  phone: "",
  billingSame: true,
  newsletter: false,
};

const digits = (v: string) => v.replace(/\D/g, "");
// Formats US-style numbers as (213) 555-0187 while typing.
const formatPhone = (v: string) => {
  const d = digits(v).slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

// Figma "Toggle Button" (large): 56px, 8px radius, 1px border, 16px medium label with a 24px icon.
// Selected: dark border and text. Unselected: #827367 border, muted text and icon.
// Hover: soft fill. Press: soft fill, selected border lightens to #6d6561, unselected text darkens.
// Disabled: soft fill, faint border, greyed text and icon.
function Toggle({
  icon,
  label,
  selected,
  onClick,
  disabled,
}: {
  icon: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  const tint = disabled ? "rgb(166 162 158 / 0.82)" : selected ? undefined : "rgb(93 80 71 / 0.78)";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`relative z-10 flex h-full min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-4 font-heading text-base leading-6 font-medium tracking-[0.6px] whitespace-nowrap transition-[color,transform] duration-300 ease-out outline-none motion-safe:active:scale-[0.97] focus-visible:shadow-[inset_0_0_0_1.5px_#99743d] ${
        disabled ? "cursor-not-allowed text-[rgb(166_162_158/0.82)]" : selected ? "text-text-primary" : "text-[#6d6561] hover:text-text-primary"
      }`}
    >
      <Icon name={icon} size={24} tint={tint} />
      {label}
    </button>
  );
}

// Figma "Checkmark" (large): 24px, 10px radius; filled dark with a white check, or a #6d6561 outline.
function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 font-body text-base leading-6 text-text-primary md:text-lg">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors duration-200 peer-focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.75)] md:mt-1 ${
          checked ? "border-btn-primary bg-btn-primary" : "border-[#6d6561] bg-white hover:border-text-primary"
        }`}
      >
        {checked && <Icon name="check-white" size={14} className="motion-safe:animate-[check-pop_320ms_cubic-bezier(0.34,1.56,0.64,1)]" />}
      </span>
      <span className="pt-px md:pt-0">{children}</span>
    </label>
  );
}

// Phone hint: the question icon opens Figma's "Tooltip" (dark bubble, 18px inverse text).
function PhoneHelp() {
  return <HelpTip label="Why we ask for your phone" text="Only for order/delivery. Not shared." icon="question-24" size={24} />;
}

/** "City, ST" from a stored city id ("Los Angeles|California"). */
export const cityLine = (id: string) => {
  const c = CITIES.find((x) => x.id === id);
  return c ? `${c.title}, ${c.subtitle?.split(", ")[0]}` : id.split("|")[0];
};

export function AddressStep({ step, setStep }: { step: number; setStep: (n: number) => void }) {
  const saved = checkout.use().address;
  const [a, setA] = useState<Address>(empty);
  const [adult, setAdult] = useState(true);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [recent, setRecent] = useState<City[]>([]);
  const [cityError, setCityError] = useState(false);
  useEffect(() => {
    if (saved) setA(saved);
  }, [saved]);
  const cityPick = CITIES.find((c) => c.id === a.city) ?? null;
  // Figma Autocomplete statuses: error for text that isn't a known place, warning for addresses
  // outside the home market. A neutral hint notes that country and state were filled in from the city.
  const cityStatus: FieldStatus = cityError
    ? { tone: "error", message: "Please select a valid city" }
    : cityPick && cityPick.country !== HOME_COUNTRY
      ? { tone: "warning", message: "This address may increase shipping costs" }
      : null;
  const active = step === 1;
  const done = step > 1;
  const set = <K extends keyof Address>(k: K, v: Address[K]) => setA((s) => ({ ...s, [k]: v }));
  const touch = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));
  const pickup = a.method === "pickup";

  const errors: Record<string, string | undefined> = {
    first: a.first.trim() ? undefined : "Enter your first name",
    last: a.last.trim() ? undefined : "Enter your last name",
    street: pickup || a.street.trim().length > 3 ? undefined : "Enter your street address",
    phone: digits(a.phone).length >= 10 ? undefined : "Enter a 10-digit phone number",
    adult: adult ? undefined : "You need to be 13 or older to order",
    city: cityError && !pickup ? "Please select a valid city" : undefined,
    region: pickup || !(COUNTRIES[a.country]?.length) || a.region ? undefined : "Please select one option",
  };
  const err = (k: string) => (touched[k] ? errors[k] : undefined);
  const ok = (k: string) => touched[k] && !errors[k];

  const summary = pickup
    ? [`${a.first} ${a.last}`, "Pickup at Downtown Los Angeles Store", a.phone]
    : [`${a.first} ${a.last}`, a.street, [cityPick?.title, a.region, a.country].filter(Boolean).join(", "), a.phone];

  return (
    <section
      aria-labelledby="step-address"
      className={`flex flex-col gap-6 border-b-[0.7px] border-border-mild ${active || done ? "pb-8" : "py-12 md:py-[100px]"}`}
    >
      <div className="flex items-center gap-4 md:gap-6">
        <StepIndicator n={2} state={active ? "active" : done ? "done" : "todo"} />
        <StepTitle muted={!active && !done}>
          <span id="step-address">Address</span>
        </StepTitle>
        {(active || done) && <EditLink onClick={() => setStep(1)} />}
      </div>

      {done && (
        <div className="flex flex-col gap-8">
          <address className="flex flex-col gap-2 font-body text-base leading-6 text-text-primary not-italic">
            {summary.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </address>
          {!pickup && a.billingSame && <InlineMessage>Billing &amp; delivery address are the same</InlineMessage>}
        </div>
      )}

      {active && (
        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched({ first: true, last: true, street: true, phone: true, adult: true, region: true });
            if (Object.values(errors).some(Boolean)) {
              requestAnimationFrame(() => (document.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus());
              return;
            }
            checkout.set((s) => ({ ...s, address: a, shipping: a.method === "pickup" ? "pickup" : (s.shipping ?? "standard") }));
            setStep(2);
          }}
        >
          {/* One segmented control: a white thumb slides under the chosen option. */}
          <div role="radiogroup" aria-label="How do you want to get your order?" className="relative flex h-14 rounded-full border border-[rgb(181_170_159/0.55)] bg-[rgb(216_212_203/0.35)] p-1">
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_2px_8px_rgb(47_39_34/0.12),0_0_0_1px_rgb(47_39_34/0.08)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] ${pickup ? "translate-x-full" : "translate-x-0"}`}
            />
            <Toggle icon="truck-toggle" label="Delivery" selected={!pickup} onClick={() => set("method", "delivery")} />
            <Toggle icon="location-toggle" label="Pickup" selected={pickup} onClick={() => set("method", "pickup")} />
          </div>

          <div className="flex flex-col gap-6 pt-4">
            <div className="flex flex-col gap-6 md:flex-row md:gap-9">
              <TextField size="lg"
                label="First name"
                required
                value={a.first}
                onChange={(v) => set("first", v)}
                onBlur={touch("first")}
                leftIcon="user-input-20"
                placeholder="First name"
                autoComplete="given-name"
                error={err("first")}
                success={ok("first")}
              />
              <TextField size="lg"
                label="Last name"
                required
                value={a.last}
                onChange={(v) => set("last", v)}
                onBlur={touch("last")}
                leftIcon="user-input-20"
                placeholder="Last name"
                autoComplete="family-name"
                error={err("last")}
                success={ok("last")}
              />
            </div>

            {pickup ? (
              <div className="flex items-start gap-3 rounded-xl bg-[rgb(237_209_170/0.22)] px-5 py-4 font-body text-base leading-6 text-text-primary">
                <Icon name="location-toggle" size={24} />
                <p>
                  Downtown Los Angeles Store, 735 S Figueroa St, Los Angeles, CA 90017.
                  <span className="block text-text-secondary">Ready for pickup within 24 hours. We’ll text you when it’s ready.</span>
                </p>
              </div>
            ) : (
              <>
                <TextField size="lg"
                  label="Address"
                  required
                  value={a.street}
                  onChange={(v) => set("street", v)}
                  onBlur={touch("street")}
                  placeholder="Street address"
                  autoComplete="street-address"
                  error={err("street")}
                  success={ok("street")}
                />
                <Autocomplete
                  label="City"
                  hint={cityPick ? "We’ve auto-filled country and state based on city" : "Start typing your city (e.g. Amsterdam, New York)"}
                  selected={cityPick}
                  search={searchCities}
                  initialOptions={POPULAR}
                  recent={recent}
                  onRemoveRecent={(o) => setRecent((r) => r.filter((x) => x.id !== o.id))}
                  status={cityStatus}
                  onBlurEmpty={(typed) => {
                    // An exact, unambiguous name counts as picked; anything else needs a choice from the list.
                    const exact = CITIES.filter((c) => c.title.toLowerCase() === typed.trim().toLowerCase());
                    if (exact.length === 1) {
                      setCityError(false);
                      setA((s) => ({ ...s, city: exact[0].id, country: exact[0].country, region: exact[0].region }));
                    } else setCityError(true);
                  }}
                  onSelect={(o) => {
                    const c = o as City | null;
                    setCityError(false);
                    if (!c) return set("city", "");
                    setRecent((r) => [c, ...r.filter((x) => x.id !== c.id)].slice(0, 2));
                    setA((s) => ({ ...s, city: c.id, country: c.country, region: c.region }));
                  }}
                />
                <div className="flex flex-col gap-6 md:flex-row md:gap-9">
                  <Select
                    size="lg"
                    label="Country/Region"
                    value={a.country}
                    onChange={(v) => setA((s) => ({ ...s, country: v, region: COUNTRIES[v]?.includes(s.region) ? s.region : "" }))}
                    options={Object.keys(COUNTRIES)}
                    icon="globe"
                    flags
                    placeholder="Select country"
                  />
                  <Select
                    size="lg"
                    label="State/Region"
                    value={a.region}
                    onChange={(v) => set("region", v)}
                    onBlur={touch("region")}
                    options={COUNTRIES[a.country] ?? []}
                    placeholder="Select"
                    icon="location-toggle"
                    error={err("region")}
                    disabled={!a.country}
                  />
                </div>
              </>
            )}

            <TextField size="lg"
              label="Phone"
              required
              type="tel"
              inputMode="tel"
              value={a.phone}
              onChange={(v) => set("phone", formatPhone(v))}
              onBlur={touch("phone")}
              leftSlot={<PhoneHelp />}
              placeholder="Phone number"
              autoComplete="tel-national"
              hint="E.g. (123) 478-8890"
              error={err("phone")}
              success={ok("phone")}
            />
          </div>

          <div className="flex flex-col gap-10 pt-4 pb-4">
            <div className="flex flex-col gap-6">
              {!pickup && (
                <Check checked={a.billingSame} onChange={(v) => set("billingSame", v)}>
                  Billing and delivery address are the same
                </Check>
              )}
              <div className="flex flex-col gap-1">
                <Check
                  checked={adult}
                  onChange={(v) => {
                    setAdult(v);
                    touch("adult")();
                  }}
                >
                  I’m 13+ years old
                </Check>
                {err("adult") && <p className="pl-9 font-body text-sm leading-[18px] text-[#b42318]">{err("adult")}</p>}
              </div>
            </div>
            <fieldset className="flex flex-col gap-6">
              <legend className="mb-6 font-body text-base leading-6 text-text-primary md:text-lg">Product updates with our newsletter</legend>
              <Check checked={a.newsletter} onChange={(v) => set("newsletter", v)}>
                Receive exclusive offers and updates by email
              </Check>
            </fieldset>
          </div>

          <StepButton>Continue to shipping</StepButton>
        </form>
      )}
    </section>
  );
}
