import { describe, expect, it } from "vitest";
import { CATEGORIES, ICONS, ICON_BY_SLUG, componentName, dataName, reactName, toJsx, toSvg } from "@/lib/icons";

const heart = ICON_BY_SLUG.get("heart")!;

describe("icon helpers", () => {
  it("indexes icons and categories", () => {
    expect(ICONS.length).toBe(1293);
    expect(CATEGORIES.reduce((n, c) => n + c.count, 0)).toBe(ICONS.length);
    const names = CATEGORIES.map((c) => c.name);
    expect(names.slice(0, 4)).toEqual(["Accessibility", "AI", "Animal", "Arrow"]);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
    expect(heart.category).toBe("Health");
  });

  it("builds PascalCase component names", () => {
    expect(componentName(heart)).toBe("HeartIcon");
    expect(componentName({ name: "Arrow Up Right", slug: "arrow-up-right", category: "Arrow" })).toBe("ArrowUpRightIcon");
    expect(componentName({ name: "3D", slug: "3d", category: "Design" })).toBe("Icon3dIcon");
  });

  it("names every style in the package exports, like Figma", () => {
    expect(reactName(heart, "stroke")).toBe("HeartStrokeIcon");
    expect(reactName(heart, "solid")).toBe("HeartSolidIcon");
    expect(reactName(heart, "twotone")).toBe("HeartTwotoneIcon");
    expect(dataName(heart, "stroke")).toBe("heartStrokeIcon");
    expect(dataName({ name: "3D", slug: "3d", category: "Design" }, "solid")).toBe("icon3dSolidIcon");
  });

  it("wraps a body in a sized, colored SVG", () => {
    const svg = toSvg('<path d="M0 0"/>', { size: 32, color: "#ff0000" });
    expect(svg).toContain('width="32" height="32"');
    expect(svg).toContain('fill="#ff0000"');
    expect(svg).toContain('viewBox="0 0 24 24"');
  });

  it("defaults to currentColor at 24px", () => {
    expect(toSvg("")).toContain('width="24" height="24" viewBox="0 0 24 24" fill="currentColor"');
  });

  it("converts SVG attributes to JSX", () => {
    const jsx = toJsx(heart, '<path d="M1 1" fill-rule="evenodd" clip-rule="evenodd"/>');
    expect(jsx).toContain("export function HeartStrokeIcon(props)");
    expect(toJsx(heart, "", { style: "solid" })).toContain("export function HeartSolidIcon(props)");
    expect(jsx).toContain('fillRule="evenodd"');
    expect(jsx).toContain('clipRule="evenodd"');
    expect(jsx).not.toContain("fill-rule");
    expect(jsx).toContain("{...props}");
  });
});
