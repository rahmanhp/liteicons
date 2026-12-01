import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/?icon=heart", "/icons/heart", "/docs", "/packages", "/license", "/terms", "/privacy", "/not-a-page"];

for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility (${theme})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    });

    for (const url of PAGES) {
      test(`${url} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
        expect(summary).toEqual([]);
      });
    }
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`open menu and bundle dialog have no WCAG A/AA violations (${theme})`, async ({ page, isMobile }) => {
    await page.addInitScript((t) => {
      localStorage.setItem("theme", t);
      localStorage.setItem("lite-icons-bundle", JSON.stringify([{ slug: "heart", style: "solid", color: "#e11d48" }]));
    }, theme);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      const menu = await new AxeBuilder({ page }).include("#mobile-menu").withTags(tags).analyze();
      expect(menu.violations.map((v) => v.id)).toEqual([]);
      await page.keyboard.press("Escape");
    }
    await page.getByRole("button", { name: /Bundle, 1 icon/ }).click();
    await expect(page.getByRole("dialog", { name: "Your bundle" })).toBeVisible();
    const dialog = await new AxeBuilder({ page }).include("dialog[open]").withTags(tags).analyze();
    expect(dialog.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });
}
