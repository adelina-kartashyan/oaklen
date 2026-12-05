import Link from "next/link";
import { JournalView } from "@/components/journal/JournalView";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";

export const metadata = { title: "The Oaklen Journal · Oaklen" };

export default function JournalPage() {
  return (
    <>
      <Navigation />
      <main className="container-page pt-4 pb-16 md:pt-9 md:pb-24">
        <nav aria-label="Breadcrumb" className="mb-8 hidden md:block">
          <ol className="flex flex-wrap items-center font-body text-base leading-6">
            <li className="flex items-center">
              <Link href="/" className="text-border-input hover:text-text-primary hover:underline">
                Home
              </Link>
              <span aria-hidden="true" className="px-1.5 text-text-primary">
                /
              </span>
            </li>
            <li aria-current="page" className="font-medium text-text-primary">
              Journal
            </li>
          </ol>
        </nav>
        <JournalView />
      </main>
      <Footer />
    </>
  );
}
