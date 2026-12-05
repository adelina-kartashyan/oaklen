"use client";

import { createStore } from "@/lib/store";

// Prototype sign-in state. Real auth comes later (needs Adelina's provider choice).
export type Session = { signedIn: boolean; name: string; email: string; photo?: string };
export const session = createStore<Session>({ signedIn: false, name: "", email: "" }, "oaklen:session");

// Prototype: every signed-in account uses the sample profile photo, the same one the account page shows.
export const SAMPLE_PHOTO = "/images/acc-avatar.webp";

export const signIn = (email: string, name?: string, photo?: string) => {
  const guess = email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  session.set({ signedIn: true, email: email.trim(), name: (name || guess || "there").trim(), photo: photo ?? SAMPLE_PHOTO });
};
export const signOut = () => session.set({ signedIn: false, name: "", email: "" });
