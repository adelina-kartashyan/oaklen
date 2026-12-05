"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Badge } from "@/components/ui/Badge";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { Icon } from "@/components/ui/Icon";
import { formatPrice, type Product } from "@/lib/catalog";
import { bag } from "@/lib/store";
import pdp from "@/data/pdp.json";
import { Stepper } from "./Stepper";
import { ArrowChip, arrowText } from "@/components/ui/ArrowChip";
import { CarouselArrow } from "@/components/ui/Carousel";

// Products with a full gallery on their product page show the same photos here.
const galleries = pdp.details as Record<string, { gallery?: { src: string; fit?: string }[] }>;

/*
 * Figma "Quick view" (Oaklen prototype page, next to the shop help page).
 * Desktop: a 1024px dialog. Thumbnails in a column, the main image with the heart, then badge, name,
 * rating, price with "Save $x", colour swatches, quantity + Add to bag, three reassurance lines and
 * "View full details". Phones: the same content as a sheet that slides up, thumbnails in a row.
 * Accessibility: role="dialog" with aria-modal, focus moves to the close button, Tab stays inside,
 * Escape or the backdrop closes it, and focus returns to the "Quick view" button.
 */

const colourNames: Record<string, string> = {
  "#81B0D4A8": "Sky", "#9FE06E3B": "Sage", "#A095FE": "Lilac", "#A4EBCA": "Mint", "#B2A79F": "Stone",
  "#BFA38B": "Oak", "#BFA57180": "Olive", "#CED3D6": "Mist", "#CFBCA7BD": "Taupe", "#D59E5045": "Honey",
  "#D8E1E8": "Fog", "#E6E0D5DE": "Linen", "#EDD9C4D6": "Beige", "#EEE3CEA1": "Oat", "#F9F2E1": "Sand",
  "#FD95AD3B": "Blush", "#FFC832": "Mustard", "#FFD9D9C7": "Rose", "#FFE1ACF5": "Butter", "#FFEBEB": "Petal",
  "#FFECB4": "Cream",
};
const nameOf = (c: string, i: number) => colourNames[c.toUpperCase()] ?? `Colour ${i + 1}`;

