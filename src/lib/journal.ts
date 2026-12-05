// The Oaklen Journal: short, practical stories that teach people how to choose,
// place and care for furniture. Each story links to the pieces it talks about.

import { more } from "./journalMore";

export const topics = ["Room guides", "Small spaces", "Buying guides", "Materials & care", "Behind the making"] as const;
export type Topic = (typeof topics)[number];

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "tip"; title: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "figure"; image: string; alt: string; caption: string }
  | { type: "quote"; text: string; by: string };

export type Story = {
  slug: string;
  title: string;
  excerpt: string;
  topic: Topic;
  image: string;
  alt: string;
  fit?: "cover" | "contain";
  minutes: number;
  date: string; // ISO
  author: { name: string; role: string; avatar: string };
  pieces: string[]; // product ids
  featured?: boolean;
  body: Block[];
};

const mara = { name: "Mara Lind", role: "Senior designer", avatar: "/images/author-mara.webp" };
const jonas = { name: "Jonas Reed", role: "Head of materials", avatar: "/images/author-jonas.webp" };

const base: Story[] = [
  {
    slug: "small-living-room-that-feels-open",
    title: "How to design a small living room that feels open",
    excerpt: "Five layout moves that make a compact room feel calm, from where the sofa goes to how high you hang a lamp.",
    topic: "Small spaces",
    image: "/images/insight-ideas.webp",
    alt: "Cream loveseat with a throw and small vases",
    minutes: 6,
    date: "2026-11-12",
    author: mara,
    pieces: ["harbor-loveseat", "solis-pendant-lamp", "cane-lounge-chair", "sienna-accent-chair"],
    featured: true,
    body: [
      { type: "p", text: "A small living room rarely feels cramped because of its size. It feels cramped when the furniture fights the way you move through it. Fix the paths first, and the room opens up." },
      { type: "h2", text: "1. Keep one clear walkway" },
      { type: "p", text: "Leave about 80 cm between the sofa and anything opposite it. That one line from the door to the window is what your eye reads as space." },
      { type: "tip", title: "Measure before you shop", text: "Mark the sofa's footprint on the floor with painter's tape and live with it for a day. If you step around the tape, choose something smaller." },
      { type: "h2", text: "2. Choose a sofa that shows its legs" },
      { type: "p", text: "Raised legs let light run under the frame, so the floor reads as one surface. A loveseat around 150 cm fits most small rooms and still seats two." },
      { type: "figure", image: "/images/room-living.webp", alt: "Living room with a light sofa on wooden legs and a round coffee table", caption: "A loveseat on slim oak legs keeps the floor visible from wall to wall." },
      { type: "h2", text: "3. Light the room in layers" },
      { type: "list", items: ["One pendant or ceiling light for the whole room", "A floor or table lamp at seat height for evenings", "A small accent light on a shelf or plant"] },
      { type: "h2", text: "4. Pick one statement piece" },
      { type: "p", text: "In a small room, one chair with character does more than three that compete. A woven cane lounge chair adds texture without adding visual weight." },
      { type: "h2", text: "5. Repeat two or three materials" },
      { type: "p", text: "Oak, linen and one metal finish are enough. Repeating them makes the room feel planned rather than full." },
    ],
  },
  {
    slug: "sofa-size-guide",
    title: "The sofa size guide: measure once, sit happily",
    excerpt: "Seat depth, arm height and doorways explained, with a simple way to check fit before delivery day.",
    topic: "Buying guides",
    image: "/images/cat-sofas.webp",
    alt: "Linen sofa on a light background",
    fit: "contain",
    minutes: 5,
    date: "2026-11-05",
    author: mara,
    pieces: ["linen-retreat-sofa", "harbor-loveseat"],
    body: [
      { type: "p", text: "Most sofa returns come down to one of three numbers: the width of the wall, the depth of the seat, or the width of the door it has to pass through." },
      { type: "h2", text: "Width: leave room at both ends" },
      { type: "p", text: "Aim for at least 45 cm free at each end so side tables and walkways still work." },
      { type: "h2", text: "Seat depth: how you like to sit" },
      { type: "list", items: ["55 cm or less: upright, good for reading and small rooms", "55 to 65 cm: the everyday sweet spot", "Over 65 cm: deep lounging, best with cushions behind you"] },
      { type: "tip", title: "Check the doorway", text: "Measure the narrowest door and hallway on the way in. The sofa's depth, not its width, usually decides whether it fits." },
    ],
  },
  {
    slug: "linen-vs-boucle",
    title: "Linen or bouclé? Choosing a fabric you'll love in five years",
    excerpt: "How each fabric feels, wears and cleans, and which one suits kids, pets and sunny rooms.",
    topic: "Materials & care",
    image: "/images/mat-linen.webp",
    alt: "Close-up of natural linen fabric",
    minutes: 4,
    date: "2026-10-29",
    author: jonas,
    pieces: ["linen-retreat-sofa", "haven-lounge-chair"],
    body: [
      { type: "p", text: "Fabric decides how a piece feels every day. Here is how our two most asked-about fabrics compare." },
      { type: "h2", text: "Linen" },
      { type: "p", text: "Cool, breathable and relaxed. It softens with every wash and creases in a way many people love. Best in rooms without strong afternoon sun." },
      { type: "h2", text: "Bouclé" },
      { type: "p", text: "Looped and soft, with lots of texture. It hides small marks well, but pet claws can catch the loops." },
      { type: "tip", title: "Order free samples", text: "Up to five fabric samples ship free. Look at them in morning and evening light before you decide." },
    ],
  },
  {
    slug: "caring-for-solid-oak",
    title: "Caring for solid oak: a two-minute monthly routine",
    excerpt: "Dusting, oiling and what to do about rings and scratches, so your oak looks better each year.",
    topic: "Materials & care",
    image: "/images/danish-3.webp",
    alt: "Oak frame of a lounge chair in close-up",
    minutes: 3,
    date: "2026-10-21",
    author: jonas,
    pieces: ["danish-court-lounge", "windsor-dining-chair"],
    body: [
      { type: "p", text: "Solid oak is forgiving. A little care once a month keeps it looking rich and protects it from drying out." },
      { type: "list", items: ["Dust with a soft, dry cloth", "Wipe spills straight away, with the grain", "Re-oil twice a year with a natural hardwax oil"] },
      { type: "tip", title: "White rings", text: "Most water rings sit in the oil, not the wood. A warm iron over a cotton cloth for a few seconds usually lifts them." },
    ],
  },
  {
    slug: "dining-room-layout",
    title: "A dining room layout that works for everyday and for guests",
    excerpt: "Table sizes for four to ten people, chair clearance, and where the light should hang.",
    topic: "Room guides",
    image: "/images/room-dining.webp",
    alt: "Dining room with a wooden table and pale chairs",
    minutes: 5,
    date: "2026-10-14",
    author: mara,
    pieces: ["windsor-dining-chair", "solis-pendant-lamp"],
    body: [
      { type: "p", text: "A dining room has to work for a quick breakfast and a long dinner. Plan for the bigger occasion and the everyday takes care of itself." },
      { type: "h2", text: "Clearance" },
      { type: "p", text: "Leave 90 cm behind each chair so people can sit down and get up without asking anyone to move." },
      { type: "h2", text: "The light" },
      { type: "p", text: "Hang a pendant 70 to 80 cm above the tabletop, centred on the table rather than the room." },
    ],
  },
  {
    slug: "calm-home-office",
    title: "Building a home office that helps you switch off",
    excerpt: "A desk that disappears after five, a chair you'll actually sit in, and storage that hides the cables.",
    topic: "Room guides",
    image: "/images/room-office.webp",
    alt: "Bright home office under a sloped roof",
    minutes: 4,
    date: "2026-10-07",
    author: mara,
    pieces: ["sienna-accent-chair", "solis-pendant-lamp"],
    body: [
      { type: "p", text: "Working from home is easier when the workspace knows when to step back." },
      { type: "list", items: ["Face the desk toward daylight, not a wall", "Keep a closed cupboard for the laptop at night", "Add one soft chair away from the desk for calls"] },
    ],
  },
  {
    slug: "porch-for-every-season",
    title: "A porch for every season",
    excerpt: "Outdoor-friendly materials, layered textiles and the few pieces that make a porch feel like a room.",
    topic: "Room guides",
    image: "/images/room-porch.webp",
    alt: "Porch with a woven lounge chair and a small side table",
    minutes: 3,
    date: "2026-09-30",
    author: mara,
    pieces: ["cane-lounge-chair", "harbor-loveseat"],
    body: [
      { type: "p", text: "A covered porch can be used most of the year with the right pieces and a few textiles you can bring inside." },
      { type: "tip", title: "Bring cushions in", text: "Even outdoor fabrics last longer if they spend wet nights indoors." },
    ],
  },
  {
    slug: "lighting-in-layers",
    title: "Lighting in layers: the easiest upgrade for any room",
    excerpt: "Why one ceiling light is never enough, and how to mix ambient, task and accent light.",
    topic: "Buying guides",
    image: "/images/cat-lamps.webp",
    alt: "Woven pendant lamp",
    fit: "contain",
    minutes: 4,
    date: "2026-09-23",
    author: mara,
    pieces: ["solis-pendant-lamp"],
    body: [
      { type: "p", text: "Good lighting is three lights, not one: a soft overall light, a light for what you're doing, and a small light for mood." },
      { type: "list", items: ["Ambient: pendant or ceiling light", "Task: reading or desk lamp", "Accent: a small lamp on a shelf"] },
    ],
  },
  {
    slug: "inside-our-workshop",
    title: "Inside our workshop: how a lounge chair is made",
    excerpt: "From air-dried oak to the last hand-sanded edge, the 14 steps behind one chair.",
    topic: "Behind the making",
    image: "/images/insight-sustain.webp",
    alt: "Living room with a lounge chair and a plant",
    minutes: 7,
    date: "2026-09-16",
    author: jonas,
    pieces: ["danish-court-lounge", "haven-lounge-chair"],
    body: [
      { type: "p", text: "Every Oaklen lounge chair passes through the hands of six makers. Here is what each of them does." },
      { type: "list", items: ["Oak is air-dried for at least a year", "Joints are cut and fitted by hand", "Each frame is sanded three times and oiled twice"] },
    ],
  },
];

const words = (b: Block[]) =>
  b.reduce((n, x) => n + ("text" in x ? x.text : "items" in x ? x.items.join(" ") : "").split(/\s+/).length, 0);

// Each story gets its longer second half, and its reading time is worked out from the words.
export const stories: Story[] = base.map((s) => {
  const body = [...s.body, ...(more[s.slug] ?? [])];
  return { ...s, body, minutes: Math.max(2, Math.round(words(body) / 200)) };
});

export const storyBySlug = (slug: string) => stories.find((s) => s.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
