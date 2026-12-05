"use client";

import { useState } from "react";

// Figma "Product Swatch group": 34px tap area, 26px color dot, 5px gap
export function Swatches({ colors, name }: { colors: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex h-[34px] items-center gap-[5px]" role="radiogroup" aria-label={`${name} colors`}>
      {colors.map((c, i) => (
        <button
          key={c + i}
          type="button"
          role="radio"
          aria-checked={active === i}
          aria-label={`Color ${i + 1}`}
          onClick={() => setActive(i)}
          className={`flex size-[34px] items-center justify-center rounded-full border transition-colors ${
            active === i ? "border-text-secondary/50" : "border-transparent hover:border-border-mild"
          }`}
        >
          <span className="size-[26px] rounded-full" style={{ backgroundColor: c }} />
        </button>
      ))}
    </div>
  );
}
