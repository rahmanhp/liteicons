import { ICON_BY_SLUG, STYLES, type IconStyle } from "./icons";

/**
 * Anonymous usage counts for the private /stats page. Only these events exist, and each one carries at most
 * an icon slug, a style, a Download-all variant, a bundle size or a short search query that found nothing.
 */
export const EVENTS = {
  copy_svg: "Copy SVG",
  copy_jsx: "Copy JSX",
  download_svg: "Download SVG",
  download_png: "Download PNG",
  add_bundle: "Add to bundle",
  bundle_download: "Bundle ZIP",
  download_all: "Download all",
  search_miss: "Search with no results",
} as const;
export type StatEvent = keyof typeof EVENTS;

/** Events that are about one icon (counted per icon and per style). */
export const ICON_EVENTS: StatEvent[] = ["copy_svg", "copy_jsx", "download_svg", "download_png", "add_bundle"];

export type TrackPayload = {
  e: StatEvent;
  slug?: string;
  style?: IconStyle;
  /** Download all variant. */
  v?: "white" | "black";
  /** Bundle size. */
  n?: number;
  /** Search query that found nothing. */
  q?: string;
};

export const MAX_QUERY = 40;

/** Normalizes a search query for counting: lowercase, single spaces, at most 40 characters. */
export function normalizeQuery(q: string) {
  return q.toLowerCase().replace(/\s+/g, " ").trim().slice(0, MAX_QUERY);
}

/** Validates an incoming payload. Returns null for anything that isn't a known, well-formed event. */
export function parsePayload(raw: unknown): TrackPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.e !== "string" || !(r.e in EVENTS)) return null;
  const e = r.e as StatEvent;
  if (ICON_EVENTS.includes(e)) {
    if (typeof r.slug !== "string" || !ICON_BY_SLUG.has(r.slug)) return null;
    if (!STYLES.includes(r.style as IconStyle)) return null;
    return { e, slug: r.slug, style: r.style as IconStyle };
  }
  if (e === "download_all") {
    if (r.v !== "white" && r.v !== "black") return null;
    return { e, v: r.v };
  }
  if (e === "bundle_download") {
    const n = Number(r.n);
    if (!Number.isInteger(n) || n < 1 || n > 300) return null;
    return { e, n };
  }
  // search_miss
  if (typeof r.q !== "string") return null;
  const q = normalizeQuery(r.q);
  if (q.length < 2) return null;
  return { e, q };
}

/** Calendar day in Asia/Jakarta (the author's time zone), e.g. "2026-12-01". */
export function statDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
