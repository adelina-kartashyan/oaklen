import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { PairsCarousel } from "@/components/product/PairsCarousel";
import { SavedView } from "@/components/wishlist/SavedView";
import pdp from "@/data/pdp.json";

export const metadata: Metadata = { title: "Wishlist | Oaklen", description: "The pieces you’ve saved." };

export default function WishlistPage() {
  return (
    <>
      <Navigation />
      <main className="container-page flex flex-col pt-4 pb-16 md:pt-9 desk:pb-[100px]">
        <nav aria-label="Breadcrumb" className="mb-6 hidden md:mb-9 md:block">
          <ol className="flex flex-wrap items-center font-body text-base leading-6">
            <li className="flex items-center">
              <Link href="/" className="text-border-input hover:text-text-primary hover:underline">
                Home
              </Link>
              <span aria-hidden="true" className="pr-1 pl-1.5 text-text-primary">
                /
              </span>
            </li>
            <li aria-current="page" className="font-medium text-text-primary">
              Wishlist
            </li>
          </ol>
        </nav>

        <SavedView />

        <hr className="mt-16 mb-10 hidden border-[rgb(181_170_159/0.42)] md:block desk:mt-20 desk:mb-20" />
        <section aria-labelledby="also-like" className="mt-12 flex flex-col gap-4 md:mt-0 md:gap-5 desk:gap-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="also-like" className="type-h2 text-text-primary">
              You might also like
            </h2>
            <Link
              href="/shop"
              className="group/va inline-flex items-center gap-1 whitespace-nowrap font-heading text-sm text-text-secondary transition-colors hover:text-text-primary md:text-base"
            >
              View all
              <Icon name="arrow-dark" size={16} className="opacity-70 transition-transform duration-300 group-hover/va:translate-x-0.5" />
            </Link>
          </div>
          <PairsCarousel items={pdp.pairs} />
        </section>
      </main>
      <Footer />
    </>
  );
}
