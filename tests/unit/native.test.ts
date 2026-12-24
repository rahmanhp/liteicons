import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { csharpFile, kotlinFile, SWIFT_DIR, swiftFiles } from "../../scripts/build-native";
import { loadNativeIcons, STYLES, type NativeIcon, type Style } from "../../scripts/native-icons";

const root = path.resolve(__dirname, "../..");
const icons = loadNativeIcons();
const layersOf = (data: string) =>
  data.split("|").map((layer) => {
    const [, secondary, evenOdd, d] = layer.match(/^(~?)(!?)(.*)$/)!;
    return { secondary: secondary !== "", evenOdd: evenOdd !== "", d };
  });

describe("native packages", () => {
  it("has every icon in three styles", () => {
    expect(icons).toHaveLength(1253);
    for (const icon of icons) for (const style of STYLES) expect(icon.data[style], `${icon.slug} ${style}`).not.toBe("");
  });

  it("writes only the path data the Swift, Kotlin and C# code reads", () => {
    for (const icon of icons) {
      for (const style of STYLES) {
        for (const { secondary, d } of layersOf(icon.data[style])) {
          expect(d, `${icon.slug} ${style}`).toMatch(/^M[-\d. MLHVCZ]+Z$/);
          expect(secondary && style !== "twotone").toBe(false);
        }
      }
    }
  });

  it("gives every icon a unique name in each language", () => {
    for (const key of ["camel", "pascal"] as const) expect(new Set(icons.map((i) => i[key])).size).toBe(icons.length);
  });

  it("has up-to-date Swift files (run `npm run native:build`)", () => {
    const files = swiftFiles(icons);
    expect(fs.readdirSync(SWIFT_DIR).sort()).toEqual(Object.keys(files).sort());
    // Not toEqual: a diff of megabytes helps nobody.
    for (const [name, text] of Object.entries(files)) expect(fs.readFileSync(path.join(SWIFT_DIR, name), "utf8") === text, name).toBe(true);
  });

  it("writes Kotlin and C# that keep names apart from keywords and escapes", () => {
    const icon: NativeIcon = { name: 'A "$B" & C', slug: "a", category: "X", tags: ["t"], camel: "import", pascal: "Import", data: { stroke: "M0 0Z", solid: "M0 0Z", twotone: "M0 0Z" } };
    expect(kotlinFile([icon])).toContain('public val Import: LiteIconData get() = LiteIconData("A \\"\\$B\\" & C", "a"');
    expect(csharpFile([icon])).toContain('public static LiteIconData Import => new("A \\"$B\\" & C", "a"');
    expect(swiftFiles([icon])["LiteIcon+I.swift"]).toContain("static var `import`: LiteIcon");
  });

  // The masks of the Solid icons are cut out of the shapes at build time, so compare the pixels of every icon.
  it.each(STYLES)("draws %s icons exactly like their SVG", async (style: Style) => {
    const SIZE = 96;
    const alpha = (svg: string) =>
      sharp(Buffer.from(svg.replace('width="24" height="24" viewBox', `width="${SIZE}" height="${SIZE}" viewBox`)))
        .ensureAlpha()
        .extractChannel(3)
        .raw()
        .toBuffer();
    const different: string[] = [];
    const compare = async (icon: NativeIcon) => {
      const paths = layersOf(icon.data[style]).map((l) => `<path d="${l.d}"${l.evenOdd ? ' fill-rule="evenodd"' : ""}${l.secondary ? ' opacity=".2"' : ""}/>`);
      const [expected, actual] = await Promise.all([
        alpha(fs.readFileSync(path.join(root, "icons", style, `${icon.slug}.svg`), "utf8")),
        alpha(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${paths.join("")}</svg>`),
      ]);
      // Anti-aliased edges may differ a little where a mask met a shape.
      let off = 0;
      for (let i = 0; i < expected.length; i++) if (Math.abs(expected[i] - actual[i]) > 100) off++;
      if (off > 2) different.push(`${icon.slug} (${off} px)`);
    };
    for (let i = 0; i < icons.length; i += 50) await Promise.all(icons.slice(i, i + 50).map(compare));
    expect(different).toEqual([]);
  }, 60_000);

  it("reads the version from package.json only", () => {
    const gradle = fs.readFileSync(path.join(root, "native/android/icons/build.gradle.kts"), "utf8");
    const csproj = fs.readFileSync(path.join(root, "native/windows/LiteDS.Icons/LiteDS.Icons.csproj"), "utf8");
    expect(gradle).toContain("../../package.json");
    expect(csproj).toContain("../../../package.json");
    expect(gradle + csproj).not.toContain(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version);
  });
});
