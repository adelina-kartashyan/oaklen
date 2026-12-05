import { Hero } from "@/components/home/Hero";
import { InfoCard } from "@/components/home/InfoCard";
import { InsightBlock } from "@/components/home/InsightBlock";
import { ProductCard } from "@/components/home/ProductCard";
import { Rail } from "@/components/home/Rail";
import { TileCard } from "@/components/home/TileCard";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { catalog } from "@/lib/catalog";

export default function Home() {
  const { categories, products, rooms, help, insights } = catalog;

  return (
    <>
      <Navigation />
      <main className="container-page flex flex-col gap-12 pt-5 pb-16 md:gap-20 lg:pt-10 desk:gap-20 desk:pt-20 desk:pb-20">
        <Hero />

        <section aria-labelledby="categories" className="flex flex-col gap-4 md:gap-5 desk:gap-6">
          <SectionHeader id="categories" title="Shop by Category" link={{ label: "View all", href: "#" }} />
          <Rail desktopCols={4}>
            {categories.map((c) => (
              <TileCard key={c.id} tile={c} href="#" fit="contain" />
            ))}
          </Rail>
        </section>

        <section id="loved" aria-labelledby="loved-title" className="flex scroll-mt-36 flex-col gap-4 md:gap-5 desk:gap-6">
          <SectionHeader id="loved-title" title="Our most loved pieces" />
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 lg:grid-cols-2 desk:grid-cols-4 desk:gap-x-8 desk:gap-y-12">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <Button href="/shop" variant="secondary" size="md" icon="arrow-dark" iconSize={20} className="self-center">
            View all best sellers
          </Button>
        </section>

        <InsightBlock id="sustainability" insight={insights.sustainability} href="/journal/inside-our-workshop" />

        <section id="rooms" aria-labelledby="rooms-title" className="flex scroll-mt-36 flex-col gap-4 md:gap-5 desk:gap-6">
          <SectionHeader id="rooms-title" title="Shop by Room" link={{ label: "View all", href: "#" }} />
          <Rail desktopCols={4} gapClass="gap-4 md:gap-5 desk:gap-8">
            {rooms.map((r) => (
              <TileCard key={r.id} tile={r} href={r.id === "living" ? "/shop" : "#"} fit="cover" />
            ))}
          </Rail>
        </section>

        <section id="help" aria-labelledby="help-title" className="flex scroll-mt-36 flex-col gap-4 md:gap-5 desk:gap-6">
          <SectionHeader id="help-title" title="We’re here to help you" link={{ label: "View all", href: "/help" }} />
          <Rail desktopCols={3} gapClass="gap-4 md:gap-5 desk:gap-8" itemClass="w-[85%] md:w-[calc((100%-20px)/2.2)]">
            {help.map((h) => (
              <InfoCard key={h.title} info={h} />
            ))}
          </Rail>
        </section>

        <div id="inspiration" className="scroll-mt-36">
          <InsightBlock id="inspiration-title" insight={insights.inspiration} href="/journal/small-living-room-that-feels-open" />
        </div>
      </main>
      <Footer />
    </>
  );
}
