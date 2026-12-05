// Menu tree for the top navigation. Desktop shows each top item as a mega menu panel,
// mobile drills down level by level (Menu › Shop › Sofas & sectionals).
// The prototype has one listing page, so every leaf points at /shop for now.

export type NavLeaf = { label: string; href: string };
export type NavGroup = { label: string; href: string; image?: string; items: NavLeaf[] };
export type NavFeature = { title: string; body: string; href: string; image: string; alt: string };
export type NavMenu = {
  id: string;
  label: string;
  href: string;
  allLabel: string;
  kind: "categories" | "tiles" | "links";
  groups: NavGroup[];
  features: NavFeature[];
};

const R = "/#inspiration";
const leaf = (label: string, href = "/shop"): NavLeaf => ({ label, href });

export const navMenus: NavMenu[] = [
  {
    id: "shop",
    label: "Shop",
    href: "/shop",
    allLabel: "Shop all",
    kind: "categories",
    groups: [
      {
        label: "Sofas & sectionals",
        href: "/shop",
        image: "/images/cat-sofas.webp",
        items: [leaf("All sofas"), leaf("3-seater sofas"), leaf("2-seater sofas"), leaf("Sectionals"), leaf("Sleeper sofas"), leaf("Loveseats")],
      },
      {
        label: "Chairs",
        href: "/shop",
        image: "/images/cat-armchair.webp",
        items: [leaf("All chairs"), leaf("Armchairs"), leaf("Lounge chairs"), leaf("Accent chairs"), leaf("Dining chairs"), leaf("Swivel chairs")],
      },
      {
        label: "Lighting",
        href: "/shop",
        image: "/images/cat-lamps.webp",
        items: [leaf("All lighting"), leaf("Floor lamps"), leaf("Table lamps"), leaf("Pendant lights"), leaf("Wall lights")],
      },
      {
        label: "Office",
        href: "/shop",
        image: "/images/cat-office.webp",
        items: [leaf("All office"), leaf("Desks"), leaf("Office chairs"), leaf("Bookcases"), leaf("Storage")],
      },
      {
        label: "Tables",
        href: "/shop",
        image: "/images/room-dining.webp",
        items: [leaf("All tables"), leaf("Dining tables"), leaf("Coffee tables"), leaf("Side tables"), leaf("Console tables")],
      },
    ],
    features: [
      {
        title: "New arrivals",
        body: "Fresh pieces in linen, oak and bouclé.",
        href: "/shop",
        image: "/images/p-linen.webp",
        alt: "Linen Retreat Sofa",
      },
      {
        title: "Best sellers",
        body: "The chairs our customers love most.",
        href: "/shop",
        image: "/images/p-sienna.webp",
        alt: "Sienna Accent Chair",
      },
    ],
  },
  {
    id: "rooms",
    label: "Rooms",
    href: "/#rooms",
    allLabel: "Shop all rooms",
    kind: "tiles",
    groups: [
      { label: "Living room", href: "/shop", image: "/images/room-living.webp", items: [leaf("Sofas"), leaf("Armchairs"), leaf("Coffee tables"), leaf("Floor lamps")] },
      { label: "Dining room", href: "/shop", image: "/images/room-dining.webp", items: [leaf("Dining tables"), leaf("Dining chairs"), leaf("Pendant lights")] },
      { label: "Porch", href: "/shop", image: "/images/room-porch.webp", items: [leaf("Outdoor chairs"), leaf("Side tables")] },
      { label: "Home office", href: "/shop", image: "/images/room-office.webp", items: [leaf("Desks"), leaf("Office chairs"), leaf("Bookcases")] },
    ],
    features: [],
  },
  {
    id: "sale",
    label: "Sale",
    href: "/#loved",
    allLabel: "Shop all sale",
    kind: "links",
    groups: [
      { label: "Sale by category", href: "/shop", items: [leaf("Sofas on sale"), leaf("Chairs on sale"), leaf("Lighting on sale"), leaf("Tables on sale")] },
      { label: "Offers", href: "/shop", items: [leaf("Up to 30% off"), leaf("Last chance"), leaf("Floor models"), leaf("Bundle & save")] },
    ],
    features: [
      {
        title: "Oslo Lounge Chair",
        body: "Now $900, was $1,000.",
        href: "/products/oslo-lounge-chair",
        image: "/images/p-oslo.webp",
        alt: "Oslo Lounge Chair",
      },
      {
        title: "Last chance",
        body: "Final pieces from past collections.",
        href: "/shop",
        image: "/images/p-willow.webp",
        alt: "Willow chair",
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    href: "/journal",
    allLabel: "Read the Journal",
    kind: "links",
    groups: [
      { label: "Learn", href: "/journal", items: [leaf("The Journal", "/journal"), leaf("Sofa size guide", "/journal/sofa-size-guide"), leaf("Choosing a fabric", "/journal/linen-vs-boucle"), leaf("Caring for oak", "/journal/caring-for-solid-oak")] },
      { label: "Plan your space", href: "/design", items: [leaf("Design your space", "/design"), leaf("Room quiz", "/design#quiz"), leaf("Book a designer", "/design#session"), leaf("Fabric samples", R)] },
      { label: "Help", href: "/help", items: [leaf("Help & support", "/help"), leaf("Ask the AI assistant", "/help#ask"), leaf("Track an order", "/account/tracking"), leaf("Returns", "/account/returns"), leaf("Contact us", "/account/help")] },
    ],
    features: [
      {
        title: "How to design a small living room that feels open",
        body: "Layout tips, sizing and styling advice.",
        href: "/journal/small-living-room-that-feels-open",
        image: "/images/insight-ideas.webp",
        alt: "Small living room",
      },
      {
        title: "Inside our workshop",
        body: "How a lounge chair is made, step by step.",
        href: "/journal/inside-our-workshop",
        image: "/images/insight-sustain.webp",
        alt: "Living room with a lounge chair and a plant",
      },
    ],
  },
];
