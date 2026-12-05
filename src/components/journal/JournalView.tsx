"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState } from "react";
import { cardLift } from "@/components/dashboard/cardKit";
import { FilterSelect } from "@/components/product/Reviews";
import { Icon } from "@/components/ui/Icon";
import { formatDate, stories, topics, type Story } from "@/lib/journal";

/*
 * The Oaklen Journal home. Teaching first: a featured story, topic pills, search and sort,
 * then a calm grid of story cards. Guides at the end lead into the quiz, a designer session
 * and free samples, so learning turns into a next step.
 */

const SORTS = ["Newest", "Oldest", "Quickest read"];

export function TopicTag({ topic }: { topic: string }) {
  return (
    <span className="inline-flex self-start items-center rounded-full bg-[rgb(237_209_170/0.32)] px-3 py-1 font-body text-xs font-medium text-text-primary">
      {topic}
    </span>
  );
}

function Meta({ s }: { s: Story }) {
  return (
    <span className="font-body text-sm text-text-secondary">
      {s.minutes} min read · <time dateTime={s.date}>{formatDate(s.date)}</time>
    </span>
  );
}

function Featured({ s }: { s: Story }) {
  return (
    <Link
      href={`/journal/${s.slug}`}
      className={`group grid overflow-hidden rounded-3xl border border-[rgb(181_170_159/0.35)] bg-nav lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] ${cardLift}`}
    >
      <span className="block overflow-hidden bg-listing">
        <img src={s.image} alt="" className="aspect-[16/10] size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100 lg:aspect-auto lg:min-h-[420px]" />
      </span>
      <span className="flex flex-col justify-center gap-4 p-6 md:p-10">
        <span className="flex flex-wrap items-center gap-3">
          <TopicTag topic={s.topic} />
          <span className="font-body text-sm text-text-secondary">Featured</span>
        </span>
        <span className="type-h4 text-text-primary">{s.title}</span>
        <span className="type-body-md text-text-secondary">{s.excerpt}</span>
        <span className="flex items-center gap-3 pt-2">
          <img src={s.author.avatar} alt="" className="size-10 rounded-full object-cover" />
          <span className="flex flex-col">
            <span className="font-body text-sm font-medium text-text-primary">{s.author.name}</span>
            <Meta s={s} />
          </span>
        </span>
        <span className="link-draw self-start font-heading text-base text-text-primary">Read the story</span>
      </span>
    </Link>
  );
}

export function StoryCard({ s }: { s: Story }) {
  return (
    <Link href={`/journal/${s.slug}`} className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav ${cardLift}`}>
      <span className="block overflow-hidden bg-listing">
        <img
          src={s.image}
          alt=""
          className={`aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100 ${s.fit === "contain" ? "object-contain p-6" : "object-cover"}`}
        />
      </span>
      <span className="flex flex-1 flex-col gap-3 p-5 md:p-6">
        <TopicTag topic={s.topic} />
        <span className="font-heading text-xl leading-7 font-medium text-text-primary">{s.title}</span>
        <span className="line-clamp-2 font-body text-base leading-6 text-text-secondary">{s.excerpt}</span>
        <span className="mt-auto pt-2">
          <Meta s={s} />
        </span>
      </span>
    </Link>
  );
}

const guides = [
  { title: "Take the room quiz", body: "Four questions, then pieces that fit your room and budget.", href: "/design#quiz", icon: "dash-qa-palette" },
  { title: "Talk to a designer", body: "A free 30-minute session by video or in a showroom.", href: "/design#session", icon: "dash-calendar" },
  { title: "Order fabric samples", body: "Up to five swatches, free, to see in your own light.", href: "/help", icon: "dash-bag16" },
];

export function JournalView() {
  const [topic, setTopic] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(SORTS[0]);
  const featured = stories.find((s) => s.featured)!;
  const browsing = topic === "All" && !query.trim();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = stories.filter(
      (s) => (topic === "All" || s.topic === topic) && (!q || `${s.title} ${s.excerpt} ${s.topic}`.toLowerCase().includes(q)),
    );
    if (browsing) out = out.filter((s) => s !== featured);
    if (sort === "Newest") out = [...out].sort((a, b) => b.date.localeCompare(a.date));
    if (sort === "Oldest") out = [...out].sort((a, b) => a.date.localeCompare(b.date));
    if (sort === "Quickest read") out = [...out].sort((a, b) => a.minutes - b.minutes);
    return out;
  }, [topic, query, sort, browsing, featured]);

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <header className="flex max-w-[680px] flex-col gap-3">
        <h1 className="type-page text-text-primary">The Oaklen Journal</h1>
        <p className="type-body-md text-text-secondary">
          Practical guides from our designers and makers: how to plan a room, choose the right size and fabric, and care for what you own.
        </p>
      </header>

      {browsing && <Featured s={featured} />}

      <section aria-labelledby="stories-title" className="flex flex-col gap-6">
        <h2 id="stories-title" className="sr-only">
          All stories
        </h2>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Topics" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:px-0">
            {["All", ...topics].map((t) => {
              const on = topic === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTopic(t)}
                  className={`h-10 shrink-0 rounded-full border px-4 font-body text-sm whitespace-nowrap transition-colors ${
                    on
                      ? "border-btn-primary bg-btn-primary text-text-inverse"
                      : "border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="search-field flex h-12 w-full items-center justify-between rounded-xl border-[0.8px] border-border-input bg-white py-2 pr-3 pl-4 sm:w-[280px]">
              <span className="sr-only">Search the Journal</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stories"
                className="min-w-0 flex-1 bg-transparent font-body text-sm leading-[18px] text-text-primary outline-none placeholder:text-placeholder"
              />
              <span className="search-icon p-1">
                <Icon name="search" size={22} tint="currentColor" />
              </span>
            </label>
            <FilterSelect options={SORTS} value={sort} onChange={setSort} listLabel="Sort stories" align="right" />
          </div>
        </div>

        <p className="font-body text-sm text-text-secondary" aria-live="polite">
          {list.length + (browsing ? 1 : 0)} {list.length + (browsing ? 1 : 0) === 1 ? "story" : "stories"}
          {topic !== "All" ? ` in ${topic}` : ""}
        </p>

        {list.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-[rgb(181_170_159/0.55)] p-8">
            <p className="font-heading text-xl text-text-primary">No stories match that yet</p>
            <p className="font-body text-base text-text-secondary">Try another word, or ask a designer. They answer questions like this every day.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTopic("All");
              }}
              className="link-draw font-heading text-base text-text-primary"
            >
              Show all stories
            </button>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <li key={s.slug}>
                <StoryCard s={s} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="guides-title" className="flex flex-col gap-6">
        <h2 id="guides-title" className="type-h2 text-text-primary">
          Ready to put it into practice?
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {guides.map((g) => (
            <li key={g.title}>
              <Link href={g.href} className={`group flex h-full items-start gap-4 rounded-2xl border border-[rgb(181_170_159/0.35)] bg-nav p-6 ${cardLift}`}>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.32)]">
                  <Icon name={g.icon} size={22} />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="type-h8 leading-6 text-text-primary">{g.title}</span>
                  <span className="font-body text-base leading-6 text-text-secondary">{g.body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
