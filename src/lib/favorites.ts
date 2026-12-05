"use client";

import { useSyncExternalStore } from "react";
import { wishlistSeed } from "./wishlist";

// Wishlist kept in the browser for now. When accounts are added this moves to
// the user's saved data, and this hook keeps the same shape.
const KEY = "oaklen:favorites";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    // A first visit starts with the saved items from the Figma "Wishlist" frame.
    cache = raw ? JSON.parse(raw) : wishlistSeed.map((s) => s.id);
  } catch {
    cache = [];
  }
  return cache!;
}

function write(ids: string[]) {
  cache = ids;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}

const EMPTY: string[] = [];

export function useFavorites() {
  const ids = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY,
  );
  const toggle = (id: string) => write(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]);
  return { ids, toggle, has: (id: string) => ids.includes(id), set: write };
}
