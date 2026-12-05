import { Icon } from "./Icon";

// Figma "Suggestion chips" (Rounded rectangle, Large, Icon left, Neutral).
// Default: #fffefc with a 0.7px mild border. Hover: suggestion/bg-hover.
export function SuggestionChip({ icon, label }: { icon: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-xs border-[0.7px] border-border-mild bg-[#fffefc] py-3 pr-4 pl-2.5 transition-colors hover:bg-[rgb(216_212_203/0.31)]">
      <Icon name={icon} size={20} />
      <span className="font-heading text-sm leading-[18px] tracking-[0.6px] text-text-secondary">{label}</span>
    </span>
  );
}
