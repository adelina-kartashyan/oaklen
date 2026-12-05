/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/ui/Logo";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutBagLink } from "@/components/checkout/CheckoutBagLink";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Checkout | Oaklen" };

const legal = ["Privacy Policy", "Terms and conditions"];

// Figma "Checkout_01": the checkout uses a minimal navigation (logo and bag) and a minimal footer.
export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-border-mild/60 bg-nav md:border-0 md:bg-white">
        <div className="mx-auto flex h-[60px] max-w-[1456px] items-center justify-between px-6 md:h-auto md:px-12 md:pt-10 lg:px-24 desk:pt-20">
          <Link href="/" aria-label="Oaklen home">
            <Logo className="text-[28px] md:hidden" />
            <Logo className="hidden text-[34px] md:block" />
          </Link>
          <CheckoutBagLink />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1456px] flex-1 px-6 pt-6 pb-16 md:px-12 md:pt-14 lg:px-24 lg:pt-[72px] lg:pb-24 desk:pt-20">
        <CheckoutView />
      </main>

      <footer className="border-t border-border-mild bg-[#fffefc]">
        <ul className="flex flex-col items-center justify-center gap-1 px-6 py-4 text-center font-body text-base leading-6 text-text-primary md:flex-row md:gap-9">
          <li>© 2026 Oaklen. All rights reserved.</li>
          {legal.map((l) => (
            <li key={l}>
              <Link href="#" className="link-draw">
                {l}
              </Link>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
