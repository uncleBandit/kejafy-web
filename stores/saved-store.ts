"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ListingFeedItem } from "@/types";

/**
 * Saved properties. The API records the "like" (so sellers see interest),
 * but it has no "list my liked listings" endpoint, so, like the Android
 * app's favourites, we keep a local snapshot of each saved card and refresh
 * it when the listing is opened again.
 */
interface SavedState {
  items: Record<number, ListingFeedItem & { savedAt: string }>;
  save: (listing: ListingFeedItem) => void;
  remove: (id: number) => void;
  refresh: (listing: ListingFeedItem) => void;
  clear: () => void;
}

export const useSavedStore = create<SavedState>()(
  persist(
    (set) => ({
      items: {},
      save: (listing) =>
        set((s) => ({
          items: { ...s.items, [listing.id]: { ...listing, likedByMe: true, savedAt: new Date().toISOString() } },
        })),
      remove: (id) =>
        set((s) => {
          const items = { ...s.items };
          delete items[id];
          return { items };
        }),
      refresh: (listing) =>
        set((s) =>
          s.items[listing.id]
            ? { items: { ...s.items, [listing.id]: { ...s.items[listing.id], ...listing } } }
            : s,
        ),
      clear: () => set({ items: {} }),
    }),
    { name: "kejafy-saved" },
  ),
);
