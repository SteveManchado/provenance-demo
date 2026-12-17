import Link from "next/link";
import { cacheLife } from "next/cache";
import { getMarketStats } from "@/lib/data/query";
import { formatPct, formatUSDCompact } from "@/lib/format";
import { ArtworkCard } from "@/components/artwork-card";

/**
 * Server Component, cached with `use cache` and prerendered into the static
 * shell. Server Components read the data layer directly; the REST API is for
 * the browser.
 */
export default async function HomePage() {
  "use cache";
  cacheLife("hours");

  const stats = getMarketStats();

  return (
    <div className="space-y-14">
      <section className="max-w-2xl space-y-5">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">Art valuation explorer</p>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">What is a work worth today, and how did it get there?</h1>
        <p className="text-lg text-muted">
          Browse a catalogue of {stats.count} works with a model valuation, an estimate range and 24 months of price history.
        </p>
        <Link href="/artworks" className="inline-flex rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-canvas hover:bg-accent">
          Explore the catalogue
        </Link>
      </section>

      <section aria-labelledby="market-heading" className="space-y-4">
        <h2 id="market-heading" className="font-display text-2xl">
          Market snapshot
        </h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            ["Works tracked", String(stats.count)],
            ["Combined model value", formatUSDCompact(stats.totalValue)],
            ["Median 12-month change", formatPct(stats.medianChange)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-card border border-line bg-surface p-5 shadow-card">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full text-sm">
            <caption className="sr-only">Average 12-month change by medium</caption>
            <thead className="text-left text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Medium</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Works</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Avg. 12-month change</th>
              </tr>
            </thead>
            <tbody>
              {stats.byMedium.map((m) => (
                <tr key={m.medium} className="border-t border-line">
                  <th scope="row" className="px-5 py-3 text-left font-normal">
                    <Link href={`/artworks?medium=${encodeURIComponent(m.medium)}`} className="hover:text-accent">
                      {m.medium}
                    </Link>
                  </th>
                  <td className="px-5 py-3 text-right tabular-nums">{m.count}</td>
                  <td className={`px-5 py-3 text-right tabular-nums ${m.avgChange >= 0 ? "text-positive" : "text-negative"}`}>{formatPct(m.avgChange)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="gainers-heading" className="space-y-4">
        <h2 id="gainers-heading" className="font-display text-2xl">
          Biggest gainers this year
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {stats.topGainers.map((a) => (
            <li key={a.id}>
              <ArtworkCard artwork={a} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
