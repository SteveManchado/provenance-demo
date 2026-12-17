"use client";

import { useHydrated, useWatchlist, type WatchedArtwork } from "@/lib/store/watchlist";

export function WatchButton({ artwork }: { artwork: Omit<WatchedArtwork, "addedAt"> }) {
  const watched = useWatchlist((s) => Boolean(s.items[artwork.id]));
  const toggle = useWatchlist((s) => s.toggle);
  const hydrated = useHydrated();
  const active = hydrated && watched;

  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={!hydrated}
      onClick={() => toggle(artwork)}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
        active ? "border-accent bg-accent text-canvas" : "border-line bg-surface hover:border-accent/50"
      }`}
    >
      {active ? "★ Watching" : "☆ Add to watchlist"}
    </button>
  );
}
