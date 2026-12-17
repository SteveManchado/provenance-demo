import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { getArtwork, getComparables, getFeaturedIds } from "@/lib/data/query";
import { formatMonth, formatUSD } from "@/lib/format";
import { ArtworkCard } from "@/components/artwork-card";
import { ArtworkThumb } from "@/components/artwork-thumb";
import { ChangeBadge } from "@/components/change-badge";
import { ValuationChart } from "@/components/valuation-chart";
import { WatchButton } from "@/components/watch-button";
import { ValuationRequestForm } from "./valuation-request-form";

/**
 * The most valuable works are prerendered at build time. Any other id gets the
 * static shell (the Suspense fallback) right away, is rendered on demand and
 * then cached, which is ISR with Cache Components.
 */
export async function generateStaticParams() {
  return getFeaturedIds(24).map((id) => ({ id }));
}

async function loadArtwork(id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`artwork:${id}`);
  const artwork = getArtwork(id);
  return artwork ? { artwork, comparables: getComparables(artwork) } : null;
}

export async function generateMetadata(props: PageProps<"/artworks/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const data = await loadArtwork(id);
  return data ? { title: `${data.artwork.title} by ${data.artwork.artist}` } : { title: "Artwork not found" };
}

export default function ArtworkPage(props: PageProps<"/artworks/[id]">) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <ArtworkDetail params={props.params} />
    </Suspense>
  );
}

async function ArtworkDetail({ params }: Pick<PageProps<"/artworks/[id]">, "params">) {
  const { id } = await params;
  const data = await loadArtwork(id);
  if (!data) notFound();
  const { artwork: a, comparables } = data;

  return (
    <article className="space-y-12">
      <Link href="/artworks" className="text-sm text-muted hover:text-ink">
        ← Back to the catalogue
      </Link>

      <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ArtworkThumb id={a.id} hue={a.hue} title={a.title} className="aspect-square w-full rounded-card border border-line" />
        <div className="space-y-6">
          <header className="space-y-2">
            <p className="text-sm uppercase tracking-wide text-muted">
              {a.artist} · {a.nationality}
            </p>
            <h1 className="font-display text-4xl">{a.title}</h1>
            <p className="text-muted">
              {a.year} · {a.medium} · {a.dimensions}
            </p>
          </header>

          <section aria-labelledby="valuation-heading" className="rounded-card border border-line bg-surface p-5 shadow-card">
            <h2 id="valuation-heading" className="text-sm text-muted">
              Model valuation
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <p className="text-4xl font-semibold tabular-nums">{formatUSD(a.valuation)}</p>
              <ChangeBadge value={a.change12m} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted">Estimate range</dt>
                <dd className="tabular-nums">
                  {formatUSD(a.estimateLow)} – {formatUSD(a.estimateHigh)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Model confidence</dt>
                <dd className="flex items-center gap-2">
                  <meter min={0} max={1} low={0.65} high={0.8} optimum={1} value={a.confidence} className="h-2 w-24" />
                  <span className="tabular-nums">{Math.round(a.confidence * 100)}%</span>
                </dd>
              </div>
            </dl>
            <div className="mt-5">
              <WatchButton artwork={{ id: a.id, title: a.title, artist: a.artist, valuationAtAdd: a.valuation }} />
            </div>
          </section>
        </div>
      </div>

      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading" className="font-display text-2xl">
          Valuation history
        </h2>
        <div className="rounded-card border border-line bg-surface p-4">
          <ValuationChart history={a.history} low={a.estimateLow} high={a.estimateHigh} />
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="sales-heading" className="space-y-3">
          <h2 id="sales-heading" className="font-display text-2xl">
            Auction history
          </h2>
          {a.sales.length ? (
            <ul className="divide-y divide-line rounded-card border border-line bg-surface">
              {a.sales.map((s) => (
                <li key={`${s.date}-${s.house}`} className="flex justify-between gap-4 px-5 py-3 text-sm">
                  <span>
                    {formatMonth(s.date)} · {s.house}
                  </span>
                  <span className="tabular-nums">{formatUSD(s.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-card border border-dashed border-line p-5 text-sm text-muted">No public sales on record. The valuation relies on comparable works.</p>
          )}
        </section>

        <section aria-labelledby="request-heading" className="space-y-3">
          <h2 id="request-heading" className="font-display text-2xl">
            Request a full valuation
          </h2>
          <div className="rounded-card border border-line bg-surface p-5">
            <ValuationRequestForm artworkId={a.id} />
          </div>
        </section>
      </div>

      <section aria-labelledby="comparables-heading" className="space-y-4">
        <h2 id="comparables-heading" className="font-display text-2xl">
          Comparable works
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {comparables.map((c) => (
            <li key={c.id}>
              <ArtworkCard artwork={c} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

function DetailFallback() {
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" aria-busy>
      <div className="aspect-square animate-pulse rounded-card bg-line/60" />
      <div className="space-y-4">
        <div className="h-4 w-1/3 animate-pulse rounded bg-line" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-line" />
        <div className="h-40 animate-pulse rounded-card bg-line/60" />
      </div>
    </div>
  );
}
