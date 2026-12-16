import { useSyncExternalStore } from "react";
import { ICON_BY_SLUG, STYLES, STYLE_LABEL, type IconStyle } from "./icons";

/**
 * The bundle ("add to cart"): icons picked one by one, each with its own style and color, downloaded together
 * as one ZIP. It lives in this browser only (localStorage), so there's no account and nothing is sent to a server.
 */
export type BundleItem = {
  slug: string;
  style: IconStyle;
  /** Hex color the user picked, or "" for automatic (currentColor in SVG, the theme's text color in PNG). */
  color: string;
};

export const BUNDLE_STORAGE_KEY = "liteds:icons-bundle";
/** Where bundles were saved before the Lite rename; moved to the new key on first read. */
const LEGACY_KEY = "lite-icons-bundle";
export const BUNDLE_MAX = 300;
export const BUNDLE_FILE = "lite-icons-bundle.zip";

const EMPTY: BundleItem[] = [];
const HEX = /^#[0-9a-f]{6}$/i;

export const sameItem = (a: Pick<BundleItem, "slug" | "style">, b: Pick<BundleItem, "slug" | "style">) =>
  a.slug === b.slug && a.style === b.style;

/** Keeps only valid, known icons; drops duplicates (the last one wins) and anything over the limit. */
export function sanitize(raw: unknown): BundleItem[] {
  if (!Array.isArray(raw)) return [];
  const out: BundleItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const { slug, style, color } = r as Record<string, unknown>;
    if (typeof slug !== "string" || !ICON_BY_SLUG.has(slug)) continue;
    if (!STYLES.includes(style as IconStyle)) continue;
    const item = { slug, style: style as IconStyle, color: typeof color === "string" && HEX.test(color) ? color.toLowerCase() : "" };
    const i = out.findIndex((x) => sameItem(x, item));
    if (i >= 0) out[i] = item;
    else out.push(item);
  }
  return out.slice(0, BUNDLE_MAX);
}

/** File name inside the ZIP, e.g. `heart-solid` or `heart-solid-e11d48` for a custom color. */
export function bundleFileName(item: BundleItem) {
  return `${item.slug}-${item.style}${item.color ? `-${item.color.slice(1)}` : ""}`;
}

export function bundleReadme(items: BundleItem[], siteUrl: string, author: string) {
  const lines = items.map((i) => {
    const name = ICON_BY_SLUG.get(i.slug)?.name ?? i.slug;
    return `  ${bundleFileName(i).padEnd(40)} ${name} · ${STYLE_LABEL[i.style]} · ${i.color || "automatic color"}`;
  });
  return [
    `Lite Icons — your bundle (${items.length} ${items.length === 1 ? "icon" : "icons"})`,
    "",
    "  svg/<file>.svg  24 × 24 SVG (automatic color uses currentColor)",
    "  png/<file>.png  512 × 512 PNG",
    "",
    ...lines,
    "",
    `Credit: Icons by Lite Icons (${author}), ${siteUrl}`,
    "License: Lite Icons License (see LICENSE.txt). Free for personal and commercial use, with credit. Not for resale.",
    "",
  ].join("\n");
}

// ---- store ----

let items: BundleItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read() {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy !== null) {
      if (localStorage.getItem(BUNDLE_STORAGE_KEY) === null) localStorage.setItem(BUNDLE_STORAGE_KEY, legacy);
      localStorage.removeItem(LEGACY_KEY);
    }
    return sanitize(JSON.parse(localStorage.getItem(BUNDLE_STORAGE_KEY) || "[]"));
  } catch {
    return EMPTY;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  items = read();
  // Keep several open tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key !== BUNDLE_STORAGE_KEY) return;
    items = read();
    listeners.forEach((l) => l());
  });
}

function commit(next: BundleItem[]) {
  items = next;
  try {
    if (next.length) localStorage.setItem(BUNDLE_STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(BUNDLE_STORAGE_KEY);
  } catch {
    // Private mode or storage full: the bundle still works until the page is closed.
  }
  listeners.forEach((l) => l());
}

export const bundle = {
  subscribe(listener: () => void) {
    ensureLoaded();
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get() {
    ensureLoaded();
    return items;
  },
  find(slug: string, style: IconStyle) {
    return bundle.get().find((i) => sameItem(i, { slug, style }));
  },
  /** Adds the icon, or updates its color if this icon and style are already in the bundle. Returns false when full. */
  add(item: BundleItem) {
    const cur = bundle.get();
    const i = cur.findIndex((x) => sameItem(x, item));
    if (i >= 0) {
      commit(cur.map((x, j) => (j === i ? item : x)));
      return true;
    }
    if (cur.length >= BUNDLE_MAX) return false;
    commit([...cur, item]);
    return true;
  },
  remove(slug: string, style: IconStyle) {
    commit(bundle.get().filter((x) => !sameItem(x, { slug, style })));
  },
  setColor(slug: string, style: IconStyle, color: string) {
    commit(bundle.get().map((x) => (sameItem(x, { slug, style }) ? { ...x, color } : x)));
  },
  clear() {
    commit(EMPTY);
  },
};

export function useBundle() {
  return useSyncExternalStore(bundle.subscribe, bundle.get, () => EMPTY);
}
