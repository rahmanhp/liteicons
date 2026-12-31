import { describe, expect, it } from "vitest";
import { HOME_ICONS, HOME_SETS, homeName, homeSet } from "@/lib/home-icons";
import { ICON_BY_SLUG } from "@/lib/icons";

describe("icons of the moving rows on Home", () => {
  it("exist, once each", () => {
    expect(HOME_ICONS.filter((slug) => !ICON_BY_SLUG.has(slug))).toEqual([]);
    expect(new Set(HOME_ICONS).size).toBe(HOME_ICONS.length);
  });

  it("have the name of the library in their tooltip", () => {
    expect(HOME_ICONS.map(homeName)).toEqual(HOME_ICONS.map((slug) => ICON_BY_SLUG.get(slug)?.name));
  });

  it("are dealt out over the files, with enough in any two for a row", () => {
    const sets = Array.from({ length: HOME_SETS }, (_, n) => homeSet(n));
    expect(sets.flat().sort()).toEqual([...HOME_ICONS].sort());
    expect(Math.min(...sets.map((set) => set.length)) * 2).toBeGreaterThanOrEqual(22);
  });
});
