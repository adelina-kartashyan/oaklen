import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { AiAssist, BrowseCategories, CommonQuestions, ContactCards, HelpSearch, MobileHelpBar, StillNeedHelp, TopicCards, TrackOrder, TrustCards } from "@/components/help/HelpParts";

export const metadata = { title: "Help & Support · Oaklen" };

// Figma "Oaklen_help" at 1920, 1200 and 390. The phone frame reorders the sections: the track card
// comes straight after the title, then search, AI answers, topics, trust, questions and categories.
export default function HelpPage() {
  return (
    <>
      <Navigation />
      <main className="container-page flex flex-col gap-6 pt-3 pb-12 md:gap-12 md:pt-9 md:pb-16 desk:gap-[60px] desk:pb-[60px]">
        <nav aria-label="Breadcrumb" className="order-0 hidden md:block">
          <ol className="flex flex-wrap items-center font-body text-base leading-6">
            {[
              ["Home", "/"],
              ["Resources", "/journal"],
            ].map(([label, href]) => (
              <li key={label} className="flex items-center">
                <Link href={href} className="text-border-input hover:text-text-primary hover:underline">
                  {label}
                </Link>
                <span aria-hidden="true" className="pr-1 pl-1.5 text-text-primary">
                  /
                </span>
              </li>
            ))}
            <li aria-current="page" className="font-medium text-text-primary">
              Help
            </li>
          </ol>
        </nav>

        <header className="order-1 flex max-w-[680px] flex-col gap-3 md:-mt-4">
          <h1 className="type-page text-text-primary">How can we help?</h1>
          <p className="type-body-md text-text-secondary">Search our guides, track an order, or reach our team directly.</p>
        </header>
        <div className="order-3 md:order-2 md:-mt-6 desk:-mt-9">
          <HelpSearch />
        </div>
        <div className="order-6 md:order-3">
          <TrustCards />
        </div>
        <div className="order-2 md:order-4">
          <TrackOrder />
        </div>
        <div className="order-5">
          <TopicCards />
        </div>
        <div className="order-4 md:order-6">
          <AiAssist />
        </div>
        <div className="order-7">
          <CommonQuestions />
        </div>
        <div className="order-8">
          <BrowseCategories />
        </div>
        <div className="order-9">
          <ContactCards />
        </div>
        <div className="order-10">
          <StillNeedHelp />
        </div>
      </main>
      <Footer />
      <div aria-hidden="true" className="h-[76px] md:hidden" />
      <MobileHelpBar />
    </>
  );
}
