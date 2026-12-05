"use client";

import { Children } from "react";
import { CarouselBar, useCarousel } from "@/components/ui/Carousel";

// Below desktop, the category, room and help sections become a swipeable
// row with the site's carousel bar. From 1440px up they are a plain grid.
export function Rail({
  children,
  desktopCols,
  gapClass = "gap-4 md:gap-5 desk:gap-x-8",
  itemClass = "w-[90%] md:w-[44%] lg:w-[31%]",
  label = "items",
}: {
  children: React.ReactNode;
  desktopCols: 3 | 4;
  gapClass?: string;
  itemClass?: string;
  label?: string;
}) {
  const { ref, state, step, dragProps, dragClass } = useCarousel();
  const colCls = desktopCols === 4 ? "desk:grid-cols-4" : "desk:grid-cols-3";

  return (
    <div className="flex flex-col gap-5">
      <div
        ref={ref}
        {...dragProps}
        className={`no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto px-[var(--gutter)] desk:mx-0 desk:grid desk:overflow-visible desk:px-0 ${dragClass} ${colCls} ${gapClass}`}
      >
        {Children.map(children, (child) => (
          <div className={`shrink-0 snap-start desk:w-auto ${itemClass}`}>{child}</div>
        ))}
      </div>
      <CarouselBar state={state} onStep={step} label={label} className="desk:hidden" />
    </div>
  );
}
