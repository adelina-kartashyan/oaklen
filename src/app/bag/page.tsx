import type { Metadata } from "next";
import Link from "next/link";
import { BagView } from "@/components/bag/BagView";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { PairsCarousel } from "@/components/product/PairsCarousel";
import { Icon } from "@/components/ui/Icon";
import pdp from "@/data/pdp.json";

export const metadata: Metadata = { title: "Shopping bag | Oaklen" };

const crumbs = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/#rooms" },
  { label: "Living room", href: "/shop" },
  { label: "Danish court lounge", href: "/products/danish-court-lounge" },
];

// Figma "Home Pages Logged out / Shopping bag" (1920), "Cart_1200" and "Oaklen_Cart_390".
export default function BagPage() {
  return (
    <>
      <Navigation />
      <main className="container-page flex flex-col pt-4 pb-16 md:pt-9 desk:pb-[100px]">
        <nav aria-label="Breadcrumb" className="mb-4 md:mb-[62px]">
          <Link href="/shop" aria-label="Back to Living room" className="inline-block md:hidden">
            <Icon name="chevron-left-24" size={24} />
          </Link>
          <ol className="hidden flex-wrap items-center font-body text-base leading-6 md:flex">
            {crumbs.map((b) => (
              <li key={b.label} className="flex items-center">
                <Link href={b.href} className="text-border-input hover:text-text-primary hover:underline">
                  {b.label}
                </Link>
                <span aria-hidden="true" className="pr-1 pl-1.5 text-text-primary">
                  /
                </span>
              </li>
            ))}
            <li aria-current="page" className="font-medium text-text-primary">
              Shopping bag
            </li>
          </ol>
        </nav>

        <BagView />

        <hr className="mt-16 mb-10 hidden border-[rgb(181_170_159/0.42)] md:block desk:mt-20 desk:mb-20" />

        <section aria-labelledby="see-also" className="mt-12 flex flex-col gap-4 md:mt-0 md:gap-5 desk:gap-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="see-also" className="type-h2 text-text-primary">
              <span className="md:hidden">Pairs well with</span>
              <span className="hidden md:inline">See also</span>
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
