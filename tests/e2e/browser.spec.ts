import { expect, test } from "@playwright/test";

test.describe("icon browser", () => {
  test("loads the grid with real icons", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("1,254 icons");
    await expect(page.locator('[data-slug="heart"] svg')).toBeVisible();
  });

  test("filters by search and shows an empty state", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-slug="heart"] svg')).toBeVisible(); // wait for hydration
    const search = page.getByRole("searchbox", { name: "Search icons" });
    await search.fill("heart");
    await expect(page.getByText(/icons? for “heart”/)).toBeVisible();
    await expect(page.locator('[data-slug="heart"]')).toBeVisible();
    await expect(page.locator('[data-slug="bicycle"]')).toHaveCount(0);
    await search.fill("zzqxw");
    await expect(page.getByText("No icons match “zzqxw”")).toBeVisible();
  });

  test("opens details, switches style and copies SVG", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await expect(page.locator('[data-slug="heart"] svg')).toBeVisible();
    await page.locator('[data-slug="heart"]').click();
    const panel = page.getByRole("complementary", { name: "Heart details" });
    await expect(panel).toBeVisible();
    await panel.getByRole("radio", { name: "Solid" }).click();
    await expect(page).toHaveURL(/style=solid/);
    await panel.getByRole("button", { name: "Copy SVG" }).click();
    await expect(page.getByText("SVG copied")).toBeVisible();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain('viewBox="0 0 24 24"');
  });

  test("restores state from the URL", async ({ page }) => {
    await page.goto("/?q=arrow&style=twotone&icon=arrow-right");
    await expect(page.getByRole("searchbox", { name: "Search icons" })).toHaveValue("arrow");
    await expect(page.getByRole("complementary", { name: "Arrow Right details" })).toBeVisible();
  });

  test("closes the detail panel with Escape", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow is desktop-only");
    await page.goto("/?icon=heart");
    await expect(page.getByRole("complementary", { name: "Heart details" })).toBeVisible();
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("Escape");
    await expect(page.getByRole("complementary", { name: "Heart details" })).toHaveCount(0);
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
