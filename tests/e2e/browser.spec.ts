import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test.describe("icon browser", () => {
  test("searches by name and tag, and keeps the view in the URL", { tag: "@smoke" }, async ({ page }) => {
    await openPage(page, "/icons");
    await expect(page.getByRole("heading", { level: 1, name: "1,293 free icons" })).toBeVisible();
    await expect(page.locator('[data-slug="heart"] svg')).toBeAttached();
    const search = page.getByRole("searchbox", { name: "Search icons" });
    await search.fill("voucher");
    await expect(page.locator('[data-slug="coupon"]')).toBeVisible();
    await expect(page).toHaveURL(/\?q=voucher$/);

    await page.getByRole("radio", { name: "Solid" }).first().click();
    await expect(page).toHaveURL(/style=solid/);
    await page.reload();
    await expect(search).toHaveValue("voucher");
    await expect(page.getByRole("radio", { name: "Solid" }).first()).toHaveAttribute("aria-checked", "true");
  });

  test("shows No results with a way back", async ({ page }) => {
    await openPage(page, "/icons?q=zzzz");
    await expect(page.getByRole("heading", { name: "No icons match “zzzz”" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Request an icon/ })).toHaveAttribute(
      "href",
      "https://github.com/rahmanhp/liteicons/issues/new?template=icon-request.yml&title=%5BIcon%5D%3A+zzzz&name=zzzz",
    );
    await page.getByRole("button", { name: "Clear search" }).last().click();
    await expect(page.locator('[data-slug="heart"]')).toBeAttached();
    await expect(page).toHaveURL(/\/icons$/);
  });

  test("filters by category", async ({ page }) => {
    await openPage(page, "/icons?category=Weather");
    await expect(page.getByText("43 Weather icons")).toBeVisible();
    await expect(page.locator('[data-slug="heart"]')).toHaveCount(0);
  });

  test("opens an icon's panel, follows the arrow keys and closes with Escape", { tag: "@smoke" }, async ({ page, isMobile }) => {
    test.skip(isMobile, "the panel is a bottom sheet on phones (covered below)");
    await openPage(page, "/icons?q=arrow");
    await page.locator('[data-slug="arrow-right"]').click();
    const panel = page.getByRole("complementary", { name: "Arrow Right details" });
    await expect(panel).toBeVisible();
    await expect(page).toHaveURL(/icon=arrow-right/);
    await expect(panel.getByText('import { ArrowRightStrokeIcon } from "@liteds/icons-react";')).toBeVisible();
    await panel.getByRole("radio", { name: "Data URI" }).click();
    await expect(panel.getByText(/data:image\/svg\+xml/)).toBeVisible();

    await page.locator('[data-slug="arrow-right"]').focus();
    await page.keyboard.press("ArrowRight");
    await expect(page).not.toHaveURL(/icon=arrow-right(&|$)/);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });

  test("on phones the panel is a sheet", { tag: "@smoke" }, async ({ page, isMobile }) => {
    test.skip(!isMobile, "phones only");
    await openPage(page, "/icons?icon=heart");
    const sheet = page.getByRole("dialog", { name: "Heart" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("button", { name: "Close" }).first().click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/icons$/);
  });

  test("copies the SVG", { tag: "@smoke" }, async ({ page, context, isMobile }) => {
    test.skip(isMobile, "clipboard permissions are desktop-only in this setup");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openPage(page, "/icons?icon=heart&color=%23e11d48");
    await page.getByRole("complementary", { name: "Heart details" }).getByRole("button", { name: "Copy SVG" }).click();
    await expect(page.getByText("SVG copied", { exact: true })).toBeVisible();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain('fill="#e11d48"');
  });

  test("“/” focuses the search", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard shortcut");
    await openPage(page, "/icons");
    await page.keyboard.press("/");
    await expect(page.getByRole("searchbox", { name: "Search icons" })).toBeFocused();
  });

  test("Download all picks the ZIP for the theme", async ({ page, request }) => {
    await openPage(page, "/icons");
    await page.getByRole("button", { name: "Download all" }).click();
    const dialog = page.getByRole("dialog", { name: "Download all icons" });
    await expect(dialog.getByRole("radio", { name: /Black icons/ })).toHaveAttribute("aria-checked", "true");
    const link = dialog.getByRole("link", { name: "Download ZIP" });
    await expect(link).toHaveAttribute("href", /-black\.zip$/);
    await dialog.getByRole("radio", { name: /White icons/ }).click();
    await expect(link).toHaveAttribute("href", /-white\.zip$/);
    expect((await request.head((await link.getAttribute("href"))!)).status()).toBe(200);
  });

  test("keeps the search and the meta row on screen while the icons scroll", async ({ page }) => {
    await openPage(page, "/icons");
    await page.mouse.wheel(0, 2000);
    await expect(page.locator("[data-slug]").first()).not.toBeInViewport();
    await expect(page.getByRole("searchbox", { name: "Search icons" })).toBeInViewport();
    await expect(page.getByText("Showing all 1,293 icons")).toBeInViewport();
  });
});

