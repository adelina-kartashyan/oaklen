import shop from "@/data/shop.json";
import catalog from "@/data/catalog.json";

// What the Wishlist page shows for each saved product: the shop listing plus the
// material line from the Figma "Product card_wishlist" and when it was saved.
export type WishItem = {
  id: string;
  name: string;
  price: number;
  compareAt?: number;
  image: string;
  inStock: boolean;
  color: string;
  material: string;
  daysAgo: number;
};

const materials: Record<string, string> = {
  "danish-court-lounge": "Woven fabric · Natural Oak",
  "willow-sofa": "Woven Paper Cord · Linen Upholstery",
  "blush-haven-sofa": "Cotton-Linen Fabric · Walnut Frame",
  "sienna-loveseat": "Bouclé Fabric · Solid Walnut",
  "oak-crest-dining-chair": "Solid European Oak",
  "skyline-tufted-sofa": "Tufted Velvet · Walnut Legs",
  "aurora-lounge-chair": "Wool Velvet · Swivel Base",
  "haven-lounge-chair": "Wool Blend · Natural Oak",
  "marlow-accent-chair": "Linen Blend · Dark Oak",
  "nordic-wingback-chair": "Velvet · Solid Beech",
  "olive-shell-chair": "Leather Shell · Steel Base",
  "elm-dining-chair": "Leather Seat · Elm Legs",
  "sage-lounge-chair": "Coated Fabric · Walnut Frame",
  "linen-retreat-sofa": "Washed Linen · Oak Legs",
  "harbor-loveseat": "Performance Fabric · Oak",
  "sienna-accent-chair": "Bouclé Fabric · Natural Oak",
  "windsor-dining-chair": "Coated Ash · Spindle Back",
};

// First visit: the six items from the Figma frame, then a few more so the pages fill.
export const wishlistSeed: { id: string; daysAgo: number }[] = [
  { id: "danish-court-lounge", daysAgo: 5 },
  { id: "willow-sofa", daysAgo: 5 },
  { id: "blush-haven-sofa", daysAgo: 5 },
  { id: "haven-lounge-chair", daysAgo: 7 },
  { id: "sienna-loveseat", daysAgo: 7 },
  { id: "oak-crest-dining-chair", daysAgo: 8 },
  { id: "skyline-tufted-sofa", daysAgo: 12 },
  { id: "marlow-accent-chair", daysAgo: 14 },
  { id: "elm-dining-chair", daysAgo: 16 },
  { id: "olive-shell-chair", daysAgo: 21 },
  { id: "aurora-lounge-chair", daysAgo: 26 },
  { id: "sage-lounge-chair", daysAgo: 33 },
];

type AnyProduct = { id: string; name: string; price: number; compareAt?: number; images: string[]; inStock?: boolean; colors?: string[] };

export function wishItem(id: string): WishItem | null {
  const p = ([...shop.products, ...catalog.products] as AnyProduct[]).find((x) => x.id === id);
  if (!p) return null;
  const seeded = wishlistSeed.find((s) => s.id === id);
  return {
    id,
    name: p.name,
    price: p.price,
    compareAt: p.compareAt,
    image: p.images[0],
    inStock: p.inStock ?? true,
    color: p.colors?.[0] ?? "",
    material: materials[id] ?? "",
    daysAgo: seeded?.daysAgo ?? 0,
  };
}
