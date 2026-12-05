"use client";

import { useEffect, useState } from "react";
import { checkout, SHIPPING_COST, type ShippingMethod } from "@/lib/store";
import { StepButton, StepIndicator, StepLink, StepTitle } from "./StepParts";

// Delivery date shown on the Standard option: 8 days out, written like Figma's "Wednesday, May 27".
function deliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 8);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

type Option = { id: ShippingMethod; title: string; lines: string[] };

// Figma "Delivery" card: 8px radius, 24px padding, 18px gap. Selected: 2px #2f2722 border.
// Unselected: 1px rgba(166,162,158,.82) border. Title 18px medium with the price on the right.
function DeliveryCard({
  option,
  selected,
  onSelect,
  readOnly,
  tabIndex,
}: {
  option: Option;
  selected: boolean;
  onSelect?: () => void;
  readOnly?: boolean;
  tabIndex?: number;
}) {
  const cost = SHIPPING_COST[option.id];
  const body = (
    <>
      <span className="flex w-full items-center justify-between gap-4">
        <span className="font-body text-lg leading-6 font-medium text-text-primary">{option.title}</span>
        <span className="font-body text-base leading-6 text-text-primary">{cost ? `$${cost}` : "Free"}</span>
      </span>
      <span className="flex flex-col font-body text-base leading-6 text-text-primary">
        {option.lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
    </>
  );
  const shape = "flex w-full flex-col items-start gap-[18px] rounded-2xl border-[1.5px] p-6 text-left";
  if (readOnly) return <div className={`${shape} border-[rgb(181_170_159/0.45)]`}>{body}</div>;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={tabIndex}
      onClick={onSelect}
      className={`${shape} transition-[border-color,box-shadow,background-color,transform] duration-200 ease-out outline-none motion-safe:active:scale-[0.99] focus-visible:shadow-[0_0_0_4px_rgb(237_209_170/0.55)] ${
        selected
          ? "border-text-primary bg-[rgb(237_209_170/0.18)]"
          : "border-[rgb(181_170_159/0.6)] hover:border-text-secondary hover:bg-[rgb(237_209_170/0.1)]"
      }`}
    >
      {body}
    </button>
  );
}

function useShippingOptions(): Option[] {
  const [date, setDate] = useState("");
  useEffect(() => setDate(deliveryDate()), []);
  return [
    { id: "standard", title: "Standard delivery", lines: [date] },
    {
      id: "pickup",
      title: "Pickup",
      lines: ["Downtown Los Angeles Store", "735 S Figueroa St", "Los Angeles, CA 90017", "Ready for pickup: Within 24 hours"],
    },
  ];
}

/** The chosen shipping option as a read-only card (used on the review page). */
export function ShippingSummary() {
  const options = useShippingOptions();
  const choice = checkout.use().shipping ?? "standard";
  return <DeliveryCard option={options.find((o) => o.id === choice)!} selected readOnly />;
}

// Figma "Checkout_03": step 3 lists Standard delivery and Pickup; the chosen one is outlined.
// Done: only the chosen option stays, and "Show all" reopens the step.
export function ShippingStep({ step, setStep }: { step: number; setStep: (n: number) => void }) {
  const info = checkout.use();
  const options = useShippingOptions();
  const active = step === 2;
  const done = step > 2;
  const choice: ShippingMethod = info.shipping ?? "standard";
  const choose = (id: ShippingMethod) => checkout.set((s) => ({ ...s, shipping: id }));

  return (
    <section
      aria-labelledby="step-shipping"
      className={`flex flex-col gap-6 border-b-[0.7px] border-border-mild ${active || done ? "pb-8" : "py-12 md:py-[100px]"}`}
    >
      <div className="flex items-center gap-4 md:gap-6">
        <StepIndicator n={3} state={active ? "active" : done ? "done" : "todo"} />
        <StepTitle muted={!active && !done}>
          <span id="step-shipping">Shipping</span>
        </StepTitle>
        {done && <StepLink onClick={() => setStep(2)}>Show all</StepLink>}
      </div>

      {done && <DeliveryCard option={options.find((o) => o.id === choice)!} selected readOnly />}

      {active && (
        <form
          className="flex flex-col gap-[60px]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!info.shipping) choose(choice);
            setStep(3);
          }}
        >
          <div
            role="radiogroup"
            aria-label="Shipping method"
            className="flex flex-col gap-2"
            onKeyDown={(e) => {
              if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
              e.preventDefault();
              const group = e.currentTarget;
              const i = options.findIndex((o) => o.id === choice);
              const next = options[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : options.length - 1)) % options.length];
              choose(next.id);
              requestAnimationFrame(() => (group.querySelector("[aria-checked=true]") as HTMLElement | null)?.focus());
            }}
          >
            {options.map((o) => (
              <DeliveryCard key={o.id} option={o} selected={o.id === choice} tabIndex={o.id === choice ? 0 : -1} onSelect={() => choose(o.id)} />
            ))}
          </div>
          <StepButton>Continue to payment</StepButton>
        </form>
      )}
    </section>
  );
}
