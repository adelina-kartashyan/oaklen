"use client";

import { useEffect, useState } from "react";

// Animated show/hide for a block of content: height eases open from 0 (CSS grid 0fr → 1fr) while
// the content fades and slides in. Closed content stays mounted but inert, so it can't be tabbed to.
// Overflow is only clipped while moving, so focus rings and tooltips aren't cut off once it's open.
export function Collapse({ open, id, children, className = "" }: { open: boolean; id?: string; children: React.ReactNode; className?: string }) {
  const [settled, setSettled] = useState(open);
  useEffect(() => {
    if (!open) setSettled(false);
  }, [open]);
  return (
    <div
      id={id}
      inert={!open}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && open) setSettled(true);
      }}
      className={`grid grid-cols-[minmax(0,1fr)] motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className={`min-h-0 min-w-0 ${open && settled ? "overflow-visible" : "overflow-hidden"}`}>
        <div
          className={`motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)] ${open ? "translate-y-0" : "-translate-y-2"} ${className}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
