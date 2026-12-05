import { CarouselArrow } from "./Carousel";

// Kept for older call sites: every carousel arrow is now the same round button.
type Props = {
  direction: "prev" | "next";
  shape?: "rect" | "circle";
  onClick?: () => void;
  disabled?: boolean;
  label?: string;
};

export function CarouselButton({ direction, onClick, disabled, label }: Props) {
  return (
    <CarouselArrow
      direction={direction}
      onClick={onClick}
      disabled={disabled}
      label={label ?? (direction === "prev" ? "Previous" : "Next")}
    />
  );
}
