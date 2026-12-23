import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test.describe("icon browser", () => {
  test("searches by name and tag, and keeps the view in the URL", { tag: "@smoke" }, async ({ page }) => {
    await openPage(page, "/icons");
    await expect(page.getByRole("heading", { level: 1, name: "1,253 free icons" })).toBeVisible();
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
      "https://github.com/rahmanhp/litefeedback/issues/new?template=icon-request.yml&title=%5BIcon%5D%3A+zzzz&name=zzzz",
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
    await expect(page.getByText("Showing all 1,253 icons")).toBeInViewport();
  });
});
