import type { Metadata } from "next";
import { Figtree, Instrument_Sans, Instrument_Serif, Mulish, Playfair_Display, Quicksand } from "next/font/google";
import "./globals.css";
import { LiquidButtons } from "@/components/ui/LiquidButtons";

// Body text, labels and inputs use Router (a licensed font). Mulish is the free stand-in.
const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

// Proposed body and small-UI font: Instrument Sans. Open, slightly narrow letters that stay easy to read
// in long text, with enough character to not feel generic. Used for body, reviews, badges, chips and filters.
const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

// Display font for the hero headline only: The Seasons (licensed). Playfair Display is the free stand-in.
const displayFallback = Playfair_Display({
  variable: "--font-display-fallback",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Headings use Real Head Pro (a licensed font). Until its files are added to
// /public/fonts, Figtree stands in as the closest free match.
const headingFallback = Figtree({
  variable: "--font-heading-fallback",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Hero accent: an italic serif for the emotional word ("Home."). Freight Big Pro is used first when
// it's in the Adobe kit; Instrument Serif loads as the free stand-in.
const accentSerif = Instrument_Serif({
  variable: "--font-accent-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
});

// Logo wordmark: Neulis Cursive Light from the Adobe kit. Quicksand Light is the free stand-in.
const logoFallback = Quicksand({
  variable: "--font-logo-fallback",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Oaklen | Spaces that feel like home",
  description: "Thoughtfully crafted furniture made with sustainable materials.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${mulish.variable} ${instrumentSans.variable} ${headingFallback.variable} ${accentSerif.variable} ${displayFallback.variable} ${logoFallback.variable}`}>
      <head>
        {/* Adobe Fonts web project (heading font). Loads in the browser on localhost and on the live site. */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/eia0yhq.css" />
      </head>
      <body suppressHydrationWarning>
        {children}
        <LiquidButtons />
      </body>
    </html>
  );
}
