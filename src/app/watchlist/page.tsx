import type { Metadata } from "next";
import { WatchlistView } from "./watchlist-view";

export const metadata: Metadata = { title: "Watchlist" };

export default function WatchlistPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Your watchlist</h1>
        <p className="mt-1 text-muted">Saved in this browser. Current values are fetched from the API, so you can see the change since you added each work.</p>
      </div>
      <WatchlistView />
    </div>
  );
}
