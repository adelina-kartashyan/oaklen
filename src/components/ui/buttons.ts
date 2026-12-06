// One button system for the whole site.
//
// Shape    every button is a pill (rounded-full).
// Variants primary     dark fill, the one main action of a view (liquid fill on hover)
//          accent      gold fill, kept for special actions (Ask AI, Chat, Apply code)
//          secondary   white with a soft border, gold fill on hover, dark on press, white label
//          quiet       text only, warm wash on hover
//          destructive red fill, only to confirm a delete inside a dialog
//          danger      quiet red text, for Delete / Remove in rows and cards
// Sizes    sm 40px  text only (icons are hidden)  · rows, card headers, toolbars use `toolbar` to keep icons
//          md 48px  icon allowed                  · dialogs, forms, card actions
//          lg 56px  icon allowed                  · checkout, bag, product page
//          xl 56px, 72px on desktop               · hero and section CTAs
// States   hover per variant, press squeezes to 97%, keyboard focus shows the accent ring
//          (globals.css), disabled fades and stops pointer events.
// Icons    forward actions put an arrow after the label; add, download and similar put the icon first.

export type BtnVariant = "primary" | "accent" | "secondary" | "quiet" | "destructive" | "danger";
export type BtnSize = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-heading leading-none transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.97] disabled:pointer-events-none motion-reduce:active:scale-100";

const variants: Record<BtnVariant, string> = {
  primary: "btn-liquid bg-btn-primary text-text-inverse disabled:bg-[rgb(216_212_203/0.8)] disabled:text-[rgb(109_101_97/0.75)]",
  accent: "bg-btn-accent text-text-inverse hover:bg-[#8a6834] disabled:bg-[rgb(121_114_103/0.13)] disabled:text-[rgb(166_162_158/0.82)]",
  secondary:
    "border border-[rgb(181_170_159/0.55)] bg-white text-text-primary hover:border-transparent hover:bg-[#99743d] hover:text-text-inverse active:border-transparent active:bg-[#2f2722] active:text-text-inverse aria-expanded:border-transparent aria-expanded:bg-[#99743d] aria-expanded:text-text-inverse disabled:opacity-60 [&_img]:transition-[filter] hover:[&_img]:brightness-0 hover:[&_img]:invert active:[&_img]:brightness-0 active:[&_img]:invert aria-expanded:[&_img]:brightness-0 aria-expanded:[&_img]:invert",
  quiet: "text-text-primary hover:bg-[rgb(237_209_170/0.28)] aria-expanded:bg-[rgb(237_209_170/0.5)] disabled:opacity-60",
  destructive: "bg-[#c42f2f] text-white hover:bg-[#a82424] disabled:opacity-60",
  danger: "text-[#b42828] hover:bg-[rgb(255_217_217/0.5)] disabled:opacity-60",
};

const sizes: Record<BtnSize, string> = {
  sm: "h-10 gap-1.5 px-4 text-sm",
  md: "h-12 gap-2 px-6 text-base",
  lg: "min-h-14 gap-2 px-7 py-3 text-lg",
  xl: "min-h-14 gap-2 px-8 py-4 text-lg desk:min-h-[72px] desk:px-10",
};

/** Small buttons are text only: any icon inside is hidden (spinners stay). */
export const textOnly = "[&>img]:hidden [&>span[aria-hidden=true]:not(.animate-spin)]:hidden";

export function btn(variant: BtnVariant = "primary", size: BtnSize = "md") {
  return `${base} ${variants[variant]} ${sizes[size]}${size === "sm" ? ` ${textOnly}` : ""}`;
}

/** 40px toolbar and filter buttons keep their icon (Export, Print, Date range, filters). */
export const toolbarBtn = `${base} ${variants.secondary} h-10 gap-1.5 px-4 text-sm`;
