import { expect, type Page, test } from "@playwright/test";
import { openPage } from "./helpers";

test.describe("moving rows of icons on Home", () => {
  const names = "[data-icon-rows] .icon-row";
  // One that fades out stays in the page for a moment.
  const tooltip = (page: Page) => page.locator('[data-slot="tooltip-content"]:not([data-state="closed"])');
  const left = (el: Element) => el.getBoundingClientRect().left;

  test("move in turns without an end, and rest under the pointer", async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openPage(page, "/");
    const rows = page.locator(names);
    await expect(rows).toHaveCount(3);
    await expect(rows.first().locator("svg")).toHaveCount(44);
    const before = await rows.evaluateAll((all) => all.map((row) => row.getBoundingClientRect().left));
    await page.waitForTimeout(500);
    const after = await rows.evaluateAll((all) => all.map((row) => row.getBoundingClientRect().left));
    const ways = after.map((x, i) => Math.sign(x - before[i]));
    expect(ways[0]).not.toBe(0);
    expect(ways).toEqual([ways[0], -ways[0], ways[0]]);
    if (isMobile) return;
    await rows.first().locator("..").hover();
    await expect(rows.first()).toHaveCSS("animation-play-state", "paused");
    const resting = await rows.first().evaluate(left);
    await page.waitForTimeout(300);
    expect(await rows.first().evaluate(left)).toBe(resting);
  });

  test("show other icons on another visit", async ({ page }) => {
    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      await openPage(page, "/");
      seen.add(await page.locator(names).first().locator("svg").first().innerHTML());
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  test("stand still with Reduce Motion, and can be paused with the keyboard", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPage(page, "/");
    await expect(page.locator(names).first()).toHaveCSS("animation-name", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const button = page.getByRole("button", { name: "Pause the icons" });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(names).first()).toHaveCSS("animation-play-state", "paused");
    await expect(page.getByRole("button", { name: "Play the icons" })).toBeFocused();
  });

  test("show the name on hover, and lead to the icon", async ({ page, isMobile }) => {
    // Standing still, so the tile is where the test looks for it.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPage(page, "/");
    const tile = page.locator(names).last().locator("a").nth(1);
    const name = (await tile.getAttribute("aria-label"))!;
    if (!isMobile) {
      await tile.hover();
      await expect(tooltip(page)).toHaveText(name);
    }
    await tile.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page).toHaveURL(/\/icons\/[a-z-]+$/);
  });

  test("are read once, and a tile out of sight comes in with Tab", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openPage(page, "/");
    const links = page.locator("[data-icon-rows]").getByRole("link");
    await expect(links).toHaveCount(22);
    await page.locator("[data-icon-rows]").evaluate((el) => {
      const before = [...document.querySelectorAll<HTMLElement>("a, button")].filter((x) => x.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
      before.at(-1)!.focus();
    });
    for (let i = 0; i < 21; i++) await page.keyboard.press("Tab");
    const tile = links.nth(20);
    await expect(tile).toBeFocused();
    await expect(tile).toBeInViewport({ ratio: 1 });
    await expect(tooltip(page)).toHaveText((await tile.getAttribute("aria-label"))!);
  });
});

test("Home shows the numbers of the library", async ({ page }) => {
  await openPage(page, "/");
  const stats = page.locator("dl").first().locator("> div");
  expect(await stats.evaluateAll((all) => all.map((stat) => `${stat.querySelector("dd")!.textContent} ${stat.querySelector("dt")!.textContent}`))).toEqual(["1,293 Icons", "3 Styles", "34 Categories", "24px Base grid"]);
});
