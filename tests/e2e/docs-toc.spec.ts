import { expect, test } from "@playwright/test";

test.describe("docs: on this page", () => {
  test("the sidebar stays on screen and marks the current section", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop only");
    await page.goto("/docs");
    const toc = page.getByRole("complementary").getByRole("navigation", { name: "On this page" });
    await expect(toc.locator('[aria-current="location"]')).toHaveText("Getting started");

    await page.evaluate(() => document.getElementById("react")!.scrollIntoView());
    await expect(toc.locator('[aria-current="location"]')).toHaveText("Using React");
    await expect(toc).toBeInViewport();

    await toc.getByRole("link", { name: "FAQ" }).click();
    await expect(page).toHaveURL(/#faq$/);
    await expect(toc.locator('[aria-current="location"]')).toHaveText("FAQ");
  });

  test("small screens get a bar that opens the list and collapses again", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/docs");
    const bar = page.getByRole("button", { name: /^On this page/ });
    await expect(bar).toHaveAccessibleName("On this page Getting started");
    await expect(bar).toHaveAttribute("aria-expanded", "false");

    // Picking a section jumps there, closes the list and shows it on the bar.
    await bar.click();
    const list = page.getByRole("navigation", { name: "On this page" });
    await expect(list.locator('[aria-current="location"]')).toHaveText("Getting started");
    await list.getByRole("link", { name: "Accessibility" }).click();
    await expect(page).toHaveURL(/#accessibility$/);
    await expect(list).toBeHidden();
    await expect(bar).toHaveAccessibleName("On this page Accessibility");

    // Scrolling the page collapses an open list.
    await bar.click();
    await expect(list).toBeVisible();
    await page.evaluate(() => window.scrollBy(0, 400));
    await expect(list).toBeHidden();

    // Escape closes it and returns focus to the bar.
    await bar.click();
    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();
    await expect(bar).toBeFocused();
  });
});

test("the mobile menu covers the page, locks its scroll and scrolls itself", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.setViewportSize({ width: 412, height: 320 });
  await page.goto("/docs");
  // A backdrop-filter on the header would make it the menu's containing block, which iOS Safari can't touch-scroll.
  await expect(page.getByRole("banner")).toHaveCSS("backdrop-filter", "none");
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Menu" });

  // Full height below the header, scrollable when taller than the screen (measured once it has slid in).
  await menu.evaluate((n) => Promise.all(n.getAnimations().map((a) => a.finished)));
  const { scrollable, bottom } = await menu.evaluate((n) => ({
    scrollable: n.scrollHeight > n.clientHeight,
    bottom: n.getBoundingClientRect().bottom,
  }));
  expect(scrollable).toBe(true);
  expect(bottom).toBe(320);
  const last = menu.getByRole("link", { name: "Privacy & cookies" });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();

  // The page behind stays put while the menu is open, and is released when it closes.
  await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(600);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(600);
});
