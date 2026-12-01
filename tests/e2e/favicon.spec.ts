import { expect, test } from "@playwright/test";

const icons = (page: import("@playwright/test").Page) =>
  page.$$eval('link[rel~="icon"]', (links) => links.map((l) => l.getAttribute("href")));

test.describe("favicon", () => {
  test("follows the theme, including after a reload in dark mode", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
    });
    await expect.poll(() => icons(page)).toEqual(["/favicon-dark.svg"]);

    await page.getByRole("button", { name: "Switch to dark theme" }).first().click();
    await expect.poll(() => icons(page)).toEqual(["/favicon-light.svg"]);

    // A fresh load with the dark theme saved must still have exactly one, light favicon.
    await page.goto("/docs");
    await page.waitForLoadState("networkidle");
    await expect.poll(() => icons(page)).toEqual(["/favicon-light.svg"]);

    await page.getByRole("button", { name: "Switch to light theme" }).first().click();
    await expect.poll(() => icons(page)).toEqual(["/favicon-dark.svg"]);
  });
});

test("switching theme is instant, without color transitions", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).first().click();
  await expect(page.locator('[data-slug="heart"] svg')).toBeAttached(); // grid loaded
  // Count only CSS transitions: loading placeholders pulse with a CSS animation while the grid loads.
  const running = await page.evaluate(
    () => new Promise<number>((r) => setTimeout(() => r(document.getAnimations().filter((a) => a instanceof CSSTransition).length), 60)),
  );
  expect(running).toBe(0);
  // Sections below the fold restyle lazily (content-visibility); they must not animate when scrolled to.
  await page.mouse.wheel(0, 4000);
  const later = await page.evaluate(
    () => new Promise<number>((r) => setTimeout(() => r(document.getAnimations().filter((a) => a instanceof CSSTransition).length), 60)),
  );
  expect(later).toBe(0);
});
