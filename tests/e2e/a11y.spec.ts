import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag, useTheme } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const PAGES = [...ROUTES, "/icons?icon=heart", "/icons?q=zzzz", "/not-a-page"];

const summary = (violations: { id: string; impact?: string | null; nodes: { target: unknown[] }[] }[]) =>
  violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);

for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility (${theme})`, () => {
    test.beforeEach(async ({ page }) => useTheme(page, theme));

    for (const url of PAGES) {
      test(`${url} has no WCAG A/AA violations`, { tag: smokeTag(url) }, async ({ page }) => {
        await openPage(page, url);
        const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(summary(violations)).toEqual([]);
      });
    }

    test("the bundle, Download all and search dialogs have no violations", async ({ page }) => {
      await page.addInitScript(() =>
        localStorage.setItem("liteds:icons-bundle", JSON.stringify([{ slug: "heart", style: "solid", color: "#e11d48" }])),
      );
      await openPage(page, "/icons");
      for (const open of [
        () => page.getByRole("button", { name: "Bundle, 1 icon" }).click(),
        () => page.getByRole("button", { name: "Download all" }).click(),
        () => page.getByRole("button", { name: "Search icons" }).first().click(),
      ]) {
        await open();
        await expect(page.getByRole("dialog")).toBeVisible();
        const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").withTags(TAGS).analyze();
        expect(summary(violations)).toEqual([]);
        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toBeHidden();
      }
    });
  });
}
