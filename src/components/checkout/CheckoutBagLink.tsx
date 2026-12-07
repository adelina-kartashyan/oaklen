"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { bag } from "@/lib/store";

// Figma "Icon_badge": bag icon with the dark count badge, linking back to the bag.
export function CheckoutBagLink() {
  const count = bag.use().reduce((n, i) => n + i.qty, 0);
  return (
    <Link href="/bag" aria-label={`Back to shopping bag, ${count} items`} className="relative inline-flex shrink-0">
      <Icon name="bag" size={32} />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-btn-primary font-body text-[11px] leading-none font-semibold tracking-[-0.02em] text-text-inverse tabular-nums ring-2 ring-page">
          {count}
        </span>
      )}
    </Link>
  );
}
