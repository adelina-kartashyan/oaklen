import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/journal/ArticleView";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { stories, storyBySlug } from "@/lib/journal";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = storyBySlug(slug);
  return { title: s ? `${s.title} · Oaklen Journal` : "Oaklen Journal", description: s?.excerpt };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!storyBySlug(slug)) notFound();
  return (
    <>
      <Navigation />
      <main className="container-page pt-4 pb-16 md:pt-9 md:pb-24">
        <nav aria-label="Breadcrumb" className="mb-8 hidden md:block">
          <ol className="flex flex-wrap items-center font-body text-base leading-6">
            <li className="flex items-center">
              <Link href="/" className="text-border-input hover:text-text-primary hover:underline">
                Home
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
            <li className="flex items-center">
              <Link href="/journal" className="text-border-input hover:text-text-primary hover:underline">
                Journal
              </Link>
            </li>
          </ol>
        </nav>
        <ArticleView slug={slug} />
      </main>
      <Footer />
    </>
  );
}
