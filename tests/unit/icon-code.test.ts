import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ICON_CODE } from "@/generated/icon-code";
import { FRAMEWORKS, frameworkSnippet, installSnippet, previewSnippet, promptFor, usageSnippet, withNames } from "@/lib/icon-code";
import { ICONS, ICON_BY_SLUG } from "@/lib/icons";
import { PLATFORMS } from "@/lib/platforms";
import { SITE } from "@/lib/site";

const some = ["heart", "arrow-right", "text-h1", "import", "repeat", "crypto-btc"].map((slug) => ICON_BY_SLUG.get(slug)!);
const swift = fs.readdirSync("native/apple/Sources/LiteDSIcons/Icons").map((file) => fs.readFileSync(`native/apple/Sources/LiteDSIcons/Icons/${file}`, "utf8")).join("\n");

describe("code on the icon pages", () => {
  it("colors the same code as the page copies, with the names of the icon in it", () => {
    const text = (lines: (typeof ICON_CODE)["preview"]["web"]["lines"], icon: (typeof some)[number]) => lines.map((line) => withNames(line.map(([part]) => part).join(""), icon)).join("\n");
    for (const icon of some) {
      for (const { id } of PLATFORMS) {
        expect(text(ICON_CODE.preview[id].lines, icon)).toBe(previewSnippet(icon)[id].code);
        expect(text(ICON_CODE.usage[id].lines, icon)).toBe(usageSnippet(icon)[id].code);
      }
      for (const id of FRAMEWORKS) expect(text(ICON_CODE.framework[id].lines, icon)).toBe(frameworkSnippet(icon, id).code);
    }
  });

  it("uses names the Swift package has, for every icon", () => {
    const names = new Set([...swift.matchAll(/static var `?(\w+)`?: LiteIcon/g)].map(([, name]) => name));
    expect(names.size).toBe(ICONS.length);
    for (const icon of ICONS) expect(names, icon.slug).toContain(/LiteIconView\(\.(\w+)/.exec(usageSnippet(icon).apple.code)![1]);
  });

  it("installs the released version", () => {
    for (const id of ["apple", "android"] as const) expect(installSnippet[id].code).toContain(SITE.version);
  });

  it("writes a prompt for every platform, with the setup page and the code", () => {
    for (const icon of some) {
      for (const { id } of PLATFORMS) {
        const prompt = promptFor(icon, id);
        expect(prompt).toContain(`${SITE.url}/setup/${id}`);
        expect(prompt).toContain(usageSnippet(icon)[id].code);
        expect(prompt).not.toMatch(/undefined|%VERSION%|qxz/i);
        // It has to fit in the link of "Open in".
        expect(encodeURIComponent(prompt).length).toBeLessThan(3000);
      }
    }
  });
});
