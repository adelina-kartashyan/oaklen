/* eslint-disable @next/next/no-img-element */
// Renders an icon exported from Figma (public/icons/<name>.svg) at its design size.
// With `tint`, the icon's shape is drawn in that colour (CSS mask), used for status-coloured field icons.
type IconProps = {
  name: string;
  size?: number;
  className?: string;
  alt?: string;
  tint?: string;
};

export function Icon({ name, size = 24, className = "", alt = "", tint }: IconProps) {
  if (tint) {
    const url = `url(/icons/${name}.svg)`;
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={`block shrink-0 ${className}`}
        style={{ width: size, height: size, backgroundColor: tint, maskImage: url, WebkitMaskImage: url, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
      />
    );
  }
  return (
    <img
      src={`/icons/${name}.svg`}
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={`block shrink-0 ${className}`}
    />
  );
}
