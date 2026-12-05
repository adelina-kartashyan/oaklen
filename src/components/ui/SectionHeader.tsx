import Link from "next/link";
import { Icon } from "./Icon";

// Section title with an optional "View all" link (shown below desktop, as in the 390/834/1200 frames)
export function SectionHeader({
  title,
  id,
  link,
}: {
  title: string;
  id?: string;
  link?: { label: string; href: string };
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 id={id} className="type-h2 text-text-primary">
        {title}
      </h2>
      {link && (
        <Link
          href={link.href}
          className="group/va desk:hidden inline-flex items-center gap-1 whitespace-nowrap font-heading text-sm text-text-secondary transition-colors hover:text-text-primary md:text-base"
        >
          {link.label}
          <Icon name="arrow-dark" size={16} className="opacity-70 transition-transform duration-300 group-hover/va:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
