"use client";

import Link from "next/link";
import { useHydrated, useWatchlist } from "@/lib/store/watchlist";

export function WatchlistLink() {
  // Selecting a derived number means this only re-renders when the count changes.
  const count = useWatchlist((s) => Object.keys(s.items).length);
  const hydrated = useHydrated();

  return (
    <Link href="/watchlist" className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm hover:border-accent/50">
      Watchlist
      <span className="min-w-5 rounded-full bg-accent-soft px-1.5 text-center text-xs font-medium tabular-nums text-accent">
        {hydrated ? count : "–"}
      </span>
    </Link>
  );
}
