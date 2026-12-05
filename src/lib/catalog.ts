import data from "@/data/catalog.json";
import type { BadgeKind } from "@/components/ui/Badge";

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  compareAt?: number;
  badge?: BadgeKind;
  rating: number;
  reviews: number;
  swatches: string[];
  images: string[];
  fullGallery?: boolean;
};

export type Tile = { id: string; name: string; image: string };

export const catalog = {
  ...data,
  products: data.products as Product[],
};

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;
