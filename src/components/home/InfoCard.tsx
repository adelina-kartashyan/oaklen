import Image from "next/image";
import { Button } from "@/components/ui/Button";

// Figma "Cards_info": 340px image, title, body and a text button with an arrow chip.
type Info = { title: string; body: string; cta: string; image: string };

export function InfoCard({ info }: { info: Info }) {
  return (
    <article className="flex h-full flex-col gap-6 bg-surface pb-8 shadow-raised desk:gap-10 desk:pb-14">
      <div className="relative h-[220px] w-full overflow-hidden md:h-[260px] desk:h-[340px]">
        <Image src={info.image} alt="" fill sizes="(min-width: 1440px) 460px, (min-width: 768px) 45vw, 85vw" className="object-cover" />
      </div>
      <div className="flex flex-col gap-4 px-5 desk:px-[30px]">
        <div className="flex flex-col gap-3">
          <h3 className="type-h5">{info.title}</h3>
          <p className="type-body-md text-text-secondary">{info.body}</p>
        </div>
        <Button href="#" variant="text">
          {info.cta}
        </Button>
      </div>
    </article>
  );
}
