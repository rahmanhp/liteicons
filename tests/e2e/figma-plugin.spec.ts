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
      route.fulfill({ path: path.join(root, "out", new URL(route.request().url()).pathname), contentType: "application/json" }),
    );
    await page.addInitScript(() => {
      (window as unknown as { __msgs: unknown[] }).__msgs = [];
      window.addEventListener("message", (e) => (window as unknown as { __msgs: unknown[] }).__msgs.push(e.data));
    });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`file://${path.join(root, "figma-plugin/ui.html")}`);

    await expect(page.locator("#total")).toHaveText("1,293");
    await expect(page.getByRole("searchbox", { name: "Search icons" })).toHaveAttribute("placeholder", "Search 1,293 icons");
    const insert = page.locator("#insert");
    await expect(insert).toBeDisabled();

    // Like the site: every category from A to Z, under its name, and more of them while you scroll.
    const grid = page.locator("#grid");
    const sections = () => grid.getByRole("group").evaluateAll((all) => all.map((group) => [group.getAttribute("aria-label"), [...group.querySelectorAll<HTMLElement>(".cell")].map((c) => c.dataset.slug)]));
    const az = new Intl.Collator("en").compare;
    const icons: { slug: string; name: string; category: string }[] = JSON.parse(fs.readFileSync(path.join(root, "out/data/icons.json"), "utf8"));
    const slugs = (category: string) => icons.filter((i) => i.category === category).sort((a, b) => az(a.name, b.name)).map((i) => i.slug);
    const wanted = [...new Set(icons.map((i) => i.category))].sort(az).map((name) => [name, slugs(name)]);
    await expect(async () => {
      await grid.evaluate((el) => el.scrollTo(0, el.scrollHeight));
      expect(await page.locator(".cell").count()).toBe(icons.length);
    }).toPass({ intervals: [50] });
    expect(await sections()).toEqual(wanted);

    // Arrow down goes to the next category, also from a row that is not full.
    await grid.getByRole("group", { name: "Accessibility" }).locator(".cell").last().focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator(".cell:focus")).toHaveAttribute("data-slug", slugs("AI")[0]);
    await page.keyboard.press("ArrowUp");
    await expect(page.locator(".cell:focus")).toHaveAttribute("data-slug", slugs("Accessibility").at(-1)!);

    // Another style shows the same place.
    const place = await grid.evaluate((el) => (el.scrollTop = 900));
    await page.getByRole("button", { name: "Twotone" }).click();
    await expect(page.locator(".cell").first().locator("svg [opacity]").first()).toBeAttached();
    expect(await grid.evaluate((el) => el.scrollTop)).toBe(place);

    await page.getByRole("searchbox", { name: "Search icons" }).fill("heart");
    // A search is one list, best matches first.
    await expect(grid.getByRole("group")).toHaveCount(0);
    await expect(page.locator(".cell").first()).toHaveAttribute("data-slug", "heart");
    await page.getByRole("button", { name: "Solid" }).click();
    const size = page.getByRole("combobox", { name: "Size" });
    await expect(size).toHaveText("24");
    await size.click();
    // The footer is at the bottom, so the list opens upwards, inside the window.
    expect((await page.getByRole("listbox", { name: "Size" }).boundingBox())!.y).toBeGreaterThan(0);
    await page.getByRole("option", { name: "32", exact: true }).click();
    await expect(size).toHaveText("32");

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
    const weather = slugs("Weather");
    await page.getByRole("combobox", { name: "Category" }).click();
    // It is as wide as its button, and typing finds a category.
    const [button, list] = [await page.locator("#category").boundingBox(), await page.getByRole("listbox", { name: "Category" }).boundingBox()];
    expect(list!.width).toBe(button!.width);
    await page.keyboard.type("wea");
    await page.keyboard.press("Enter");
    await expect(page.locator("#category")).toHaveText("Weather");
    await expect(page.locator(".cell")).toHaveCount(weather.length);
    expect(await page.locator(".cell").evaluateAll((cells) => cells.map((c) => (c as HTMLElement).dataset.slug))).toEqual(weather);
    await page.getByRole("searchbox", { name: "Search icons" }).fill("zzzz");
    await expect(page.locator("#grid")).toContainText("No icons match");

    // The scroll bar floats and takes no room.
    await page.getByRole("searchbox", { name: "Search icons" }).fill("");
    await page.locator("#grid").hover();
    await page.mouse.wheel(0, 200);
    await expect(page.locator('[data-scroll-bar="y"]')).toHaveAttribute("data-on", "");
    expect(await page.locator("#grid").evaluate((grid) => (grid as HTMLElement).offsetWidth - grid.clientWidth)).toBe(0);
  });
});
