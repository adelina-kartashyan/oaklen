// Oaklen wordmark set in Neulis Cursive Regular, always lowercase.
// "full" is the word "oaklen"; "mark" is the single "o" used on phones.
// Size it with a text-[..] class. Pass `label` when the logo is not inside a link that already names it.
export function Logo({ variant = "full", className = "", label }: { variant?: "full" | "mark"; className?: string; label?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`block font-logo leading-none font-normal not-italic [font-synthesis:none] tracking-[-0.01em] whitespace-nowrap text-[#2f2722] lowercase select-none ${className}`}
    >
      {variant === "mark" ? "o" : "oaklen"}
    </span>
  );
}
