import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { DeliverySelector } from "@/components/product/DeliverySelector";
import { ProductInformation, type About } from "@/components/product/ProductInformation";
import { PairsCarousel } from "@/components/product/PairsCarousel";
import { ProductConfigurator } from "@/components/product/ProductConfigurator";
import { ProductGallery, type GalleryImage } from "@/components/product/ProductGallery";
import { PurchaseActions } from "@/components/product/PurchaseActions";
import { Reviews } from "@/components/product/Reviews";
import type { BadgeKind } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { Stars } from "@/components/ui/Stars";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StockBadge } from "@/components/ui/StockBadge";
import pdp from "@/data/pdp.json";
import shop from "@/data/shop.json";
import { catalog, type Product } from "@/lib/catalog";

// Home and Shop all products, without duplicates.
const allProducts: Product[] = [
  ...catalog.products,
  ...(shop.products as unknown as Product[]).filter((p) => !catalog.products.some((c) => c.id === p.id)),
  ...(shop.extraProducts as Product[]),
];

// The product page shows prices without a thousands separator ($1300), as in Figma.
const formatPrice = (n: number) => `$${n}`;

type Detail = {
  description: string;
  rating: number;
  reviews: number;
  price: number;
  compareAt?: number;
  badge?: string;
  gallery: GalleryImage[];
  about: About;
};

const details = pdp.details as Record<string, Detail>;

export function generateStaticParams() {
  return allProducts.map((p) => ({ id: p.id }));
}

