"use client";

import { useSyncExternalStore } from "react";

// Tiny shared store for client state that several components read
// (current product selection, shopping bag). Optionally kept in localStorage.
export function createStore<T>(initial: T, key?: string) {
  let state = initial;
  let loaded = !key;
  const listeners = new Set<() => void>();

  const get = () => {
    if (!loaded) {
      loaded = true;
      try {
        const raw = localStorage.getItem(key!);
        if (raw) state = JSON.parse(raw);
      } catch {
        /* storage unavailable */
      }
    }
    return state;
  };
  const set = (next: T | ((s: T) => T)) => {
    state = typeof next === "function" ? (next as (s: T) => T)(get()) : next;
    if (key) {
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        /* keep in memory */
      }
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  };
  const use = () => useSyncExternalStore(subscribe, get, () => initial);
  return { get, set, use };
}

export type Selection = { type: string; material: string; color: string; options: Record<string, string> };
export const selection = createStore<Selection>({ type: "", material: "", color: "", options: {} });

export type BagItem = {
  key: string;
  id: string;
  name: string;
  price: number;
  compareAt?: number;
  image: string;
  qty: number;
  material: string;
  color: string;
};
// The bag lives in the browser for now; with accounts it moves to the user's cart.
// A first visit starts with the two items from the Figma "Shopping bag" frame.
export const sampleBag: BagItem[] = [
  {
    key: "danish-court-lounge|sample",
    id: "danish-court-lounge",
    name: "Danish court lounge",
    price: 1170,
    compareAt: 1300,
    image: "/images/p-danish.webp",
    qty: 1,
    material: "Woven fabric, Natural Oak",
    color: "Beige",
  },
  {
    key: "oslo-lounge-chair|sample",
    id: "oslo-lounge-chair",
    name: "Oslo Lounge Chair",
    price: 900,
    compareAt: 1000,
    image: "/images/p-oslo.webp",
    qty: 1,
    material: "Performance Velvet, Solid Oak",
    color: "Ivory",
  },
];
export const bag = createStore<BagItem[]>(sampleBag, "oaklen:bag");

// Checkout details carried from the bag and the sign-in overlay into the checkout steps.
export type Address = {
  method: "delivery" | "pickup";
  first: string;
  last: string;
  street: string;
  city: string;
  country: string;
  region: string;
  phone: string;
  billingSame: boolean;
  newsletter: boolean;
};
export type ShippingMethod = "standard" | "pickup";
export type PaymentInfo = { method: "card" | "paypal" | "klarna" | "googlepay"; last4?: string };
export type CheckoutInfo = { email: string; promo: boolean; address?: Address; shipping?: ShippingMethod; payment?: PaymentInfo };
export const SHIPPING_COST: Record<ShippingMethod, number> = { standard: 50, pickup: 0 };
export const checkout = createStore<CheckoutInfo>({ email: "", promo: false }, "oaklen:checkout");
