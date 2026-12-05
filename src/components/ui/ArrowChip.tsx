import { Icon } from "./Icon";

// The site's text button with a trailing round arrow chip (home "We're here to help you" cards,
// Design your space, menus, Quick view). Put `group` on the link or card that owns it.
// Hover or keyboard focus: the chip warms up and swells on a springy curve while the arrow darts out
// to the right and springs back in from the left. Pressing squashes the chip a little.
export const arrowText = "inline-flex h-12 items-center gap-4 type-button text-text-primary";

export function ArrowChip({ icon = "arrow-dark" }: { icon?: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-btn-secondary transition-[transform,background-color] duration-[450ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:bg-[rgb(237_209_170/0.6)] group-focus-visible:scale-110 group-focus-visible:bg-[rgb(237_209_170/0.6)] group-active:scale-95 group-active:duration-150"
    >
      <span className="flex motion-safe:group-hover:animate-[arrow-hop_560ms_cubic-bezier(0.34,1.4,0.64,1)] motion-safe:group-focus-visible:animate-[arrow-hop_560ms_cubic-bezier(0.34,1.4,0.64,1)]">
        <Icon name={icon} size={24} />
      </span>
    </span>
  );
}
