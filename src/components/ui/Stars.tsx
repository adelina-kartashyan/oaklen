import { Icon } from "./Icon";

// Figma "Review Stars": filled, half and empty stars at 20 or 24px.
export function Stars({
  value,
  size = 20,
  gap = 8,
  className = "",
}: {
  value: number;
  size?: 20 | 24;
  gap?: number;
  className?: string;
}) {
  return (
    <span className={`flex items-center ${className}`} style={{ gap }} role="img" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = value - i;
        const name = fill >= 1 ? `star-${size}` : fill >= 0.5 ? `star-half-${size}` : "star-empty-20";
        return <Icon key={i} name={name} size={size} />;
      })}
    </span>
  );
}
