import { describe, expect, it } from "vitest";
import { BUNDLE_MAX, bundleFileName, bundleReadme, sanitize } from "../../src/lib/bundle";

describe("bundle", () => {
  it("keeps only known icons, valid styles and hex colors", () => {
    const items = sanitize([
      { slug: "heart", style: "solid", color: "#E11D48" },
      { slug: "not-an-icon", style: "solid", color: "" },
      { slug: "heart", style: "bold", color: "" },
      { slug: "house", style: "stroke", color: "red" },
      "junk",
    ]);
    expect(items).toEqual([
      { slug: "heart", style: "solid", color: "#e11d48" },
      { slug: "house", style: "stroke", color: "" },
    ]);
  });

  it("allows one entry per icon and style, the last one wins", () => {
    const items = sanitize([
      { slug: "heart", style: "solid", color: "#111111" },
      { slug: "heart", style: "stroke", color: "" },
      { slug: "heart", style: "solid", color: "#222222" },
    ]);
    expect(items).toEqual([
      { slug: "heart", style: "solid", color: "#222222" },
      { slug: "heart", style: "stroke", color: "" },
    ]);
  });

  it("caps the bundle size and survives garbage", () => {
    expect(sanitize(null)).toEqual([]);
    expect(sanitize({})).toEqual([]);
    const many = Array.from({ length: BUNDLE_MAX + 50 }, (_, i) => ({ slug: "heart", style: "solid", color: `#${String(i).padStart(6, "0")}` }));
    expect(sanitize(many)).toHaveLength(1);
  });

  it("names files by icon, style and custom color", () => {
    expect(bundleFileName({ slug: "heart", style: "solid", color: "" })).toBe("heart-solid");
    expect(bundleFileName({ slug: "heart", style: "solid", color: "#e11d48" })).toBe("heart-solid-e11d48");
  });

  it("writes a README with every file, the credit line and the license", () => {
    const text = bundleReadme([{ slug: "heart", style: "twotone", color: "" }], "https://liteicons.vercel.app", "Rahman HP");
    expect(text).toContain("(1 icon)");
    expect(text).toContain("heart-twotone");
    expect(text).toContain("Icons by Lite Icons (Rahman HP), https://liteicons.vercel.app");
    expect(text).toContain("Lite Icons License");
  });
});
