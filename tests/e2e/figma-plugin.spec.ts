import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const root = path.resolve(__dirname, "../..");

test.describe("Figma plugin panel", () => {
  test.skip(({ isMobile }) => isMobile, "the plugin panel is a fixed-size desktop iframe");

  test("loads the library, searches, and sends the icon to Figma", async ({ page }) => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "figma-plugin/manifest.json"), "utf8"));
    expect(manifest.networkAccess.allowedDomains).toEqual(["https://liteicons.vercel.app"]);

    // Serve the site's data files locally, as liteicons.vercel.app would.
    await page.route("https://liteicons.vercel.app/data/**", (route) =>
      route.fulfill({ path: path.join(root, "public", new URL(route.request().url()).pathname), contentType: "application/json" }),
    );
    await page.addInitScript(() => {
      (window as unknown as { __msgs: unknown[] }).__msgs = [];
      window.addEventListener("message", (e) => (window as unknown as { __msgs: unknown[] }).__msgs.push(e.data));
    });
    await page.setViewportSize({ width: 360, height: 560 });
    await page.goto(`file://${path.join(root, "figma-plugin/ui.html")}`);

    await expect(page.locator("#count")).toHaveText("1,253 icons");
    await page.getByRole("searchbox", { name: "Search icons" }).fill("heart");
    await expect(page.locator("#grid button[data-slug]").first()).toHaveAttribute("data-slug", "heart");
    await page.getByRole("button", { name: "Solid" }).click();
    await page.getByLabel("Size").selectOption("32");
    await page.getByRole("listitem", { name: "Insert Heart", exact: true }).click();

    type Msg = { pluginMessage?: { type: string; name: string; svg: string } };
    const sent = () => page.evaluate(() => (window as unknown as { __msgs: Msg[] }).__msgs.find((m) => m?.pluginMessage)?.pluginMessage ?? null);
    await expect.poll(sent).toMatchObject({ type: "insert", name: "Heart / Solid" });
    const svg = (await sent())!.svg;
    expect(svg).toContain('width="32"');
    expect(svg).toContain('fill="#0e0e0e"');

    await page.getByRole("searchbox", { name: "Search icons" }).fill("zzzz");
    await expect(page.locator("#grid")).toContainText("No icons match");
  });
});
