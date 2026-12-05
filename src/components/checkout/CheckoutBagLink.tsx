"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { bag } from "@/lib/store";

// Figma "Icon_badge": bag icon with the dark count badge, linking back to the bag.
export function CheckoutBagLink() {
  const count = bag.use().reduce((n, i) => n + i.qty, 0);
  return (
    <Link href="/bag" aria-label={`Back to shopping bag, ${count} items`} className="relative">
      <Icon name="bag" size={32} />
      {count > 0 && (
        <span className="absolute top-4 left-[18px] flex h-[19px] min-w-5 items-center justify-center rounded-2xl bg-btn-primary px-1.5 text-sm leading-none text-text-inverse">
          {count}
        </span>
      )}
    </Link>
  );
}
