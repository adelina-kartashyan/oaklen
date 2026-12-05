"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { QuickView } from "@/components/product/QuickView";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { Rating } from "@/components/ui/Rating";
import { Swatches } from "@/components/ui/Swatches";
import { formatPrice, type Product } from "@/lib/catalog";

// Figma "Card" (product listing): image 310px, swatches, name, price, rating.
// "Quick view" appears on hover, as in the hover variant in the design.
export function ProductCard({ product, imageClassName }: { product: Product; imageClassName?: string }) {
  const href = `/products/${product.id}`;
  const [quick, setQuick] = useState(false);
  const closeQuick = useCallback(() => setQuick(false), []);

  return (
    <article className="group relative flex flex-col gap-4">
      <div
        className={`relative w-full overflow-hidden bg-listing ${
          imageClassName ?? "aspect-[354/310] md:aspect-[421/400] lg:aspect-[511/420] desk:aspect-auto desk:h-[310px]"
        }`}
      >
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1440px) 340px, (min-width: 1024px) 50vw, 100vw"
            className="object-contain px-[1.6%] transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between">
          <div>{product.badge && <Badge kind={product.badge} size="corner" />}</div>
          <div className="px-1.5 py-2">
            <FavoriteButton id={product.id} name={product.name} />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-[22%] hidden justify-center opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 lg:flex">
          <Button size="sm" icon="eye" iconSize={20} onClick={() => setQuick(true)}>
            Quick view
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Swatches colors={product.swatches} name={product.name} />
        <div className="flex flex-col gap-1">
          <div className="flex flex-col gap-2">
            <h3 className="font-heading text-lg leading-6 text-text-primary">
              <Link href={href} className="link-draw">
                {product.name}
              </Link>
            </h3>
            <p className="flex items-baseline gap-2 font-body text-base font-medium tabular-nums text-text-primary">
              {product.compareAt && (
                <s className="order-2 text-sm font-normal text-text-secondary">
                  <span className="sr-only">Was </span>
                  {formatPrice(product.compareAt)}
                </s>
              )}
              {product.compareAt && <span className="sr-only">now </span>}
              <span className={product.compareAt ? "order-1 text-badge-sale" : ""}>{formatPrice(product.price)}</span>
            </p>
          </div>
          <Rating value={product.rating} reviews={product.reviews} />
        </div>
      </div>
      <QuickView product={product} open={quick} onClose={closeQuick} />
    </article>
  );
}
