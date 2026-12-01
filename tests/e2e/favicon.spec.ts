import { expect, test } from "@playwright/test";

/** The favicon the browser would use: the icon link whose media query matches. */
const activeIcon = (page: import("@playwright/test").Page) =>
  page.$$eval('link[rel~="icon"]', (links) =>
    links.filter((l) => !l.getAttribute("media") || matchMedia(l.getAttribute("media")!).matches).map((l) => l.getAttribute("href")),
  );

test.describe("favicon", () => {
  for (const [scheme, expected] of [
    ["light", "/favicon-dark.svg"],
    ["dark", "/favicon-light.svg"],
  ] as const) {
    test(`follows the device's ${scheme} color scheme, not the site theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await expect.poll(() => activeIcon(page)).toEqual([expected]);
      // Switching the site theme leaves the favicon alone.
      await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).first().click();
      await expect.poll(() => activeIcon(page)).toEqual([expected]);
      expect(await page.locator('link[rel~="icon"]').count()).toBe(2);
    });
  }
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

test("the theme button shows a tooltip on hover", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover tooltips are for pointer devices");
  await page.goto("/docs");
  const button = page.getByRole("button", { name: /Switch to (dark|light) theme/ });
  const tip = page.getByRole("tooltip").filter({ hasText: /^(Dark|Light) mode$/ });
  await expect(tip).toHaveCSS("opacity", "0");
  await button.hover();
  await expect(tip).toHaveCSS("opacity", "1");
  await expect(tip).toHaveText(/mode$/);
});
