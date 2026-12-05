"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge, type BadgeKind } from "@/components/ui/Badge";
import { CarouselBar, useCarousel } from "@/components/ui/Carousel";
import { FavoriteButton } from "@/components/ui/FavoriteButton";

type Pair = { id: string; name: string; image: string; badge?: string; href?: string };

// Figma "Carousel large / medium": 320px cards, progress bar and circle carousel buttons.
export function PairsCarousel({ items }: { items: Pair[] }) {
  const { ref, state, step, dragProps, dragClass } = useCarousel();

  return (
    <div className="flex flex-col gap-6">
      <div
        ref={ref}
        {...dragProps}
        className={`no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-6 overflow-x-auto px-[var(--gutter)] desk:mx-0 desk:px-0 ${dragClass}`}
      >
        {items.map((p) => (
          <article key={p.id} className="group relative flex w-[280px] shrink-0 snap-start flex-col gap-4 md:w-[320px]">
            <div className="relative h-[272px] overflow-hidden bg-listing md:h-[310px]">
              <Link href={p.href ?? "#"} aria-label={p.name} className="absolute inset-0">
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  draggable={false}
                  sizes="320px"
                  className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between">
                <div>{p.badge && <Badge kind={p.badge as BadgeKind} size="corner" />}</div>
                <div className="px-1.5 py-2">
                  <FavoriteButton id={`pair-${p.id}`} name={p.name} />
                </div>
              </div>
            </div>
            <h3 className="font-heading text-lg leading-6 text-text-primary">
              <Link href={p.href ?? "#"} className="link-draw">
                {p.name}
              </Link>
            </h3>
          </article>
        ))}
      </div>
      <CarouselBar state={state} onStep={step} label="pieces" />
    </div>
  );
}
