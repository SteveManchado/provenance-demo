import Link from "next/link";
import type { ArtworkSummary } from "@/lib/data/types";
import { formatUSDCompact } from "@/lib/format";
import { ArtworkThumb } from "./artwork-thumb";
import { ChangeBadge } from "./change-badge";

export function ArtworkCard({ artwork }: { artwork: ArtworkSummary }) {
  return (
    <Link
      href={`/artworks/${artwork.id}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition hover:-translate-y-0.5 hover:border-accent/40"
    >
      <ArtworkThumb id={artwork.id} hue={artwork.hue} title={artwork.title} className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-muted">
          {artwork.medium} · {artwork.year}
        </p>
        <h3 className="font-display text-lg leading-snug group-hover:text-accent">{artwork.title}</h3>
        <p className="text-sm text-muted">{artwork.artist}</p>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted">Model value</p>
            <p className="text-lg font-semibold tabular-nums">{formatUSDCompact(artwork.valuation)}</p>
          </div>
          <ChangeBadge value={artwork.change12m} />
        </div>
      </div>
    </Link>
  );
}

export function ArtworkCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface" aria-hidden>
      <div className="aspect-[4/3] animate-pulse bg-line/60" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-line" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-line" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-line" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-line" />
      </div>
    </div>
  );
}
