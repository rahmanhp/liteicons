import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const root = path.resolve(__dirname, "../..");

test.describe("Figma plugin panel", () => {
  test.skip(({ isMobile }) => isMobile, "the plugin panel is a fixed-size desktop iframe");

  test("loads the library, selects an icon, and sends it to Figma", async ({ page }) => {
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
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`file://${path.join(root, "figma-plugin/ui.html")}`);

    await expect(page.locator("#total")).toHaveText("1,253");
    await expect(page.getByRole("searchbox", { name: "Search icons" })).toHaveAttribute("placeholder", "Search 1,253 icons");
    const insert = page.locator("#insert");
    await expect(insert).toBeDisabled();

    await page.getByRole("searchbox", { name: "Search icons" }).fill("heart");
    await expect(page.locator(".cell").first()).toHaveAttribute("data-slug", "heart");
    await page.getByRole("button", { name: "Solid" }).click();
    await page.getByLabel("Size").selectOption("32");

    // A click only selects: the detail bar shows the code name and Insert names the icon.
    await page.getByRole("option", { name: "Heart", exact: true }).click();
    await expect(page.getByRole("option", { name: "Heart", exact: true })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#code")).toHaveText("HeartSolidIcon");
    await expect(insert).toHaveText("Insert Heart");

    type Msg = { pluginMessage?: { type: string; name?: string; svg?: string; text?: string } };
    const sent = (type: string) =>
      page.evaluate((t) => (window as unknown as { __msgs: Msg[] }).__msgs.find((m) => m?.pluginMessage?.type === t)?.pluginMessage ?? null, type);
    expect(await sent("insert")).toBeNull();

    await insert.click();
    await expect.poll(() => sent("insert")).toMatchObject({ type: "insert", name: "Heart / Solid" });
    const svg = (await sent("insert"))!.svg!;
    expect(svg).toContain('width="32"');
    expect(svg).toContain('fill="#0a0a0a"');

    await page.getByRole("button", { name: "Copy name" }).click();
    await expect.poll(() => sent("notify")).toMatchObject({ text: "Copied HeartSolidIcon" });

    // The category menu narrows the set; search with no match says so.
    await page.getByRole("searchbox", { name: "Search icons" }).fill("");
    const icons: { slug: string; category: string }[] = JSON.parse(fs.readFileSync(path.join(root, "public/data/icons.json"), "utf8"));
    const weather = icons.filter((i) => i.category === "Weather").map((i) => i.slug);
    await page.getByLabel("Category").selectOption("Weather");
    await expect(page.locator(".cell")).toHaveCount(weather.length);
    expect(await page.locator(".cell").evaluateAll((cells) => cells.map((c) => (c as HTMLElement).dataset.slug))).toEqual(weather);
    await page.getByRole("searchbox", { name: "Search icons" }).fill("zzzz");
    await expect(page.locator("#grid")).toContainText("No icons match");
  });
});
