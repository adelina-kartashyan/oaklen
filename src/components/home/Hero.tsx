"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CarouselButton } from "@/components/ui/CarouselButton";
import { catalog } from "@/lib/catalog";

// Figma "Hero": text left / image right from 1440px; image on top below that.
export function Hero() {
  const { hero } = catalog;
  const n = hero.slides.length;
  // cur: shown slide; prev: the one leaving; dir: 1 = next (comes in from the right), -1 = back.
  const [{ i, prev, dir, k }, setS] = useState({ i: 0, prev: -1, dir: 1, k: 0 });
  const show = (to: number, d: number) => setS((s) => (to === s.i ? s : { i: to, prev: s.i, dir: d, k: s.k + 1 }));
  const go = (d: number) => show((i + d + n) % n, d);

  return (
    <section className="flex flex-col gap-5 md:gap-12 desk:flex-row desk:items-center desk:justify-between desk:gap-10">
      <div className="relative w-full overflow-hidden bg-listing aspect-[354/261] md:aspect-[16/10] desk:order-2 desk:aspect-auto desk:h-[822px] desk:w-[749px] desk:shrink-0">
        {hero.slides.map((s, idx) => {
          const on = idx === i;
          const leaving = idx === prev;
          const anim = on
            ? dir > 0
              ? "motion-safe:animate-[hero-in-right_950ms_cubic-bezier(0.16,1,0.3,1)_both]"
              : "motion-safe:animate-[hero-in-left_950ms_cubic-bezier(0.16,1,0.3,1)_both]"
            : leaving
              ? dir > 0
                ? "motion-safe:animate-[hero-out-left_360ms_cubic-bezier(0.55,0,0.7,0.2)_both]"
                : "motion-safe:animate-[hero-out-right_360ms_cubic-bezier(0.55,0,0.7,0.2)_both]"
              : "";
          return (
            <div
              key={on || leaving ? `${s.src}-${k}` : s.src}
              aria-hidden={!on}
              className={`absolute inset-0 ${on ? "z-10" : leaving ? "z-0" : "invisible"} ${anim}`}
              // The old piece leaves first; the new one waits until it's gone, so they never overlap.
              style={on && prev >= 0 ? { animationDelay: "340ms" } : undefined}
            >
              <Image src={s.src} alt={s.alt} fill priority={idx === 0} sizes="(min-width: 1440px) 749px, 100vw" className="object-contain" />
            </div>
          );
        })}

        {/* Every size: the site's round arrows, bottom right */}
        <div className="absolute right-3 bottom-3 z-20 flex items-center gap-2">
          <span className="mr-1 rounded-full bg-white/85 px-2.5 py-1 font-body text-sm text-text-secondary tabular-nums" aria-live="polite">
            {i + 1} / {n}
          </span>
          <CarouselButton direction="prev" onClick={() => go(-1)} label="Previous image" />
          <CarouselButton direction="next" onClick={() => go(1)} label="Next image" />
        </div>
      </div>

      <div className="flex w-full flex-col gap-6 md:max-w-[563px] desk:order-1 desk:max-w-[680px] desk:min-w-0 desk:flex-1 desk:gap-8">
        <div className="flex flex-col gap-2.5 max-md:items-center max-md:text-center desk:gap-4">
          <p className="flex items-center justify-center gap-3 md:justify-start font-body text-[11px] whitespace-nowrap tracking-[1.2px] text-text-accent uppercase md:tracking-[2px] motion-safe:animate-[rise-in_700ms_cubic-bezier(0.16,1,0.3,1)_both] md:text-sm">
            <span aria-hidden="true" className="h-px w-8 bg-text-accent" />
            {hero.eyebrow}
          </p>
          {/* The headline is in the display font (The Seasons); the eyebrow and paragraph stay in the body font. Words rise out of their masks one by one; "Home." lands
              last in a bolder italic with an underline in the same colour that draws in under it. */}
          <h1
            className="font-display text-[46px] leading-[1.15] font-semibold md:leading-[1] tracking-[-0.01em] text-text-primary md:text-[72px] desk:text-[clamp(72px,5.1vw,88px)]"
            aria-label={`${hero.title} ${hero.accent}`}
          >
            {hero.title.split(" ").slice(0, -2).map((w, idx) => (
              <span key={idx} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <span
                  className="inline-block motion-safe:animate-[word-rise_1000ms_cubic-bezier(0.16,1,0.3,1)_both]"
                  style={{ animationDelay: `${150 + idx * 110}ms` }}
                >
                  {w}
                </span>
                {"\u00a0"}
              </span>
            ))}
            {/* On desktop the last two words stay on the same line as "Home.", so the headline is two lines. */}
            <span className="desk:whitespace-nowrap">
            {hero.title.split(" ").slice(-2).map((w, j, _a, idx = hero.title.split(" ").length - 2 + j) => (
              <span key={idx} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <span
                  className="inline-block motion-safe:animate-[word-rise_1000ms_cubic-bezier(0.16,1,0.3,1)_both]"
                  style={{ animationDelay: `${150 + idx * 110}ms` }}
                >
                  {w}
                </span>
                {"\u00a0"}
              </span>
            ))}
            <span aria-hidden className="relative -mt-[0.2em] inline-block overflow-hidden pt-[0.2em] pr-[0.12em] pb-[0.14em] align-bottom">
              <span
                className="inline-block font-display text-[1.08em] leading-[0.9] font-semibold tracking-normal text-text-accent italic motion-safe:animate-[word-rise_1100ms_cubic-bezier(0.16,1,0.3,1)_both]"
                style={{ animationDelay: `${150 + hero.title.split(" ").length * 110 + 120}ms` }}
              >
                {hero.accent}
              </span>
              <span
                className="absolute bottom-[0.02em] left-[0.02em] h-1 w-[92%] origin-left rounded-full bg-text-accent motion-safe:animate-[underline-draw_900ms_cubic-bezier(0.65,0,0.35,1)_both] md:h-[6px]"
                style={{ animationDelay: `${150 + hero.title.split(" ").length * 110 + 700}ms` }}
              />
            </span>
            </span>
          </h1>
          <p className="max-w-[480px] max-md:mx-auto font-body text-lg leading-[1.55] font-light text-text-secondary md:text-xl">{hero.body}</p>
        </div>
        <Button
          href={hero.cta.href}
          size="lg"
          icon="arrow-right"
          iconSize={32}
          className="w-full md:w-auto md:min-w-[336px] md:self-start"
        >
          {hero.cta.label}
        </Button>
      </div>
    </section>
  );
}
