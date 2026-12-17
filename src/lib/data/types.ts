export const MEDIUMS = [
  "Oil on canvas",
  "Acrylic",
  "Works on paper",
  "Sculpture",
  "Photography",
  "Print",
] as const;

export type Medium = (typeof MEDIUMS)[number];

export const SORTS = ["valuation-desc", "valuation-asc", "change-desc", "year-desc"] as const;
export type Sort = (typeof SORTS)[number];

export type ValuationPoint = {
  /** Month in YYYY-MM format. */
  month: string;
  value: number;
};

export type Sale = {
  date: string;
  price: number;
  house: string;
};

export type ArtworkSummary = {
  id: string;
  title: string;
  artist: string;
  year: number;
  medium: Medium;
  valuation: number;
  /** Change of the model valuation over the last 12 months, in percent. */
  change12m: number;
  hue: number;
};

export type Artwork = ArtworkSummary & {
  nationality: string;
  dimensions: string;
  estimateLow: number;
  estimateHigh: number;
  /** Model confidence from 0 to 1. */
  confidence: number;
  history: ValuationPoint[];
  sales: Sale[];
};

export type ArtworkPage = {
  items: ArtworkSummary[];
  nextCursor: number | null;
  total: number;
};
