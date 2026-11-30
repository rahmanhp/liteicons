import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "../../icons/manifest.json";

const root = path.resolve(__dirname, "../../icons");
const STYLES = ["solid", "stroke", "twotone"] as const;

describe("icon source files", () => {
  it("has 1,254 icons in 34 categories", () => {
    expect(manifest).toHaveLength(1254);
    expect(new Set(manifest.map((i) => i.category)).size).toBe(34);
  });

  it("uses unique, URL-safe slugs", () => {
    const slugs = manifest.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has no HTML entities left in names or categories", () => {
    for (const i of manifest) expect(`${i.name}${i.category}`).not.toMatch(/&#?\w+;/);
  });

  for (const style of STYLES) {
    it(`ships a valid 24×24 ${style} SVG for every icon`, () => {
      const files = fs.readdirSync(path.join(root, style));
      expect(files).toHaveLength(manifest.length);
      for (const { slug } of manifest) {
        const svg = fs.readFileSync(path.join(root, style, `${slug}.svg`), "utf8");
        expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">')).toBe(true);
        expect(svg).toMatch(/<path d="M/);
        // Colors must come from currentColor so icons can be themed.
        expect(svg).not.toMatch(/fill="#(?!000"|fff")/i);
      }
    });
  }

  it("gives every mask a file-unique id that is referenced", () => {
    for (const style of STYLES) {
      for (const { slug } of manifest) {
        const svg = fs.readFileSync(path.join(root, style, `${slug}.svg`), "utf8");
        const ids = [...svg.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(svg).toContain(`url(#${id})`);
      }
    }
  });
});
