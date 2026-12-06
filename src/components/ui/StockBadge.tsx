// "In stock" on the product page: a pill in the brand's deep sage (the same tone as the "New" badge),
// with a soft live dot, sized to sit with the buttons above it.
export function StockBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-10 items-center gap-2.5 rounded-full border border-[rgb(79_106_76/0.35)] bg-[rgb(79_106_76/0.08)] px-4 font-body text-base leading-none font-medium text-[#3f5a3c]">
      <span aria-hidden="true" className="relative flex size-2.5">
        <span className="absolute inset-0 rounded-full bg-[#4f6a4c] opacity-40 motion-safe:animate-ping" />
        <span className="relative size-2.5 rounded-full bg-[#4f6a4c]" />
      </span>
      {children}
    </span>
  );
}
