"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Accordion } from "./Accordion";

type Section = { title: string; heading: string; body: string };
export type About = { paragraphs: string[]; designer: string; article: string };

// Small accordion used inside the side panel: the same accordion at a smaller size.
function PanelAccordion({ s, defaultOpen }: { s: Section; defaultOpen: boolean }) {
  return <Accordion size="md" title={s.title} heading={s.heading} body={s.body} defaultOpen={defaultOpen} />;
}

// Figma "Side-panel" (Product details): slides in from the right over a dimmed page.
function SidePanel({
  open,
  onClose,
  title,
  about,
  sections,
  expanded,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  about: About;
  sections: Section[];
  expanded: string | null;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[rgb(47_39_34/0.32)] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute top-0 right-0 flex h-full w-full max-w-[423px] flex-col gap-10 overflow-y-auto bg-white pt-6 pb-9 shadow-[0_4px_10.3px_rgb(130_115_103/0.27)] transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-end border-b border-[rgb(181_170_159/0.42)] px-[18px] pb-2">
          <button
            type="button"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            aria-label="Close"
            className="flex size-12 items-center justify-center rounded-full bg-btn-secondary transition-colors hover:bg-[rgb(216_212_203/0.6)]"
          >
            <Icon name="x" size={24} />
          </button>
        </div>
        <div className="flex flex-col gap-8 border-b-[0.7px] border-border-mild px-14 pb-8 max-md:px-8">
          <h2 className="font-body text-xl leading-[27px] text-text-primary">{title}</h2>
          <div className="flex flex-col gap-6 font-body text-base leading-6 text-text-secondary">
            {about.paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <div className="flex flex-col gap-1 font-body text-lg leading-6 text-text-secondary">
            <span>Designer</span>
            <span>{about.designer}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-body text-[10px] leading-[18px] text-text-primary">Article number</span>
            <span className="w-[148px] bg-btn-primary py-0.5 text-center font-body text-lg leading-6 font-bold text-white">
              {about.article}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1 px-11 max-md:px-5">
          {sections.map((s) => (
            <PanelAccordion key={`${s.title}-${expanded}`} s={s} defaultOpen={s.title === expanded} />
          ))}
        </div>
      </aside>
    </div>
  );
}

// The product information accordions. "View details" opens the side panel.
export function ProductInformation({ sections, about }: { sections: Section[]; about: About }) {
  const [panel, setPanel] = useState<{ open: boolean; expanded: string | null }>({ open: false, expanded: null });
  const [first, ...rest] = sections;
  return (
    <>
      <div className="-mx-3 flex flex-col gap-1">
        {sections.map((s) => (
          <Accordion
            key={s.title}
            title={s.title}
            heading={s.heading}
            body={s.body}
            onViewDetails={() => setPanel({ open: true, expanded: s === first ? null : s.title })}
          />
        ))}
      </div>
      <SidePanel
        open={panel.open}
        onClose={() => setPanel((p) => ({ ...p, open: false }))}
        title={first.title}
        about={about}
        sections={rest}
        expanded={panel.expanded}
      />
    </>
  );
}
