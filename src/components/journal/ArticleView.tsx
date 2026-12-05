"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { PairsCarousel } from "@/components/product/PairsCarousel";
import { btn } from "@/components/ui/buttons";
import { catalog } from "@/lib/catalog";
import { formatDate, storyBySlug, stories, type Block, type Story } from "@/lib/journal";
import { StoryCard, TopicTag } from "./JournalView";

/*
 * A Journal story. A calm reading column (body font, Real Head Pro headings), a contents list
 * that follows you on wide screens, the pieces mentioned in a carousel, a quiet designer note
 * and more stories to keep reading. A thin bar at the top shows how far you've read.
 */

const anchor = (t: string) =>
  t
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function Body({ b }: { b: Block }) {
  switch (b.type) {
    case "p":
      return <p className="font-body text-lg leading-8 text-text-primary">{b.text}</p>;
    case "h2":
      return (
        <h2 id={anchor(b.text)} className="scroll-mt-32 pt-4 font-heading text-[26px] leading-8 font-medium text-text-primary md:text-[28px] md:leading-9">
          {b.text}
        </h2>
      );
    case "list":
      return (
        <ul className="flex flex-col divide-y divide-[rgb(181_170_159/0.35)] border-y border-[rgb(181_170_159/0.35)]">
          {b.items.map((t) => (
            <li key={t} className="flex gap-3 py-3 font-body text-lg leading-7 text-text-primary">
              <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-text-accent" />
              {t}
            </li>
          ))}
        </ul>
      );
    case "tip":
      return (
        <aside className="rounded-2xl bg-[rgb(237_209_170/0.22)] p-5 md:p-6">
          <p className="font-heading text-lg font-medium text-text-primary">{b.title}</p>
          <p className="mt-1 font-body text-base leading-7 text-text-secondary">{b.text}</p>
        </aside>
      );
    case "quote":
      return (
        <figure className="my-2 border-l-2 border-text-accent pl-6">
          <blockquote className="font-heading text-[22px] leading-8 font-normal text-text-primary md:text-2xl md:leading-9">“{b.text}”</blockquote>
          <figcaption className="mt-3 font-body text-sm text-text-secondary">{b.by}</figcaption>
        </figure>
      );
    case "figure":
      return (
        <figure className="flex flex-col gap-3">
          <img src={b.image} alt={b.alt} className="aspect-[16/10] w-full rounded-2xl object-cover" />
          <figcaption className="font-body text-sm text-text-secondary">{b.caption}</figcaption>
        </figure>
      );
  }
}

function ReadingBar() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setP(max > 0 ? Math.min(1, scrollY / max) : 0);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div className="h-full origin-left bg-text-accent" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

export function ArticleView({ slug }: { slug: string }) {
  const [current, setCurrent] = useState(slug);
  // In the single-file preview every story opens one page; ?a=<slug> picks which one.
  useEffect(() => {
    const a = new URLSearchParams(location.search).get("a");
    if (a && storyBySlug(a)) setCurrent(a);
  }, []);
  const s = storyBySlug(current) as Story;
  const heads = s.body.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");
  const pieces = s.pieces
    .map((id) => catalog.products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map((p) => ({ id: p.id, name: p.name, image: p.images[0], badge: p.badge, href: `/products/${p.id}` }));
  const more = [...stories.filter((x) => x.slug !== s.slug && x.topic === s.topic), ...stories.filter((x) => x.slug !== s.slug && x.topic !== s.topic)].slice(0, 3);

  return (
    <article className="flex flex-col gap-12 md:gap-16">
      <ReadingBar />
      <header className="flex w-full max-w-[880px] flex-col items-start gap-5">
        <TopicTag topic={s.topic} />
        <h1 className="type-page text-text-primary">{s.title}</h1>
        <p className="type-body-md text-text-secondary">{s.excerpt}</p>
        <div className="flex items-center gap-3">
          <img src={s.author.avatar} alt="" className="size-11 rounded-full object-cover" />
          <div className="flex flex-col">
            <span className="font-body text-sm font-medium text-text-primary">
              {s.author.name}, {s.author.role}
            </span>
            <span className="font-body text-sm text-text-secondary">
              <time dateTime={s.date}>{formatDate(s.date)}</time> · {s.minutes} min read
            </span>
          </div>
        </div>
      </header>

      <img src={s.image} alt={s.alt} className={`aspect-[16/9] w-full rounded-3xl bg-listing ${s.fit === "contain" ? "object-contain p-10" : "object-cover"}`} />

      <div className="grid w-full max-w-[1080px] gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        {heads.length > 1 ? (
          <nav aria-label="In this story" className="lg:sticky lg:top-32 lg:self-start">
            <p className="font-heading text-base font-medium text-text-primary">In this story</p>
            <ol className="mt-3 flex flex-col gap-2 border-l border-[rgb(181_170_159/0.45)] pl-4">
              {heads.map((h) => (
                <li key={h.text}>
                  <a href={`#${anchor(h.text)}`} className="link-draw font-body text-sm leading-6 text-text-secondary hover:text-text-primary">
                    {h.text.replace(/^\d+\.\s*/, "")}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <span className="hidden lg:block" />
        )}
        <div className="flex max-w-[680px] flex-col gap-6">
          {s.body.map((b, i) => (
            <Body key={i} b={b} />
          ))}
        </div>
      </div>

      {pieces.length > 0 && (
        <section aria-labelledby="pieces-title" className="flex flex-col gap-6">
          <h2 id="pieces-title" className="type-h2 text-text-primary">
            Shop the pieces in this story
          </h2>
          <PairsCarousel items={pieces} />
        </section>
      )}

      <div className="flex flex-col items-start gap-5 border-y border-[rgb(181_170_159/0.45)] py-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <img src="/images/help-expert.webp" alt="" className="size-14 rounded-full object-cover" />
          <div className="flex flex-col gap-1">
            <p className="type-h8 leading-6 text-text-primary">Want help applying this to your room?</p>
            <p className="font-body text-base text-text-secondary">Book a free 30-minute session with one of our designers.</p>
          </div>
        </div>
        <Link href="/design#session" className={btn("secondary", "md")}>
          Book a free session
        </Link>
      </div>

      <section aria-labelledby="more-title" className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="more-title" className="type-h2 text-text-primary">
            Keep reading
          </h2>
          <Link href="/journal" className="link-draw font-heading text-base text-text-primary">
            All stories
          </Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((x) => (
            <li key={x.slug}>
              <StoryCard s={x} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
