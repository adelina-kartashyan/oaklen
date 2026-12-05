"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { session } from "@/lib/session";

// Customer-service links point at the account dashboard when someone is signed in, and at the
// public shop pages when they are not. Write the account path; guests are sent to the shop version.
const forGuests: Record<string, string> = {
  "/account/returns": "/help#faq",
  "/account/tracking": "/help#track",
  "/account/help": "/help#contact-title",
  "/account/wishlist": "/wishlist",
};
const forMembers: Record<string, string> = {
  "/wishlist": "/account/wishlist",
};

export function useSmartHref() {
  const me = session.use();
  return (href: string) => (me.signedIn ? forMembers[href] : forGuests[href]) ?? href;
}

export function SmartLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const map = useSmartHref();
  return <Link href={map(href)} {...rest} />;
}
