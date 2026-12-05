/* eslint-disable @next/next/no-img-element */

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

/**
 * One avatar for the whole site (shop header, dashboard header, account menu, profile).
 * A photo framed on the face, or initials on the warm beige when there's no photo.
 * A thin inner ring keeps light photos from melting into the page. Decorative: the name is always
 * given next to it or in the button's label, so it has no alt text of its own.
 */
export function Avatar({ name, photo, size = 40 }: { name: string; photo?: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0 overflow-hidden rounded-full bg-[rgb(237_209_170/0.45)] after:absolute after:inset-0 after:rounded-full after:shadow-[inset_0_0_0_1px_rgb(47_39_34/0.08)]"
      style={{ width: size, height: size }}
    >
      {photo ? (
        // The sample photos are full-length cut-outs; this frames the whole head with a little space above it.
        <img src={photo} alt="" className="absolute top-[22%] left-[-3%] w-[115%] max-w-none" />
      ) : (
        <span className="flex size-full items-center justify-center font-heading font-medium text-[#693f22]" style={{ fontSize: Math.round(size * 0.38) }}>
          {initials(name)}
        </span>
      )}
    </span>
  );
}
