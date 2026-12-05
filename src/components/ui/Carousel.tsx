"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

// One carousel pattern for the whole site.
// - The row scrolls natively on touch and snaps to cards.
// - With a mouse, the row can be dragged; a drag never fires the click underneath.
// - Below the row: a thin line with a short dark thumb that slides with the scroll,
//   and round arrows on the right. At the start only "next" shows; once you move,
//   "previous" slides in; at the end "next" is disabled.

export type CarouselState = { start: boolean; end: boolean; pos: number; thumb: number; scrollable: boolean };

export function useCarousel<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<CarouselState>({ start: true, end: false, pos: 0, thumb: 0.2, scrollable: false });
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const scrollable = max > 4;
    const visible = el.clientWidth / el.scrollWidth;
    setState({
      scrollable,
      start: el.scrollLeft <= 4,
      end: !scrollable || el.scrollLeft >= max - 4,
      pos: scrollable ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0,
      // A short thumb: about the share that is visible, kept between 12% and 24% of the line.
      thumb: Math.min(0.24, Math.max(0.12, visible * 0.5)),
    });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    const ro = typeof ResizeObserver !== "undefined" && el ? new ResizeObserver(update) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const stepSize = () => {
    const el = ref.current;
    if (!el) return 0;
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return first ? first.offsetWidth + gap : el.clientWidth * 0.8;
  };

  const step = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * stepSize(), behavior: "smooth" });

  // Mouse drag. Touch and pen keep native scrolling.
  const settle = () => {
    const el = ref.current;
    if (!el) return;
    const s = stepSize();
    const target = s ? Math.round(el.scrollLeft / s) * s : el.scrollLeft;
    el.scrollTo({ left: target, behavior: "smooth" });
    window.setTimeout(() => {
      if (ref.current) ref.current.style.scrollSnapType = "";
    }, 450);
  };

  const dragProps = {
    onPointerDown: (e: React.PointerEvent<T>) => {
      const el = ref.current;
      if (!el || e.pointerType !== "mouse" || e.button !== 0 || el.scrollWidth <= el.clientWidth + 4) return;
      drag.current = { on: true, x: e.clientX, left: el.scrollLeft, moved: false };
    },
    onPointerMove: (e: React.PointerEvent<T>) => {
      const d = drag.current;
      const el = ref.current;
      if (!d.on || !el) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) > 5) {
        d.moved = true;
        setDragging(true);
        el.style.scrollSnapType = "none";
        el.setPointerCapture(e.pointerId);
      }
      if (d.moved) el.scrollLeft = d.left - dx;
    },
    onPointerUp: (e: React.PointerEvent<T>) => {
      const d = drag.current;
      if (!d.on) return;
      d.on = false;
      if (d.moved) {
        ref.current?.releasePointerCapture?.(e.pointerId);
        setDragging(false);
        settle();
      }
    },
    onPointerCancel: () => {
      if (drag.current.moved) settle();
      drag.current.on = false;
      setDragging(false);
    },
    onClickCapture: (e: React.MouseEvent<T>) => {
      if (drag.current.moved) {
        e.preventDefault();
        e.stopPropagation();
        drag.current.moved = false;
      }
    },
    onDragStart: (e: React.DragEvent<T>) => e.preventDefault(),
    onScroll: update,
  };

  const dragClass = state.scrollable ? (dragging ? "cursor-grabbing select-none" : "cursor-grab") : "";

  return { ref, state, step, dragProps, dragClass };
}

export function CarouselArrow({
  direction,
  onClick,
  disabled,
  label,
  className = "",
}: {
  direction: "prev" | "next";
  onClick?: () => void;
  disabled?: boolean;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`group/arr flex size-11 shrink-0 items-center justify-center rounded-full border border-[rgb(181_170_159/0.55)] bg-white text-text-primary transition-[border-color,opacity,transform] duration-300 hover:border-text-primary focus-visible:border-text-primary active:scale-95 disabled:pointer-events-none disabled:opacity-35 ${className}`}
    >
      {/* No fill on hover (it reads as see-through over photos): the stroke darkens instead. */}
      <Icon name={direction === "prev" ? "chevron-left" : "chevron-right"} size={22} />
    </button>
  );
}

export function CarouselBar({
  state,
  onStep,
  label = "items",
  className = "",
}: {
  state: CarouselState;
  onStep: (dir: 1 | -1) => void;
  label?: string;
  className?: string;
}) {
  if (!state.scrollable) return null;
  return (
    <div className={`flex items-center gap-5 ${className}`}>
      <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-[rgb(229_224_213/0.9)]" aria-hidden="true">
        <span
          className="absolute inset-y-0 rounded-full bg-btn-primary transition-[left] duration-300 ease-out"
          style={{ width: `${state.thumb * 100}%`, left: `${state.pos * (1 - state.thumb) * 100}%` }}
        />
      </div>
      <div className="flex items-center gap-2">
        <span
          className={`grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
            state.start ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] opacity-100"
          }`}
        >
          <span className="overflow-hidden">
            <CarouselArrow
              direction="prev"
              onClick={() => onStep(-1)}
              disabled={state.start}
              label={`Previous ${label}`}
              className={state.start ? "invisible" : ""}
            />
          </span>
        </span>
        <CarouselArrow direction="next" onClick={() => onStep(1)} disabled={state.end} label={`Next ${label}`} />
      </div>
    </div>
  );
}
