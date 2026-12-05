"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Collapse } from "@/components/ui/Collapse";
import { ArrowChip, arrowText } from "@/components/ui/ArrowChip";

// Product information accordion, in the same system as the Help "Common questions":
// a warm wash on hover and when open, a round plus that turns into an x, a soft divider,
// a smooth height animation and the shared arrow-chip "View details" button.
export function Accordion({
  title,
  heading,
  body,
  defaultOpen = false,
  onViewDetails,
  size = "lg",
}: {
  title: string;
  heading: string;
  body: string;
  defaultOpen?: boolean;
  onViewDetails?: () => void;
  size?: "lg" | "md";
}) {
  const [open, setOpen] = useState(defaultOpen);
  // The pop only plays after a click, not on page load.
  const [touched, setTouched] = useState(false);
  const first = useRef(open);
  useEffect(() => {
    if (open !== first.current) setTouched(true);
  }, [open]);
  const id = useId();
  const lg = size === "lg";
  return (
    <div className="border-b border-[rgb(181_170_159/0.35)]">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen(!open)}
          className={`field-row group flex w-full items-center justify-between gap-4 rounded-xl px-3 text-left transition-colors duration-300 active:bg-[rgb(237_209_170/0.45)] ${open ? "bg-[rgb(237_209_170/0.32)]" : "hover:bg-[rgb(237_209_170/0.22)]"}`}
        >
          <span
            className={`flex-1 font-body text-text-primary ${lg ? "py-5 text-lg leading-[27px] md:text-xl" : "py-3.5 text-base leading-6"} ${open ? "font-medium" : ""}`}
          >
            {title}
          </span>
          <span
            className={`flex shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color] duration-300 ${lg ? "size-9" : "size-8"} ${
              open ? "border-btn-primary bg-btn-primary" : "border-[rgb(181_170_159/0.55)] bg-white group-hover:border-text-primary"
            } ${touched ? (open ? "motion-safe:animate-[plus-pop-open_560ms_cubic-bezier(0.2,0.8,0.2,1)]" : "motion-safe:animate-[plus-pop-close_560ms_cubic-bezier(0.2,0.8,0.2,1)]") : ""}`}
          >
            <span
              className={`block transition-transform duration-[650ms] ease-[cubic-bezier(0.34,1.7,0.5,1)] motion-reduce:duration-0 ${open ? "rotate-[225deg]" : "rotate-0"}`}
            >
              <Icon name="help-plus20" size={lg ? 18 : 16} tint={open ? "#ffffff" : "#2f2722"} />
            </span>
          </span>
        </button>
      </h3>
      <Collapse open={open} id={`${id}-panel`} className="px-3">
        <div role="region" aria-labelledby={`${id}-btn`} className="flex flex-col items-start gap-2 pt-4 pb-5">
          <p className="font-body text-base leading-6 font-medium text-text-primary md:text-lg">{heading}</p>
          <p className="font-body text-base leading-6 text-text-secondary md:pr-8">{body}</p>
          {onViewDetails && (
            <button type="button" onClick={onViewDetails} className={`${arrowText} group mt-1 rounded-pill`}>
              View details
              <ArrowChip />
            </button>
          )}
        </div>
      </Collapse>
    </div>
  );
}
