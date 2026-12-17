"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArtworkCard, ArtworkCardSkeleton } from "@/components/artwork-card";
import { ApiError } from "@/lib/api/client";
import { useArtworkList, type ArtworkFilters } from "@/lib/api/queries";
import { MEDIUMS, SORTS, type Medium, type Sort } from "@/lib/data/types";

const SORT_LABELS: Record<Sort, string> = {
  "valuation-desc": "Highest value",
  "valuation-asc": "Lowest value",
  "change-desc": "Biggest 12-month gain",
  "year-desc": "Most recent works",
};

/** Filters live in the URL, so results are shareable and survive refresh and back/forward. */
function useFiltersFromUrl(): ArtworkFilters {
  const params = useSearchParams();
  const medium = params.get("medium");
  const sort = params.get("sort");
  return {
    q: params.get("q") || undefined,
    medium: MEDIUMS.includes(medium as Medium) ? (medium as Medium) : undefined,
    sort: SORTS.includes(sort as Sort) ? (sort as Sort) : "valuation-desc",
  };
}

export function Explorer() {
  const filters = useFiltersFromUrl();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(filters.q ?? "");

  function setParam(key: string, value: string | undefined) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  // Debounce typing so we query once the user pauses, not on every key.
  useEffect(() => {
    const value = search.trim() || undefined;
    if (value === filters.q) return;
    const t = setTimeout(() => setParam("q", value), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const query = useArtworkList(filters);
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  const total = query.data?.pages[0]?.total;

  // Infinite scroll: load the next page when the sentinel gets near the viewport.
  const sentinel = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="space-y-6">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-[1fr_auto_auto]">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Search</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Title or artist"
            className="rounded-lg border border-line bg-canvas px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Medium</span>
          <select value={filters.medium ?? ""} onChange={(e) => setParam("medium", e.target.value || undefined)} className="rounded-lg border border-line bg-canvas px-3 py-2">
            <option value="">All mediums</option>
            {MEDIUMS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Sort by</span>
          <select
            value={filters.sort}
            onChange={(e) => setParam("sort", e.target.value === "valuation-desc" ? undefined : e.target.value)}
            className="rounded-lg border border-line bg-canvas px-3 py-2"
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {SORT_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </form>

      <p className="text-sm text-muted" aria-live="polite">
        {query.isPending ? "Loading works…" : total !== undefined ? `${total} work${total === 1 ? "" : "s"} found` : null}
      </p>

      {query.isError && !items.length ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <ul className={`grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-4 ${query.isPlaceholderData ? "opacity-60" : ""}`} aria-busy={query.isFetching}>
          {items.map((a) => (
            <li key={a.id}>
              <ArtworkCard artwork={a} />
            </li>
          ))}
          {(query.isPending || isFetchingNextPage) &&
            Array.from({ length: 4 }, (_, i) => (
              <li key={`s${i}`}>
                <ArtworkCardSkeleton />
              </li>
            ))}
        </ul>
      )}

      {!query.isPending && total === 0 && <p className="rounded-card border border-dashed border-line p-8 text-center text-muted">No works match these filters.</p>}

      <div ref={sentinel} />
      {hasNextPage && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="rounded-full border border-line px-4 py-2 text-sm hover:border-accent/50 disabled:opacity-50"
          >
            {isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
      {query.isFetchNextPageError && <ErrorState error={query.error} onRetry={() => fetchNextPage()} />}
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  const message =
    error instanceof ApiError && error.status === 429
      ? `The API is rate limiting requests. Try again in ${error.retryAfter ?? "a few"} seconds.`
      : "We couldn't load the catalogue.";
  return (
    <div role="alert" className="rounded-card border border-negative/30 bg-negative/5 p-6 text-center">
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="mt-3 rounded-full bg-ink px-4 py-2 text-sm text-canvas">
        Try again
      </button>
    </div>
  );
}
