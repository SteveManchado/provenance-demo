"use client";

import Link from "next/link";
import { useShallow } from "zustand/react/shallow";
import { useArtworkDetails } from "@/lib/api/queries";
import { formatUSD } from "@/lib/format";
import { useHydrated, useWatchlist } from "@/lib/store/watchlist";
import { ChangeBadge } from "@/components/change-badge";

export function WatchlistView() {
  const hydrated = useHydrated();
  const items = useWatchlist(useShallow((s) => Object.values(s.items).sort((a, b) => b.addedAt.localeCompare(a.addedAt))));
  const remove = useWatchlist((s) => s.remove);
  const clear = useWatchlist((s) => s.clear);
  const details = useArtworkDetails(hydrated ? items.map((i) => i.id) : []);

  if (!hydrated) return <div className="h-32 animate-pulse rounded-card bg-line/60" aria-busy />;

  if (!items.length) {
    return (
      <div className="rounded-card border border-dashed border-line p-10 text-center">
        <p className="text-muted">Nothing here yet.</p>
        <Link href="/artworks" className="mt-3 inline-block text-accent underline">
          Browse the catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full text-sm">
          <caption className="sr-only">Watched works and their value change since they were added</caption>
          <thead className="text-left text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Work</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">When added</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Now</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Change</th>
              <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => {
              const q = details[i];
              const now = q?.data?.valuation;
              const change = now !== undefined ? ((now - item.valuationAtAdd) / item.valuationAtAdd) * 100 : undefined;
              return (
                <tr key={item.id} className="border-t border-line">
                  <th scope="row" className="px-5 py-3 text-left font-normal">
                    <Link href={`/artworks/${item.id}`} className="font-medium hover:text-accent">
                      {item.title}
                    </Link>
                    <span className="block text-muted">{item.artist}</span>
                  </th>
                  <td className="px-5 py-3 text-right tabular-nums">{formatUSD(item.valuationAtAdd)}</td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    {q?.isError ? <span className="text-negative">Unavailable</span> : now !== undefined ? formatUSD(now) : <span className="text-muted">…</span>}
                  </td>
                  <td className="px-5 py-3 text-right">{change !== undefined && <ChangeBadge value={change} label="Change since added" />}</td>
                  <td className="px-5 py-3 text-right">
                    <button type="button" onClick={() => remove(item.id)} className="text-muted hover:text-negative">
                      Remove<span className="sr-only"> {item.title}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={clear} className="text-sm text-muted underline hover:text-negative">
        Clear watchlist
      </button>
    </div>
  );
}
