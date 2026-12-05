import type { Metadata } from "next";
import Link from "next/link";
import { InsightBlock } from "@/components/home/InsightBlock";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { ShopListing, type ShopData } from "@/components/shop/ShopListing";
import shop from "@/data/shop.json";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Living room | Oaklen",
  description: "Sofas, lounge chairs and accent pieces for the living room.",
};

// Figma "Home Pages Logged out / Shop all section" (1920, 1200 and 390 frames).
export default function ShopPage() {
  const data = shop as unknown as ShopData;

  return (
    <>
      <Navigation />
      <main className="container-page flex flex-col pt-2 pb-9 md:pt-9">
        {/* Breadcrumbs from tablet up; the phone frame starts at the heading */}
        <nav aria-label="Breadcrumb" className="mb-9 hidden md:block">
          <ol className="flex flex-wrap items-center font-body text-base leading-6">
            {shop.breadcrumbs.map((b) => (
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
              {data.title}
            </li>
          </ol>
        </nav>

        <ShopListing data={data} />

        <div className="pt-10">
          <InsightBlock id="inspiration-title" insight={catalog.insights.inspiration} />
        </div>
      </main>
      <Footer />
    </>
  );
}
