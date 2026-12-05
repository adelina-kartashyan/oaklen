import { Icon } from "./Icon";

// Figma "Rating container": five 16px stars (filled, half, empty) + italic review count
export function Rating({ value, reviews }: { value: number; reviews: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-0.5" role="img" aria-label={`Rated ${value} out of 5`}>
        {Array.from({ length: 5 }, (_, i) => (
          <Icon key={i} name={value >= i + 1 ? "star" : value >= i + 0.5 ? "star-half" : "star-empty"} size={16} />
        ))}
      </div>
      <span className="font-body text-sm text-text-secondary">
        {reviews} {reviews === 1 ? "Review" : "Reviews"}
      </span>
    </div>
  );
}
