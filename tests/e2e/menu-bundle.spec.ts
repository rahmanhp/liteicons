import fs from "node:fs";
import { unzipSync } from "fflate";
import { expect, test } from "@playwright/test";

const SUPPORT = "https://paypal.me/rahmanhape";

test.describe("navigation", () => {
  test("links to PayPal from the header or menu and the footer", async ({ page, isMobile }) => {
    await page.goto("/docs");
    if (isMobile) {
      const toggle = page.locator('button[aria-controls="mobile-menu"]');
      await expect(toggle).toHaveAccessibleName("Open menu");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(toggle).toHaveAccessibleName("Close menu");
      const menu = page.getByRole("navigation", { name: "Menu" });
      await expect(menu.getByRole("link", { name: /Support this/ })).toHaveAttribute("href", SUPPORT);
      await expect(menu.getByRole("link", { name: "Privacy & cookies" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
    } else {
      await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
      const link = page.getByRole("banner").getByRole("link", { name: /Support this/ });
      await expect(link).toHaveAttribute("href", SUPPORT);
      await expect(link).toHaveAttribute("target", "_blank");
    }
    await expect(page.getByRole("contentinfo").getByRole("link", { name: /Support this/ })).toHaveAttribute("href", SUPPORT);
  });

  test("the mobile menu navigates and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "License" }).click();
    await expect(page).toHaveURL(/\/license$/);
    await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
  });
});

test.describe("bundle", () => {
  test("adds icons with their own style and color, then downloads one ZIP", async ({ page }) => {
    await page.goto("/?icon=heart&style=solid&color=%23e11d48");
    const panel = page.getByRole("complementary", { name: "Heart details" });
    await panel.getByRole("button", { name: "Add to bundle" }).click();
    await expect(panel.getByRole("button", { name: /In bundle/ })).toBeVisible();

    await page.goto("/icons/house");
    await page.getByRole("button", { name: "Add to bundle" }).click();
    await expect(page.getByRole("button", { name: /Bundle, 2 icons/ })).toBeVisible();

    // Survives a reload (saved in this browser).
    await page.reload();
    await page.getByRole("button", { name: /Bundle, 2 icons/ }).click();
    const dialog = page.getByRole("dialog", { name: "Your bundle" });
    await expect(dialog.getByRole("list", { name: "Icons in your bundle" }).getByRole("listitem")).toHaveCount(2);
    await expect(dialog).toContainText("#e11d48");

    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Download ZIP" }).click()]);
    expect(download.suggestedFilename()).toBe("lite-icons-bundle.zip");
    const files = unzipSync(new Uint8Array(fs.readFileSync((await download.path())!)));
    const names = Object.keys(files).sort();
    expect(names).toEqual([
      "lite-icons-bundle/LICENSE.txt",
      "lite-icons-bundle/README.txt",
      "lite-icons-bundle/png/heart-solid-e11d48.png",
      "lite-icons-bundle/png/house-stroke.png",
      "lite-icons-bundle/svg/heart-solid-e11d48.svg",
      "lite-icons-bundle/svg/house-stroke.svg",
    ]);
    expect(new TextDecoder().decode(files["lite-icons-bundle/svg/heart-solid-e11d48.svg"])).toContain('fill="#e11d48"');
    expect(new TextDecoder().decode(files["lite-icons-bundle/svg/house-stroke.svg"])).toContain('fill="currentColor"');

    await dialog.getByRole("button", { name: "Remove Heart (Solid)" }).click();
    await expect(page.getByRole("button", { name: /Bundle, 1 icon$/ })).toBeVisible();
    await dialog.getByRole("button", { name: "Clear bundle" }).click();
    await dialog.getByRole("button", { name: /Remove all 1 icons\?/ }).click();
    await expect(dialog).toContainText("Your bundle is empty");
  });
});

test.describe("header at every width", () => {
  test.skip(({ isMobile }) => isMobile, "uses its own viewport sizes");
  for (const width of [768, 900, 1024, 1079, 1080, 1280, 1440]) {
    test(`fits on one row at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/docs");
      const row = page.locator("header > div");
      const box = (await row.boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(57);
      const overflow = await row.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const items = await row.locator("nav > *").evaluateAll((els) =>
        els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.getBoundingClientRect().top),
      );
      expect(new Set(items.map(Math.round)).size).toBe(1); // nothing wraps to a second line
      const menu = page.locator('button[aria-controls="mobile-menu"]');
      const packages = page.getByRole("banner").getByRole("link", { name: "Packages" });
      if (width < 1080) {
        await expect(menu).toBeVisible();
        await expect(packages).toBeHidden();
      } else {
        await expect(menu).toBeHidden();
        await expect(packages).toBeVisible();
      }
    });
  }
});