test("only the categories scroll in the filters, Style stays in place", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have the categories as chips above the icons.");
  await page.setViewportSize({ width: 1440, height: 800 });
  await openPage(page, "/icons");
  const filters = page.getByRole("complementary", { name: "Filters" });
  const style = filters.getByText("Style", { exact: true });
  const top = (await style.boundingBox())!.y;
  await filters.getByRole("button", { name: /^All icons/ }).hover();
  // Past the end of the list the page stays where it is.
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 800);
  await expect(filters.getByRole("listitem").last()).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect((await style.boundingBox())!.y).toBe(top);
  // At the end of the page the footer does not push Style away, and the last category is still in reach.
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator("[data-site-footer]")).toBeInViewport({ ratio: 0.9, timeout: 500 });
  }).toPass();
  await filters.getByRole("listitem").last().scrollIntoViewIfNeeded();
  expect((await style.boundingBox())!.y).toBe(top);
  const last = (await filters.getByRole("listitem").last().boundingBox())!;
  const footer = (await page.locator("[data-site-footer]").boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(footer.y);
});

test("all icons come in sections by category, a category or a search does not", async ({ page, isMobile }) => {
  await openPage(page, "/icons");
  const results = page.getByRole("region", { name: "Icons", exact: true });
  await expect(results.getByRole("heading", { level: 2 })).toHaveCount(34);
  await expect(results.getByRole("heading", { level: 2 }).first()).toHaveText(/^Accessibility\s*\d+$/);
  if (!isMobile) {
    const filters = page.getByRole("complementary", { name: "Filters" });
    await results.getByRole("heading", { name: /^Money/ }).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(filters.locator("[data-seen]")).toHaveCount(1);
    await expect(filters.locator("[data-seen]")).toBeInViewport();
    await filters.getByRole("button", { name: /^Weather/ }).click();
    // It starts at the first icon.
    await expect(results.locator("[data-slug]").first()).toBeInViewport();
  } else {
    await page.getByRole("button", { name: "Arrow", exact: true }).click();
  }
  await expect(results.getByRole("heading", { level: 2 })).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Search icons" }).fill("heart");
  await expect(results.getByRole("heading", { level: 2 })).toHaveCount(0);
});

test("the space around the grid is the same for all, a category and a search", async ({ page }) => {
  const spaces = [];
  for (const query of ["", "?category=Animal", "?q=git"]) {
    await openPage(page, `/icons${query}`);
    const region = page.getByRole("main").getByRole("region");
    await expect(region.getByRole("heading")).toHaveCount(query ? 0 : 34);
    spaces.push(
      await region.evaluate((el) => {
        // Padding, as the last section is not drawn until it is on the screen.
        const [first, last] = [getComputedStyle(el.firstElementChild!), getComputedStyle(el.lastElementChild!)];
        return [getComputedStyle(el).marginTop, first.paddingTop, last.paddingBottom];
      }),
    );
  }
  expect(spaces[1]).toEqual(spaces[0]);
  expect(spaces[2]).toEqual(spaces[0]);
});
