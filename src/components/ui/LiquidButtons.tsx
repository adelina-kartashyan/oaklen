"use client";

import { useEffect } from "react";

// Pressing a .btn-liquid button drops the dark wave from the top while the button shrinks;
// the gold hover returns once the pointer leaves and comes back.
export function LiquidButtons() {
  useEffect(() => {
    const up = (e: PointerEvent) => (e.target as Element | null)?.closest?.(".btn-liquid")?.setAttribute("data-liquid-done", "");
    const out = (e: PointerEvent) => {
      const b = (e.target as Element | null)?.closest?.(".btn-liquid");
      if (b && !b.contains(e.relatedTarget as Node | null)) b.removeAttribute("data-liquid-done");
    };
    const blur = (e: FocusEvent) => (e.target as Element | null)?.closest?.(".btn-liquid")?.removeAttribute("data-liquid-done");
    document.addEventListener("pointerdown", up);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusout", blur);
    return () => {
      document.removeEventListener("pointerdown", up);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusout", blur);
    };
  }, []);
  return null;
}
