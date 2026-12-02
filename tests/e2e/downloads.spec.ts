import { expect, test } from "@playwright/test";
import pkg from "../../package.json" with { type: "json" };

const { version } = pkg;

test.describe("version, tags and download all", () => {
  test("shows the version chip with the release date", async ({ page }) => {
    await page.goto("/");
    const chip = page.getByRole("button", { name: new RegExp(`^v${version.replace(/\./g, "\\.")}`) });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page.getByRole("tooltip").filter({ hasText: /Released/ })).toBeVisible();
  });

  test("finds icons by search tag", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-slug="heart"] svg')).toBeVisible();
    await page.getByRole("searchbox", { name: "Search icons" }).fill("voucher");
    await expect(page.locator('[data-slug="coupon"]')).toBeVisible();
  });

  test("offers white and black ZIPs, highlighting the one for the current theme", async ({ page, request }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Download all/ }).click();
    const dialog = page.getByRole("dialog", { name: "Download all icons" });
    await expect(dialog).toBeVisible();
    const white = dialog.getByRole("link", { name: /White Version/ });
    const black = dialog.getByRole("link", { name: /Black Version/ });
    await expect(white).toHaveAttribute("download", `lite-icons-v${version}.zip`);
    await expect(black).toBeFocused(); // light theme by default
    const box = { white: await white.boundingBox(), black: await black.boundingBox() };
    expect(box.white!.x).toBeLessThan(box.black!.x); // White left, Black right
    const res = await request.head((await black.getAttribute("href"))!);
    expect(res.status()).toBe(200);
  });
});
