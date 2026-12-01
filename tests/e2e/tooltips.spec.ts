import { expect, test } from "@playwright/test";

/** Every header tooltip, once shown, sits fully on screen with at least 8px to spare. */
for (const width of [768, 920, 1079, 1280]) {
  test(`header tooltips stay on screen at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, "hover tooltips are for pointer devices");
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const buttons = [
      page.getByRole("button", { name: /^v\d/ }),
      page.getByRole("button", { name: /^Bundle, / }),
      page.getByRole("button", { name: /Download all/ }).first(),
      page.getByRole("button", { name: /Switch to (dark|light) theme/ }),
    ];
    for (const button of buttons) {
      await button.hover();
      const box = await button.evaluate((el) => {
        const tip = [...el.parentElement!.children].find((c) => c !== el && c.classList.contains("pointer-events-none")) as HTMLElement;
        if (getComputedStyle(tip).display === "none") return null; // labelled on wide screens, no tooltip
        const r = tip.getBoundingClientRect();
        return { left: r.left, right: document.documentElement.clientWidth - r.right };
      });
      if (!box) continue;
      expect(box.left).toBeGreaterThanOrEqual(8);
      expect(box.right).toBeGreaterThanOrEqual(8);
    }
  });
}

test("code blocks wrap instead of scrolling sideways", async ({ page }) => {
  for (const path of ["/docs", "/license", "/packages", "/icons/heart"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      blocks: [...document.querySelectorAll("pre, code")].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
    }));
    expect(overflow, path).toEqual({ page: 0, blocks: 0 });
  }
});
