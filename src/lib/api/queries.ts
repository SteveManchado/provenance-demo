"use client";

import { useInfiniteQuery, useQueries } from "@tanstack/react-query";
import { useApi } from "@/app/providers";
import type { Medium, Sort } from "@/lib/data/types";

export type ArtworkFilters = { q?: string; medium?: Medium; sort: Sort };

/** Query key factory: one place that decides how cache entries are grouped and invalidated. */
export const artworkKeys = {
  all: ["artworks"] as const,
  lists: () => [...artworkKeys.all, "list"] as const,
  list: (filters: ArtworkFilters) => [...artworkKeys.lists(), filters] as const,
  detail: (id: string) => [...artworkKeys.all, "detail", id] as const,
};

export const PAGE_SIZE = 24;

export function useArtworkList(filters: ArtworkFilters) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: artworkKeys.list(filters),
    queryFn: ({ pageParam, signal }) => api.listArtworks({ ...filters, cursor: pageParam, limit: PAGE_SIZE }, signal),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    // Keep showing the previous results while a new filter loads, instead of flashing a skeleton.
    placeholderData: (previous) => previous,
  });
}

export function useArtworkDetails(ids: string[]) {
  const api = useApi();
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: artworkKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => api.getArtwork(id, signal),
    })),
  });
}
