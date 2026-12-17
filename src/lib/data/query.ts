import { z } from "zod";
import { CATALOG } from "./catalog";
import { MEDIUMS, SORTS, type Artwork, type ArtworkPage, type ArtworkSummary } from "./types";

/** Query string contract of GET /api/artworks. Shared by the route handler and the client. */
export const listQuerySchema = z.object({
  cursor: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(48).default(24),
  q: z.string().trim().max(80).optional().transform((v) => v || undefined),
  medium: z.enum(MEDIUMS).optional(),
  sort: z.enum(SORTS).default("valuation-desc"),
});

export type ListQuery = z.input<typeof listQuerySchema>;

export function toSummary(a: Artwork): ArtworkSummary {
  return {
    id: a.id,
    title: a.title,
    artist: a.artist,
    year: a.year,
    medium: a.medium,
    valuation: a.valuation,
    change12m: a.change12m,
    hue: a.hue,
  };
}

const comparators: Record<(typeof SORTS)[number], (a: Artwork, b: Artwork) => number> = {
  "valuation-desc": (a, b) => b.valuation - a.valuation,
  "valuation-asc": (a, b) => a.valuation - b.valuation,
  "change-desc": (a, b) => b.change12m - a.change12m,
  "year-desc": (a, b) => b.year - a.year,
};

/** Cursor-based listing. The cursor is the offset of the next item. */
export function listArtworks(input: ListQuery): ArtworkPage {
  const { cursor, limit, q, medium, sort } = listQuerySchema.parse(input);
  const needle = q?.toLowerCase();

  const filtered = CATALOG.filter(
    (a) =>
      (!medium || a.medium === medium) &&
      (!needle || a.title.toLowerCase().includes(needle) || a.artist.toLowerCase().includes(needle)),
  ).sort(comparators[sort]);

  const items = filtered.slice(cursor, cursor + limit).map(toSummary);
  const next = cursor + items.length;

  return {
    items,
    nextCursor: next < filtered.length ? next : null,
    total: filtered.length,
  };
}

export function getArtwork(id: string): Artwork | null {
  return CATALOG.find((a) => a.id === id) ?? null;
}

/** Other works in the same medium with the closest valuation. */
export function getComparables(artwork: Artwork, count = 4): ArtworkSummary[] {
  return CATALOG.filter((a) => a.medium === artwork.medium && a.id !== artwork.id)
    .sort((a, b) => Math.abs(a.valuation - artwork.valuation) - Math.abs(b.valuation - artwork.valuation))
    .slice(0, count)
    .map(toSummary);
}

export function getMarketStats() {
  const total = CATALOG.reduce((sum, a) => sum + a.valuation, 0);
  const sorted = [...CATALOG].sort((a, b) => b.change12m - a.change12m);
  const median = [...CATALOG].sort((a, b) => a.change12m - b.change12m)[Math.floor(CATALOG.length / 2)].change12m;

  return {
    count: CATALOG.length,
    totalValue: total,
    medianChange: median,
    topGainers: sorted.slice(0, 5).map(toSummary),
    byMedium: MEDIUMS.map((m) => {
      const works = CATALOG.filter((a) => a.medium === m);
      return {
        medium: m,
        count: works.length,
        avgChange: Math.round((works.reduce((s, a) => s + a.change12m, 0) / works.length) * 10) / 10,
      };
    }),
  };
}

/** Ids to prerender at build time: the most valuable works. */
export function getFeaturedIds(count = 24): string[] {
  return [...CATALOG].sort((a, b) => b.valuation - a.valuation).slice(0, count).map((a) => a.id);
}
