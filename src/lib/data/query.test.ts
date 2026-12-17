/** @jest-environment node */
import { CATALOG, CATALOG_SIZE } from "./catalog";
import { getArtwork, getComparables, listArtworks } from "./query";

describe("catalogue", () => {
  it("is deterministic and has unique ids", () => {
    expect(CATALOG).toHaveLength(CATALOG_SIZE);
    expect(new Set(CATALOG.map((a) => a.id)).size).toBe(CATALOG_SIZE);
    expect(CATALOG[0].id).toBe("aw-0001");
  });

  it("keeps every valuation inside its estimate range", () => {
    for (const a of CATALOG) {
      expect(a.estimateLow).toBeLessThanOrEqual(a.valuation);
      expect(a.estimateHigh).toBeGreaterThanOrEqual(a.valuation);
      expect(a.history).toHaveLength(24);
    }
  });
});

describe("listArtworks", () => {
  it("walks the whole catalogue with cursors, without gaps or duplicates", () => {
    const seen: string[] = [];
    let cursor: number | null = 0;
    while (cursor !== null) {
      const page = listArtworks({ cursor, limit: 48 });
      seen.push(...page.items.map((i) => i.id));
      cursor = page.nextCursor;
    }
    expect(seen).toHaveLength(CATALOG_SIZE);
    expect(new Set(seen).size).toBe(CATALOG_SIZE);
  });

  it("filters by medium and reports the filtered total", () => {
    const page = listArtworks({ medium: "Sculpture", limit: 48 });
    expect(page.items.every((i) => i.medium === "Sculpture")).toBe(true);
    expect(page.total).toBe(CATALOG.filter((a) => a.medium === "Sculpture").length);
  });

  it("searches title and artist, case-insensitive", () => {
    const artist = CATALOG[10].artist;
    const page = listArtworks({ q: artist.toUpperCase(), limit: 48 });
    expect(page.total).toBeGreaterThan(0);
    expect(page.items.every((i) => i.artist === artist || i.title.toLowerCase().includes(artist.toLowerCase()))).toBe(true);
  });

  it("sorts by valuation, highest first by default", () => {
    const values = listArtworks({ limit: 48 }).items.map((i) => i.valuation);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it("rejects an invalid limit", () => {
    expect(() => listArtworks({ limit: 500 })).toThrow();
  });
});

describe("lookups", () => {
  it("returns null for an unknown id", () => {
    expect(getArtwork("aw-9999")).toBeNull();
  });

  it("finds comparables in the same medium, excluding the work itself", () => {
    const work = CATALOG[3];
    const comps = getComparables(work);
    expect(comps).toHaveLength(4);
    expect(comps.every((c) => c.medium === work.medium && c.id !== work.id)).toBe(true);
  });
});
