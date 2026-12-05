"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/Icon";

// Delivery card in the Oaklen system: warm wash panel, round icon tiles, pill field with the
// shared focus ring, and a quiet footnote.
export function DeliverySelector({
  title,
  eta,
  location,
  note,
}: {
  title: string;
  eta: string;
  location: string;
  note: string;
}) {
  const [value, setValue] = useState(location);
  const id = useId();
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-5 rounded-2xl border border-[rgb(181_170_159/0.45)] bg-[rgb(237_209_170/0.16)] p-5 md:p-6"
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.55)]">
          <Icon name="truck" size={22} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 id={`${id}-title`} className="font-heading text-lg leading-6 text-text-primary">
            {title}
          </h2>
          <p className="font-body text-sm leading-5 text-text-secondary">{eta}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-zip`} className="font-body text-sm leading-5 text-text-secondary">
          Deliver to
        </label>
        <div className="flex h-12 items-center gap-2.5 rounded-pill border-[0.8px] border-border-input bg-white pr-2 pl-4 transition-[border-color,box-shadow] duration-200 hover:border-text-secondary focus-within:border-text-accent focus-within:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]">
          <Icon name="location-20" size={20} />
          <input
            id={`${id}-zip`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="postal-code"
            className="min-w-0 flex-1 bg-transparent font-body text-base leading-6 text-text-primary outline-none placeholder:text-placeholder"
            placeholder="City or ZIP code"
          />
          {value && (
            <button
              type="button"
              onClick={() => setValue("")}
              aria-label="Clear location"
              className="flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[rgb(237_209_170/0.4)] active:bg-[rgb(237_209_170/0.6)]"
            >
              <Icon name="x" size={16} />
            </button>
          )}
        </div>
      </div>

      <p className="flex items-center gap-2 border-t border-[rgb(181_170_159/0.35)] pt-4 font-body text-sm leading-5 text-text-secondary">
        <Icon name="info" size={20} />
        {note}
      </p>
    </section>
  );
}
