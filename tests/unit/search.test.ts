import { describe, expect, it } from "vitest";
import { ICONS } from "@/lib/icons";
import { createIconSearch } from "@/lib/search";

const search = createIconSearch(ICONS);
const slugs = (q: string) => search(q).map((i) => i.slug);

describe("icon search", () => {
  it("every icon has search tags", () => {
    expect(ICONS.every((i) => (i.tags ?? []).length > 0)).toBe(true);
  });

  it("puts name matches before tag matches", () => {
    const r = slugs("coupon");
    expect(r[0]).toBe("coupon");
  });

  it("finds icons by tag", () => {
    expect(slugs("voucher")).toContain("coupon");
    expect(slugs("namaste")).toContain("hands-praying");
    expect(slugs("dnd")).toContain("do-not-disturb");
    expect(slugs("heading")).toEqual(expect.arrayContaining(["text-h1", "text-h2", "text-h3"]));
  });

  it("matches tags by prefix, not fuzzily", () => {
    expect(slugs("bitcoin")).toContain("crypto-btc");
    expect(slugs("zzzz")).toHaveLength(0);
  });
});
