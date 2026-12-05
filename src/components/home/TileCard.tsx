import Image from "next/image";
import Link from "next/link";
import type { Tile } from "@/lib/catalog";

// Figma "Card" used by Shop by Category (product cut-out, contained) and
// Shop by Room (photo, cover). Image is 310px tall on desktop.
export function TileCard({ tile, href, fit }: { tile: Tile; href: string; fit: "contain" | "cover" }) {
  return (
    <Link href={href} className="group flex flex-col gap-4">
      <div className="relative aspect-[354/310] w-full overflow-hidden bg-listing desk:aspect-auto desk:h-[310px]">
        <Image
          src={tile.image}
          alt=""
          fill
          sizes="(min-width: 1440px) 340px, (min-width: 768px) 33vw, 85vw"
          className={`transition-transform duration-500 group-hover:scale-[1.03] ${
            fit === "contain" ? "object-contain p-[4%]" : "object-cover"
          }`}
        />
      </div>
      <span className="type-h8 max-desk:font-bold max-desk:text-text-primary desk:text-text-secondary group-hover:text-text-primary">{tile.name}</span>
    </Link>
  );
}
