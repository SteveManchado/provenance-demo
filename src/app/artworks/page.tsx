import type { Metadata } from "next";
import { Suspense } from "react";
import { ArtworkCardSkeleton } from "@/components/artwork-card";
import { Explorer } from "./explorer";

export const metadata: Metadata = { title: "Explore" };

export default function ArtworksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Explore the catalogue</h1>
        <p className="mt-1 text-muted">Search by title or artist, filter by medium and sort. Results load as you scroll.</p>
      </div>
      {/* The heading ships in the static shell; the explorer reads the URL, so it renders on the client. */}
      <Suspense fallback={<ExplorerFallback />}>
        <Explorer />
      </Suspense>
    </div>
  );
}

function ExplorerFallback() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy>
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i}>
          <ArtworkCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
