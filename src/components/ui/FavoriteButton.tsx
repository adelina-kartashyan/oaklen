"use client";

import { Icon } from "./Icon";
import { useFavorites } from "@/lib/favorites";

// Figma "Media container" (inverse, circle) holding the favorites icon.
// Default: white with a mild border. Hover and press: a dark circle rises from the bottom (fast, then
// easing out slowly) and the heart turns inverse; pressing squeezes the button.
// size "md": product cards (24px icon), "lg": product page gallery (30px icon, 18px padding).
export function FavoriteButton({ id, name, size = "md" }: { id: string; name: string; size?: "md" | "lg" }) {
  const { has, toggle } = useFavorites();
  const saved = has(id);
  const lg = size === "lg";
  const icon = lg ? (saved ? "heart-30-filled" : "heart-30") : saved ? "heart-filled" : "heart-outline";
  const iconSize = lg ? 30 : 24;
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={`fav-liquid group/fav pointer-events-auto relative isolate flex items-center justify-center overflow-hidden rounded-pill border border-border-mild bg-white transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-btn-primary active:border-btn-primary motion-safe:active:scale-[0.92] motion-safe:active:duration-100 ${
        lg ? "p-3 md:p-[18px]" : "p-3 desk:p-4"
      }`}
    >
      {/* Both hearts sit on top of each other; the inverse one fades in as the dark circle rises. */}
      <span className="grid">
        <span className="fav-icon-default col-start-1 row-start-1">
          <Icon name={icon} size={iconSize} />
        </span>
        <span className="fav-icon-inverse col-start-1 row-start-1">
          <Icon name={lg ? (saved ? "heart-30-filled-inverse" : "heart-30-inverse") : saved ? "heart-filled-inverse" : "heart-outline-inverse"} size={iconSize} />
        </span>
      </span>
    </button>
  );
}
