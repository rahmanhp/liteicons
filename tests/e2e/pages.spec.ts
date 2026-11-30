import { expect, test } from "@playwright/test";

test.describe("content pages", () => {
  test("icon page renders all styles and metadata", async ({ page }) => {
    await page.goto("/icons/heart");
    await expect(page).toHaveTitle("Heart icon — free SVG & React · Lite Icons");
    await expect(page.getByRole("heading", { level: 1, name: "Heart icon" })).toBeVisible();
    await expect(page.locator("figure")).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://liteicons.vercel.app/icons/heart");
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(ld).toContain('"ImageObject"');
  });

  test("unknown icon returns 404", async ({ page }) => {
    const res = await page.goto("/icons/not-a-real-icon");
    expect(res?.status()).toBe(404);
  });

  for (const [path, heading] of [
    ["/docs", "Using Lite Icons"],
    ["/license", "Lite Icons License"],
    ["/privacy", "Privacy & cookies"],
    ["/terms", "Terms of use"],
  ] as const) {
    test(`${path} renders`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
    });
  }
});

test.describe("SEO files", () => {
  test("sitemap lists every icon page", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml.match(/<url>/g)?.length).toBe(1253 + 5);
    expect(xml).toContain("https://liteicons.vercel.app/icons/heart");
  });

  test("robots points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Sitemap: https://liteicons.vercel.app/sitemap.xml");
  });
});
