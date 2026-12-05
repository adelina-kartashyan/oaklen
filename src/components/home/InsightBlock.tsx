import Image from "next/image";
import { Button } from "@/components/ui/Button";

// Figma "Brand or product insights": image left (708x472), text right from 1024px.
type Insight = { section: string; title: string; body: string; cta: string; image: string; alt: string };

export function InsightBlock({ insight, id, href = "#" }: { insight: Insight; id: string; href?: string }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 md:gap-5 desk:gap-6">
      <h2 id={id} className="type-h2">
        {insight.section}
      </h2>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12 desk:gap-20">
        <div className="relative aspect-[708/472] w-full shrink-0 overflow-hidden bg-listing lg:aspect-square lg:w-[44%] desk:aspect-[708/472] desk:w-[708px]">
          <Image src={insight.image} alt={insight.alt} fill sizes="(min-width: 1440px) 708px, (min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </div>
        <div className="flex max-w-[563px] flex-col gap-5 desk:gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="type-h4">{insight.title}</h3>
            <p className="type-body-md text-text-secondary">{insight.body}</p>
          </div>
          <Button href={href} size="md" icon="arrow-btn" className="self-start">
            {insight.cta}
          </Button>
        </div>
      </div>
    </section>
  );
}