export function QuickView({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [img, setImg] = useState(0);
  const [colour, setColour] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const thumbs = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  // Room and close-up photos fill the frame ("cover"); cut-outs on the grey background stay whole ("contain").
  const shots = galleries[product.id]?.gallery ?? (product.images.length ? product.images : [""]).map((src) => ({ src, fit: "contain" }));
  const images = shots.map((g) => g.src);
  const fit = (i: number) => (shots[i]?.fit === "cover" ? "object-cover" : "object-contain");
  const save = product.compareAt ? product.compareAt - product.price : 0;

  useEffect(() => {
    if (!open) return;
    setImg(0);
    setAdded(false);
    const back = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => closeBtn.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")].filter((x) => x.offsetParent);
      if (!f.length) return;
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? f[f.length - 1] : f[0]).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      back?.focus();
    };
  }, [open, onClose]);

  const go = (d: number) => {
    const n = (img + d + images.length) % images.length;
    setImg(n);
    (thumbs.current?.children[n] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  if (!open) return null;

  const add = () => {
    const c = nameOf(product.swatches[colour] ?? "", colour);
    const key = [product.id, c].join("|");
    bag.set((items) => {
      const found = items.find((i) => i.key === key);
      if (found) return items.map((i) => (i.key === key ? { ...i, qty: Math.min(10, i.qty + qty) } : i));
      return [...items, { key, id: product.id, name: product.name, price: product.price, compareAt: product.compareAt, image: images[0], qty, material: "", color: c }];
    });
    setAdded(true);
  };

  // Rendered into <body> so the product card's hover styles can't leak into the dialog.
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6">
      <div onClick={onClose} className="absolute inset-0 bg-[rgb(47_39_34/0.4)] motion-safe:animate-[fade-in_200ms_ease-out]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="no-scrollbar relative flex max-h-[92vh] w-full flex-col overflow-y-auto rounded-t-3xl bg-white px-5 pt-4 pb-8 shadow-[0_4px_10.3px_rgb(130_115_103/0.27)] motion-safe:animate-[sheet-up_320ms_cubic-bezier(0.2,0.8,0.2,1)] md:max-w-[1024px] md:rounded-[14px] md:px-8 md:pt-6 md:pb-12 lg:px-14 lg:pb-16 md:motion-safe:animate-[dropdown-in_240ms_cubic-bezier(0.2,0.8,0.2,1)]"
      >
        <span aria-hidden="true" className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-[rgb(181_170_159/0.6)] md:hidden" />
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 flex size-12 shrink-0 items-center justify-center rounded-full border border-[rgb(166_162_158/0.82)] bg-white transition-colors hover:bg-[rgb(237_209_170/0.28)] md:static md:-mr-3 md:self-end lg:-mr-8"
        >
          <Icon name="x" size={24} />
        </button>

        <div className="flex flex-col gap-6 md:flex-row md:gap-[27px]">
          {/* Gallery: thumbnails (column on desktop, row on phones) and the main image */}
          <div className="flex flex-col-reverse gap-3 md:h-[540px] md:w-[min(512px,50%)] md:shrink-0 md:flex-row md:gap-6">
            {images.length > 1 && (
              <div ref={thumbs} className="no-scrollbar flex gap-2 overflow-x-auto md:flex-col md:overflow-x-visible md:overflow-y-auto" role="group" aria-label="Product images">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setImg(i)}
                    aria-label={`Image ${i + 1} of ${images.length}`}
                    aria-pressed={img === i}
                    className={`relative size-16 shrink-0 overflow-hidden rounded-xl bg-[rgb(121_114_103/0.07)] transition-shadow md:size-[100px] ${
                      img === i ? "shadow-[inset_0_0_0_1px_#827367]" : "hover:shadow-[inset_0_0_0_1px_rgb(181_170_159/0.65)]"
                    }`}
                  >
                    <img src={src} alt="" className={`size-full ${fit(i)}`} />
                  </button>
                ))}
              </div>
            )}
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-[rgb(121_114_103/0.07)] md:aspect-auto md:h-full md:flex-1">
              {/* Room and close-up shots fill the frame; grey-background cut-outs are shown whole. */}
              <img
                key={img}
                src={images[img]}
                alt={`${product.name}, image ${img + 1} of ${images.length}`}
                className={`absolute inset-0 size-full ${fit(img)} motion-safe:animate-[fade-in_300ms_ease-out]`}
                onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  const dx = e.changedTouches[0].clientX - touch.current;
                  if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
                }}
              />
              {images.length > 1 && (
                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                  <span aria-live="polite" className="rounded-full bg-white/90 px-2.5 py-1 font-body text-xs tabular-nums text-text-primary">
                    {img + 1} / {images.length}
                  </span>
                  <CarouselArrow direction="prev" label="Previous image" onClick={() => go(-1)} />
                  <CarouselArrow direction="next" label="Next image" onClick={() => go(1)} />
                </div>
              )}
              <div className="absolute top-0 right-0 px-1.5 py-2">
                <FavoriteButton id={product.id} name={product.name} />
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {product.badge && (
              <div>
                <Badge kind={product.badge} size="md" />
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              <h2 id={titleId} className="font-heading text-[28px] leading-9 font-medium text-text-primary md:text-[32px]">
                {product.name}
              </h2>
              <div className="flex items-center gap-2">
                <span className="flex gap-0.5" role="img" aria-label={`Rated ${product.rating} out of 5`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Icon key={i} name={product.rating >= i + 1 ? "star" : product.rating >= i + 0.5 ? "star-half" : "star-empty"} size={16} />
                  ))}
                </span>
                <span className="font-body text-base font-semibold text-text-primary">{product.rating.toFixed(1)}</span>
                <span className="font-body text-base text-text-secondary">({product.reviews} reviews)</span>
              </div>
            </div>

            <div className="flex flex-col gap-1 pb-1">
              {product.compareAt && (
                <s className="font-body text-lg text-[#6d6561]">
                  <span className="sr-only">Was </span>
                  {formatPrice(product.compareAt)}
                </s>
              )}
              <div className="flex items-center gap-2">
                <span className="font-body text-2xl leading-[30px] tabular-nums text-text-primary">
                  {product.compareAt && <span className="sr-only">Now </span>}
                  {formatPrice(product.price)}
                </span>
                {save > 0 && (
                  <span className="rounded-lg border-[0.7px] border-[#5aa17d] bg-[rgb(185_228_198/0.28)] px-2 py-1 font-body text-sm leading-[18px] font-semibold text-[#10654d]">
                    Save {formatPrice(save)}
                  </span>
                )}
              </div>
            </div>

            {product.swatches.length > 0 && (
              <fieldset className="border-y border-[rgb(181_170_159/0.42)]">
                <legend className="sr-only">Colour</legend>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-heading text-base text-text-primary">Colour</span>
                  <span className="font-body text-base font-medium text-text-secondary">{nameOf(product.swatches[colour], colour)}</span>
                </div>
                <div className="flex flex-wrap gap-4 pt-3 pb-3" role="radiogroup" aria-label="Colour">
                  {product.swatches.map((c, i) => (
                    <button
                      key={c + i}
                      type="button"
                      role="radio"
                      aria-checked={colour === i}
                      aria-label={nameOf(c, i)}
                      onClick={() => setColour(i)}
                      className="group flex w-14 flex-col items-center gap-2 outline-none"
                    >
                      <span
                        className={`flex size-11 items-center justify-center rounded-full transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.7,0.5,1)] ${
                          colour === i
                            ? "shadow-[inset_0_0_0_1px_rgb(47_39_34/0.12),0_0_0_3px_#fffefc,0_0_0_4.5px_#2f2722]"
                            : "shadow-[inset_0_0_0_1px_rgb(47_39_34/0.12)] group-hover:scale-110 group-focus-visible:shadow-[inset_0_0_0_1px_rgb(47_39_34/0.12),0_0_0_3px_#fffefc,0_0_0_4.5px_#99743d]"
                        }`}
                        style={{ background: c }}
                      >
                        {colour === i && <Icon name="check" size={22} className="motion-safe:animate-[pop-in_300ms_cubic-bezier(0.34,1.7,0.5,1)]" />}
                      </span>
                      <span className={`font-body text-xs leading-4 ${colour === i ? "font-bold text-text-primary" : "text-text-secondary"}`}>{nameOf(c, i)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="flex items-center gap-4 pt-1 md:gap-6">
              <Stepper value={qty} onChange={setQty} size="md" className="shrink-0" />
              <button
                type="button"
                onClick={add}
                className="btn-liquid inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-btn-primary px-5 font-heading text-base whitespace-nowrap text-text-inverse"
              >
                {added ? "Added" : "Add to bag"}
                <Icon name={added ? "check-white" : "bag-btn"} size={added ? 20 : 24} />
              </button>
            </div>
            <p role="status" className={`flex items-center gap-2 font-body text-sm text-[#10654d] ${added ? "" : "sr-only"}`}>
              {added && (
                <>
                  <Icon name="check-circle" size={20} />
                  Added to your bag.
                  <Link href="/bag" className="font-medium text-text-primary underline underline-offset-4">
                    View bag
                  </Link>
                </>
              )}
            </p>

            <ul className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
              {[
                { icon: "qv-truck", text: "Free delivery" },
                { icon: "qv-history", text: "30-day returns" },
                { icon: "qv-shield", text: "10-year guarantee" },
              ].map((x) => (
                <li key={x.text} className="flex items-center gap-1.5 font-body text-sm text-text-primary">
                  <Icon name={x.icon} size={20} />
                  {x.text}
                </li>
              ))}
            </ul>

            {/* Secondary action: the site's text button with a round arrow chip, so it reads as a
                way onward without competing with Add to bag. */}
            <Link href={`/products/${product.id}`} className={`group self-start ${arrowText}`}>
              View full details
              <ArrowChip />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
