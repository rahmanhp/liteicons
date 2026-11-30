import Fuse from "fuse.js";
import type { IconMeta } from "./icons";

/**
 * Searches icons by name (fuzzy), then adds icons whose search tags start with the query.
 * Tags are matched by prefix rather than fuzzily so short words ("car") don't pull in unrelated
 * tags ("card"). Name matches always come first.
 */
export function createIconSearch(icons: IconMeta[]) {
  const fuse = new Fuse(icons, {
    keys: [
      { name: "name", weight: 3 },
      { name: "category", weight: 1 },
      { name: "slug", weight: 1 },
    ],
    threshold: 0.25,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });

  return function search(query: string): IconMeta[] {
    const q = query.trim().toLowerCase();
    if (!q) return icons;
    const byName = fuse.search(q).map((r) => r.item);
    const seen = new Set(byName.map((i) => i.slug));
    const byTag = q.length < 2 ? [] : icons.filter(
      (icon) => !seen.has(icon.slug) && (icon.tags ?? []).some((tag) => tag === q || tag.startsWith(q) || tag.split(" ").some((w) => w.startsWith(q))),
    );
    return [...byName, ...byTag];
  };
}