function getProduct(id: string) {
  const base = allProducts.find((p) => p.id === id);
  if (!base) return null;
  // Only the Danish court lounge has full product page content in the design.
  // Other products reuse its sections with their own name, price and image.
  const d = details[id] ?? {
    ...details["danish-court-lounge"],
    price: base.price,
    compareAt: undefined,
    badge: base.badge,
    rating: base.rating,
    reviews: base.reviews,
    description: details["danish-court-lounge"].description.replace("Danish court lounge", base.name),
    gallery: base.images.map((src) => ({ src, alt: base.name, fit: "contain" as const })),
    about: {
      ...details["danish-court-lounge"].about,
      paragraphs: details["danish-court-lounge"].about.paragraphs.map((t) => t.replace("Danish court lounge", base.name)),
    },
  };
  return { ...base, ...d };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = getProduct(id);
  return { title: p ? `${p.name} | Oaklen` : "Oaklen" };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = getProduct(id);
  if (!p) notFound();
  const { trust, configurator, delivery, information, reviewsSection, pairs } = pdp;
  const saving = p.compareAt ? p.compareAt - p.price : 0;

  const info = <ProductInformation sections={information} about={p.about} />;

  return (
    <>
      <Navigation />
      <main className="container-page flex flex-col gap-10 pt-4 pb-16 md:pt-10 lg:pt-[60px] desk:gap-20 desk:pt-8 desk:pb-[100px]">
        <div className="flex flex-col gap-4 md:gap-8 desk:gap-20">
          {/* Breadcrumbs from tablet up; phones get a back arrow (390 frame) */}
          <nav aria-label="Breadcrumb" className="hidden md:block">
            <ol className="flex flex-wrap items-center font-body text-base leading-6">
              {pdp.breadcrumbs.map((b) => (
                <li key={b.label} className="flex items-center">
                  <Link href={b.href} className="text-text-secondary hover:text-text-primary hover:underline">
                    {b.label}
                  </Link>
                  <span aria-hidden="true" className="px-1.5 text-text-secondary">
                    /
                  </span>
                </li>
              ))}
              <li aria-current="page" className="font-bold text-text-primary">
                {p.name}
              </li>
            </ol>
          </nav>
          <Link href="/" aria-label="Back" className="-ml-1 w-fit p-1 md:hidden">
            <Icon name="chevron-left" size={20} />
          </Link>

          <div className="grid grid-cols-1 gap-8 desk:grid-cols-[812fr_533fr] desk:grid-rows-[auto_auto_1fr] desk:gap-x-20">
            <div className="min-w-0 desk:col-start-1 desk:row-start-1">
              <ProductGallery
                images={p.gallery}
                badge={p.badge as BadgeKind | undefined}
                productId={p.id}
                productName={p.name}
              />
            </div>

            {/* Info column */}
            <div className="flex min-w-0 flex-col gap-6 desk:col-start-2 desk:row-span-3 desk:row-start-1">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <h1 className="font-heading text-[32px] leading-10 font-medium text-text-primary md:text-[40px] md:leading-[48px]">
                    {p.name}
                  </h1>
                  <div className="flex items-center gap-2">
                    <Stars value={p.rating} size={20} />
                    <span className="font-body text-2xl leading-6 font-bold tracking-[0.6px] text-text-primary">
                      {p.rating.toFixed(1)}
                    </span>
                    <a
                      href="#reviews"
                      className="font-body text-xl leading-[27px] text-text-secondary underline-offset-4 hover:text-text-primary hover:underline max-md:underline"
                    >
                      ({p.reviews} reviews)
                    </a>
                  </div>
                </div>
                <div className="flex flex-col">
                  {p.compareAt && (
                    <s className="font-heading text-2xl leading-[27px] text-[#6d6561]">
                      <span className="sr-only">Was </span>
                      {formatPrice(p.compareAt)}
                    </s>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-[32px] leading-10 font-semibold text-text-primary">
                      {p.compareAt && <span className="sr-only">Now </span>}
                      {formatPrice(p.price)}
                    </span>
                    {saving > 0 && <StatusBadge>Save {formatPrice(saving)}</StatusBadge>}
                  </div>
                </div>
              </div>
              <p className="border-b border-[rgb(237_217_196/0.84)] pb-6 font-body text-base leading-6 text-text-secondary lg:max-w-[535px] lg:border-0 desk:max-w-none desk:border-b">
                {p.description}
              </p>

              <ProductConfigurator data={configurator} />
              <div className="pt-4">
                <PurchaseActions
                  product={{ id: p.id, name: p.name, price: p.price, compareAt: p.compareAt, image: p.gallery[0].src }}
                  suggestions={pdp.bagSuggestions}
                />
              </div>
              <div>
                <StockBadge>In stock, ready to ship</StockBadge>
              </div>
              <DeliverySelector {...delivery} />
              <div className="desk:hidden">{info}</div>
            </div>

            {/* Guarantee and trust badges */}
            <div className="flex flex-col gap-5 desk:col-start-1 desk:row-start-2 desk:border-t desk:border-[rgb(181_170_159/0.35)] desk:pt-6 desk:pb-9">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#2f2722] text-[#fffefc]"
                >
                  <span className="font-display text-2xl leading-6 font-semibold">{trust.guarantee.years}</span>
                  <span className="font-body text-[9px] leading-3 font-semibold tracking-[0.12em] uppercase">years</span>
                </span>
                <span className="flex flex-col">
                  <span className="font-heading text-lg leading-6 text-text-primary">{trust.guarantee.label}</span>
                  <span className="font-body text-sm leading-5 text-text-secondary">On the frame, joints and springs</span>
                </span>
              </div>
              <ul aria-label="Good to know" className="flex flex-wrap gap-2.5">
                {trust.chips.map((c) => (
                  <li
                    key={c.label}
                    className="inline-flex h-12 items-center gap-2.5 rounded-pill border border-[rgb(181_170_159/0.45)] bg-[#fffefc] py-1.5 pr-4 pl-1.5"
                  >
                    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[rgb(237_209_170/0.45)]">
                      <Icon name={c.icon} size={24} />
                    </span>
                    <span className="font-body text-base leading-5 font-medium text-text-primary">{c.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Product information (left column on desktop) */}
            <div className="hidden flex-col gap-4 desk:col-start-1 desk:row-start-3 desk:flex">
              <h2 className="type-h4 text-text-primary">Product Information</h2>
              {info}
            </div>
          </div>
        </div>

        <Reviews {...reviewsSection} />

        <section aria-labelledby="pairs-title" className="flex flex-col gap-4 md:gap-5 desk:gap-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="pairs-title" className="type-h2 text-text-primary">
              Pairs well with
            </h2>
            <Link
              href="/#loved"
              className="group/va inline-flex items-center gap-1 whitespace-nowrap font-heading text-sm text-text-secondary transition-colors hover:text-text-primary md:text-base"
            >
              View all
              <Icon name="arrow-dark" size={16} className="opacity-70 transition-transform duration-300 group-hover/va:translate-x-0.5" />
            </Link>
          </div>
          <PairsCarousel items={pairs} />
        </section>
      </main>
      <Footer />
    </>
  );
}
