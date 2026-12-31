import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag } from "./helpers";

test.describe("every page", () => {
  for (const path of ROUTES) {
    test(`${path} renders one h1, a description and a canonical URL`, { tag: smokeTag(path) }, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
      const canonical = path === "/" ? "https://liteicons.vercel.app" : `https://liteicons.vercel.app${path}`;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    });
  }

  test("an unknown page or icon answers 404 with ways on", { tag: "@smoke" }, async ({ page }) => {
    expect((await page.goto("/icons/not-a-real-icon"))?.status()).toBe(404);
    const res = await page.goto("/not-a-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await page.getByRole("button", { name: "Search icons" }).last().click();
    await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  });

  test("old browser links on / move to /icons, keeping the query", async ({ page }) => {
    await page.goto("/?q=heart&style=solid");
    await expect(page).toHaveURL(/\/icons\?q=heart&style=solid$/);
  });
});

test.describe("icon page", () => {
  test("shows the icon in three styles with actions, usage and related icons", async ({ page }) => {
    await openPage(page, "/icons/heart");
    await expect(page).toHaveTitle("Heart icon — free SVG & React · Lite Icons");
    await expect(page.getByRole("heading", { level: 1, name: "Heart" })).toBeVisible();
    const styles = page.getByRole("radiogroup", { name: "Style" });
    await expect(styles.getByRole("radio")).toHaveCount(3);
    await styles.getByRole("radio", { name: "Heart, Solid" }).click();
    await expect(styles.getByRole("radio", { name: "Heart, Solid" })).toHaveAttribute("aria-checked", "true");
    const install = page.getByRole("region", { name: "Install" });
    await install.getByRole("tab", { name: "JavaScript" }).click();
    await expect(install).toContainText("toSvg(heartStrokeIcon");
    await expect(install.getByRole("link", { name: "Read the full setup guide" })).toHaveAttribute("href", "/setup/web/javascript");
    await expect(page.getByRole("link", { name: /^See all/ })).toHaveAttribute("href", /\/icons\?category=/);
    const tiles = page.getByRole("region", { name: /^More in/ }).getByRole("listitem");
    await expect(tiles).toHaveCount(8);
    // Full rows of square tiles at every width.
    for (const [width, columns] of [[375, 2], [768, 4], [1024, 8], [1440, 8]]) {
      await page.setViewportSize({ width, height: 900 });
      const boxes = await tiles.evaluateAll((all) => all.map((tile) => tile.getBoundingClientRect().toJSON() as DOMRect));
      expect(boxes.filter((box) => box.top === boxes[0].top), `${width}px`).toHaveLength(columns);
      expect(Math.abs(boxes[0].width - boxes[0].height), `${width}px`).toBeLessThan(2);
    }
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(ld).toContain('"ImageObject"');
  });
});

test.describe("downloads", () => {
  test("has the ZIPs, the CDN, Figma and every package with its guide", { tag: "@smoke" }, async ({ page, request }) => {
    await openPage(page, "/download");
    const main = page.getByRole("main");
    const links = main.locator("a[download]");
    await expect(links).toHaveText(["Download black icons", "Download white icons"]);
    for (const href of await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")!))) {
      expect(href).toMatch(/^\/downloads\/lite-icons-v.+-(black|white)\.zip$/);
      const response = await request.head(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()["content-type"]).toContain("zip");
    }
    const names = ["react", "vue", "svelte", "astro", "angular"].map((name) => `@liteds/icons-${name}`);
    await expect(main.getByRole("term")).toHaveText([...names, "@liteds/icons", "LiteDSIcons", "io.github.rahmanhp:liteds-icons", "LiteDS.Icons", "@liteds/icons-react-native"]);
    await expect(main.getByRole("link", { name: "Svelte guide" })).toHaveAttribute("href", "/setup/web/svelte");
    await expect(main.getByRole("link", { name: "Windows guide" })).toHaveAttribute("href", "/setup/windows");
    await expect(main.getByText("Coming soon")).toBeVisible();
  });
});

test.describe("SEO files", () => {
  test("the sitemap lists the pages and every icon page", { tag: "@smoke" }, async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("<loc>https://liteicons.vercel.app/icons</loc>");
    expect(xml).toContain("<loc>https://liteicons.vercel.app/setup/web/react</loc>");
    expect(xml).toContain("<loc>https://liteicons.vercel.app/icons/heart</loc>");
    expect(xml.match(/<url>/g)!.length).toBeGreaterThan(1293 + 15);
  });

  test("robots points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Sitemap: https://liteicons.vercel.app/sitemap.xml");
  });

  test("the IndexNow key file is served as plain text at the site root", async ({ request }) => {
    const key = "d5fa2f979737962a90a22cc049fa1f9c";
    const response = await request.get(`/${key}.txt`, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect((await response.text()).trim()).toBe(key);
  });
});

test.describe("static files", () => {
  test("every page shares one image, and it exists", async ({ page, request }) => {
    for (const path of ["/", "/icons/heart", "/setup/web"]) {
      await page.goto(path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://liteicons.vercel.app/og.png");
    }
    const image = await request.get("/og.png");
    expect(image.headers()["content-type"]).toBe("image/png");
  });

  test("the file that verifies the site for Google answers", async ({ request }) => {
    const response = await request.get("/google15f00b94d0e2a82c.html", { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("google-site-verification");
  });
});

test.describe("header", () => {
  test("shows the version, and the release date on tap or hover", async ({ page }) => {
    await openPage(page, "/");
    const chip = page.getByRole("banner").getByRole("button", { name: /^Version v\d+\.\d+\.\d+$/ });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page.getByRole("tooltip")).toContainText("Last updated");
  });
});

test("addresses of earlier versions lead to their new page", async ({ page }) => {
  for (const [from, to] of [
    ["/docs", "/get-started"],
    ["/docs/styles", "/styles"],
    ["/docs/size-and-color", "/size-and-color"],
    ["/docs/figma-plugin", "/figma-plugin"],
    ["/docs/shortcuts", "/shortcuts"],
    ["/docs/faq", "/faq"],
    ["/docs/react", "/setup/web/react"],
    ["/docs/svg", "/setup/web/svg"],
    ["/docs/swift", "/setup/apple"],
    ["/docs/android", "/setup/android"],
    ["/docs/react-native", "/setup/react-native"],
    ["/packages", "/download"],
    ["/license", "/legal/license"],
    ["/terms", "/legal/terms"],
    ["/privacy", "/legal/privacy"],
  ] as const) {
    await openPage(page, from);
    await expect(page).toHaveURL(to);
  }
});
