"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Badge, type BadgeKind } from "@/components/ui/Badge";
import { CarouselArrow } from "@/components/ui/Carousel";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { ViewIn3DButton } from "./ViewIn3D";

export type GalleryImage = { src: string; alt: string; fit: "contain" | "cover" };

// Figma "Product image carousel": main image with badge, favorite, "View in 3d"
// and carousel buttons, then a row of "Card product page" thumbnails.
export function ProductGallery({
  images,
  badge,
  productId,
  productName,
}: {
  images: GalleryImage[];
  badge?: BadgeKind;
  productId: string;
  productName: string;
}) {
  // i: shown image; prev: the one leaving; dir: 1 = next, -1 = back; k re-keys the animation.
  const [{ i: index, prev, dir, k }, setS] = useState({ i: 0, prev: -1, dir: 1, k: 0 });
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, x: 0, left: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  // Mouse drag-to-scroll for the thumbnail row (touch scrolls natively).
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !thumbs.current) return;
    drag.current = { active: true, x: e.clientX, left: thumbs.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active || !thumbs.current) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
      thumbs.current.setPointerCapture(e.pointerId);
    }
    if (d.moved) thumbs.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    drag.current.active = false;
    setDragging(false);
  };
  // A drag should not also select the thumbnail it ends on.
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  const go = (i: number, d?: number) => {
    const next = (i + images.length) % images.length;
    setS((s) => (next === s.i ? s : { i: next, prev: s.i, dir: d ?? (i > s.i ? 1 : -1), k: s.k + 1 }));
    const el = thumbs.current?.children[next] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  };

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <div
        className="relative flex h-[420px] touch-pan-y flex-col justify-between overflow-hidden bg-listing select-none md:h-[600px] lg:h-[696px]"
        aria-roledescription="carousel"
        aria-label={`${productName} images`}
        // Swipe (touch or mouse) to move between images; the same slide-and-tilt as the home hero.
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (swipe.current = null)}
      >
        {images.map((img, idx) => {
          const on = idx === index;
          const leaving = idx === prev;
          if (!on && !leaving) return null;
          const anim = on
            ? prev < 0
              ? ""
              : dir > 0
                ? "motion-safe:animate-[hero-in-right_800ms_cubic-bezier(0.16,1,0.3,1)_both]"
                : "motion-safe:animate-[hero-in-left_800ms_cubic-bezier(0.16,1,0.3,1)_both]"
            : dir > 0
              ? "motion-safe:animate-[hero-out-left_320ms_cubic-bezier(0.55,0,0.7,0.2)_both]"
              : "motion-safe:animate-[hero-out-right_320ms_cubic-bezier(0.55,0,0.7,0.2)_both]";
          return (
            <div
              key={`${img.src}-${k}`}
              aria-hidden={!on}
              className={`pointer-events-none absolute inset-0 ${on ? "z-[1]" : "z-0"} ${anim}`}
              style={on && prev >= 0 ? { animationDelay: "300ms" } : undefined}
            >
              <Image
                src={img.src}
                alt={on ? img.alt : ""}
                fill
                draggable={false}
                priority={idx === 0}
                sizes="(min-width: 1440px) 812px, 100vw"
                className={img.fit === "cover" ? "object-cover" : "object-contain"}
              />
            </div>
          );
        })}

        <div className="relative z-[2] flex items-start justify-between">
          <div>{badge && <Badge kind={badge} size="md" />}</div>
          <div className="px-1.5 py-2">
            <FavoriteButton id={productId} name={productName} size="lg" />
          </div>
        </div>

        <div className="relative z-[2] flex items-end justify-between gap-3 px-3 py-3 md:px-4">
          <ViewIn3DButton images={images} productName={productName} />
          <div className="flex items-center gap-2">
            <span className="mr-1 rounded-full bg-white/85 px-2.5 py-1 font-body text-sm text-text-secondary tabular-nums" aria-live="polite">
              {index + 1} / {images.length}
            </span>
            <CarouselArrow direction="prev" onClick={() => go(index - 1, -1)} label="Previous image" />
            <CarouselArrow direction="next" onClick={() => go(index + 1, 1)} label="Next image" />
          </div>
        </div>
      </div>

      <div
        ref={thumbs}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        className={`no-scrollbar flex gap-3 overflow-x-auto select-none ${
          dragging ? "cursor-grabbing" : "max-md:snap-x max-md:snap-mandatory md:cursor-grab"
        }`}
      >
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${img.alt}`}
            aria-current={i === index}
            className="group relative h-[220px] w-[calc(50%-6px)] shrink-0 snap-start overflow-hidden bg-listing md:w-[188px] md:cursor-[inherit]"
          >
            <Image
              src={img.src}
              alt=""
              fill
              sizes="188px"
              draggable={false}
              className={img.fit === "cover" ? "object-cover" : "object-contain"}
            />
            {/* Figma "Selection border": strong dark when selected, primary/press gold on hover */}
            <span
              className={`absolute inset-x-0 bottom-0 h-1 transition-opacity ${
                i === index ? "bg-btn-primary" : "bg-[#d29d47] opacity-0 group-hover:opacity-100"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
