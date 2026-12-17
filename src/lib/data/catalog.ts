import { MEDIUMS, type Artwork, type Medium, type Sale, type ValuationPoint } from "./types";

/**
 * Fictional catalogue used by the demo. Every artist, title and auction house
 * here is made up. The data is generated from a fixed seed, so the server, the
 * tests and every build see exactly the same catalogue.
 */

const FIRST = ["Elena", "Tomas", "Ines", "Marcel", "Ada", "Julien", "Noor", "Viktor", "Lucia", "Hugo", "Mara", "Anton", "Sofia", "Emil", "Clara", "Rafael", "Yara", "Oskar", "Leonie", "Mateo"];
const LAST = ["Varga", "Lindqvist", "Okafor", "Delacroix-Bell", "Moreau", "Santana", "Kowal", "Hartmann", "Ibarra", "Novak", "Castell", "Ferreira", "Aaltonen", "Rossi", "Mendel", "Quiroga"];
const NATIONALITIES = ["French", "Canadian", "Colombian", "German", "Italian", "Swedish", "Nigerian", "Spanish", "Polish", "Mexican", "Finnish", "Portuguese"];
const ADJ = ["Quiet", "Blue", "Late", "Broken", "Golden", "Northern", "Small", "Red", "Silent", "Distant", "Open", "Pale", "Burning", "Folded", "Second"];
const NOUN = ["Harbour", "Study", "Garden", "Interior", "Figure", "Window", "Landscape", "Composition", "Orchard", "Field", "Room", "Shore", "Portrait", "Horizon", "Archive"];
const HOUSES = ["Halden & Rowe", "Maison Verlaine", "Corbett Fine Art", "Atelier Nord Auctions", "Kessler Gallery Sales"];

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];
const round = (n: number, step: number) => Math.round(n / step) * step;

export const CATALOG_SIZE = 240;
/** Last month of the valuation series. Fixed so the data never depends on the clock. */
const LAST_MONTH = { year: 2026, month: 11 };

function monthLabel(offset: number) {
  const total = LAST_MONTH.year * 12 + (LAST_MONTH.month - 1) - offset;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
}

function buildArtwork(index: number): Artwork {
  const r = rng(1000 + index * 7919);
  const medium: Medium = pick(r, MEDIUMS);
  const mediumFactor: Record<Medium, number> = {
    "Oil on canvas": 1.6,
    Acrylic: 1.1,
    "Works on paper": 0.55,
    Sculpture: 1.4,
    Photography: 0.45,
    Print: 0.3,
  };

  const base = 8_000 + Math.pow(r(), 2.4) * 900_000 * mediumFactor[medium];
  const drift = (r() - 0.42) * 0.035; // monthly trend
  const noise = 0.03 + r() * 0.05;

  // 24 months of model valuations, oldest first.
  const history: ValuationPoint[] = [];
  let value = base;
  for (let m = 23; m >= 0; m--) {
    value = value * (1 + drift + (r() - 0.5) * noise);
    history.push({ month: monthLabel(m), value: round(value, 100) });
  }

  const valuation = history[history.length - 1].value;
  const yearAgo = history[history.length - 13].value;
  const change12m = Math.round(((valuation - yearAgo) / yearAgo) * 1000) / 10;
  const confidence = Math.round((0.55 + r() * 0.4) * 100) / 100;
  const spread = 0.12 + (1 - confidence) * 0.4;

  const sales: Sale[] = [];
  const saleCount = Math.floor(r() * 4);
  for (let s = 0; s < saleCount; s++) {
    const year = 2012 + Math.floor(r() * 13);
    sales.push({
      date: `${year}-${String(1 + Math.floor(r() * 12)).padStart(2, "0")}`,
      price: round(base * (0.5 + r() * 0.8), 500),
      house: pick(r, HOUSES),
    });
  }
  sales.sort((a, b) => b.date.localeCompare(a.date));

  const width = 30 + Math.floor(r() * 170);
  const height = 30 + Math.floor(r() * 170);

  return {
    id: `aw-${String(index + 1).padStart(4, "0")}`,
    title: `${pick(r, ADJ)} ${pick(r, NOUN)}${r() > 0.7 ? ` No. ${1 + Math.floor(r() * 9)}` : ""}`,
    artist: `${pick(r, FIRST)} ${pick(r, LAST)}`,
    nationality: pick(r, NATIONALITIES),
    year: 1948 + Math.floor(r() * 77),
    medium,
    dimensions: medium === "Sculpture" ? `${height} × ${width} × ${20 + Math.floor(r() * 60)} cm` : `${height} × ${width} cm`,
    valuation,
    estimateLow: round(valuation * (1 - spread), 500),
    estimateHigh: round(valuation * (1 + spread), 500),
    confidence,
    change12m,
    history,
    sales,
    hue: Math.floor(r() * 360),
  };
}

export const CATALOG: readonly Artwork[] = Array.from({ length: CATALOG_SIZE }, (_, i) => buildArtwork(i));
