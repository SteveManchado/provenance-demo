"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WatchedArtwork = {
  id: string;
  title: string;
  artist: string;
  /** Valuation when the work was added, to show the change since then. */
  valuationAtAdd: number;
  addedAt: string;
};

type WatchlistState = {
  items: Record<string, WatchedArtwork>;
  toggle: (artwork: Omit<WatchedArtwork, "addedAt">) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useWatchlist = create<WatchlistState>()(
  persist(
    (set) => ({
      items: {},
      toggle: (artwork) =>
        set((state) => {
          const items = { ...state.items };
          if (items[artwork.id]) delete items[artwork.id];
          else items[artwork.id] = { ...artwork, addedAt: new Date().toISOString() };
          return { items };
        }),
      remove: (id) =>
        set((state) => {
          const items = { ...state.items };
          delete items[id];
          return { items };
        }),
      clear: () => set({ items: {} }),
    }),
    { name: "watchlist-v1", version: 1 },
  ),
);

const noop = () => () => {};

/** False during SSR and the first client render, so persisted state never causes a hydration mismatch. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
