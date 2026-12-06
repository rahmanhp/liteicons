import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE } from "@/lib/site";

describe("sitemap lastModified", () => {
  it("is the live release's date (SITE.releaseDate) on every URL, not the build time", () => {
    const expected = new Date(`${SITE.releaseDate}T00:00:00Z`).toISOString();
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(new Date(entry.lastModified!).toISOString()).toBe(expected);
  });

  it("is the same on every build", () => {
    const first = sitemap().map((entry) => String(entry.lastModified));
    const second = sitemap().map((entry) => String(entry.lastModified));
    expect(second).toEqual(first);
  });

  it("keeps changeFrequency and priority per page", () => {
    const entries = sitemap();
    expect(entries.find((entry) => entry.url === SITE.url)).toMatchObject({ changeFrequency: "weekly", priority: 1 });
    expect(entries.find((entry) => entry.url === `${SITE.url}/icons/heart`)).toMatchObject({
      changeFrequency: "monthly",
      priority: 0.6,
    });
  });
});
