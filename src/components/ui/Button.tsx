import Link from "next/link";
import { ArrowChip, arrowText } from "./ArrowChip";
import { Icon } from "./Icon";

// Figma "Button/UI". Variants map to the button system tokens.
type Variant = "primary" | "secondary" | "text";
type Size = "lg" | "md" | "sm";

type ButtonProps = {
  children: React.ReactNode;
  href?: string;
  variant?: Variant;
  size?: Size;
  icon?: string;
  iconSize?: number;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
};

const variants: Record<Variant, string> = {
  // Figma Button/UI primary: hover uses bg-hover (#99743d), press uses bg-pressed (#2f2722).
  primary: "bg-btn-primary text-text-inverse",
  // Figma Button/UI secondary flat: hover bg-flat-hover (#99743d), press bg-flat-pressed (#2f2722), white label and icon.
  secondary:
    "group/btn border border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:border-transparent hover:bg-[rgb(237_209_170/0.28)]",
  text: "text-text-primary group",
};

const sizes: Record<Size, string> = {
  // 72px tall: hero CTA and "View all best sellers"
  lg: "min-h-14 desk:min-h-[72px] rounded-full pl-8 pr-6 py-4 desk:py-5 desk:px-10 gap-2 type-button",
  // 64px tall: insight CTAs
  md: "min-h-12 desk:min-h-14 rounded-full px-6 desk:px-7 py-3 desk:py-4 gap-2 type-button max-desk:text-base",
  // 40px tall: "Quick view"
  sm: "h-10 rounded-full px-4 gap-1 font-heading text-sm",
};

export function Button({
  children,
  href,
  variant = "primary",
  size = "md",
  icon,
  iconSize = 24,
  className = "",
  onClick,
  type = "button",
}: ButtonProps) {
  const isText = variant === "text";
  // The small primary button ("Quick view") has no hover state in Figma.
  const primaryStates = variant === "primary" && size !== "sm" ? "btn-liquid" : "";
  const cls = isText
    ? `${arrowText} group ${className}`
    : `inline-flex items-center justify-center whitespace-nowrap transition-colors ${variants[variant]} ${primaryStates} ${sizes[size]} ${className}`;

  const content = isText ? (
    <>
      <span>{children}</span>
      <ArrowChip icon={icon ?? "arrow-dark"} />
    </>
  ) : (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} size={iconSize} />}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {content}
    </button>
  );
}
