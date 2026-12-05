// Commerce badges: a solid pill in a muted brand tone, so each one is noticed on the light image
// without the harsh black tag. The label is always written, so colour is never the only cue.
//   Sale        terracotta
//   Best Seller espresso with an antique gold star
//   New         deep sage
// "corner" floats just inside the image's top-left corner. "md" and "sm" are free-standing pills.
export type BadgeKind = "sale" | "bestseller" | "new";

const styles: Record<BadgeKind, { label: string; bg: string; mark?: React.ReactNode }> = {
  sale: { label: "Sale", bg: "#9c4a30" },
  bestseller: {
    label: "Best Seller",
    bg: "#3a2f29",
    mark: (
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0" fill="#d9b46a">
        <path d="M6 .8l1.55 3.3 3.6.42-2.66 2.47.7 3.56L6 8.8 2.81 10.55l.7-3.56L.85 4.52l3.6-.42z" />
      </svg>
    ),
  },
  new: { label: "New", bg: "#4f6a4c" },
};

const sizes = {
  default: "h-7 px-3 gap-1.5",
  md: "h-8 px-3.5 gap-1.5",
  sm: "h-6 px-2.5 gap-1",
  corner: "h-8 px-3.5 gap-1.5 ml-4 mt-[20px]",
};

export function Badge({ kind, size = "default" }: { kind: BadgeKind; size?: keyof typeof sizes }) {
  const s = styles[kind];
  return (
    <span
      style={{ background: s.bg }}
      className={`inline-flex items-center rounded-full ${sizes[size]} font-body text-xs leading-none font-semibold tracking-[0.12em] whitespace-nowrap text-[#fffaf2] uppercase shadow-[0_2px_8px_rgb(47_39_34/0.18)]`}
    >
      {s.mark}
      {s.label}
    </span>
  );
}
