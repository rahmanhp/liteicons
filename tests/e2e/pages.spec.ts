import { expect, test } from "@playwright/test";
import pkg from "../../package.json" with { type: "json" };

const { version } = pkg;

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
    ["/packages", "Packages & tools"],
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
    expect(xml.match(/<url>/g)?.length).toBe(1253 + 6);
    expect(xml).toContain("https://liteicons.vercel.app/icons/heart");
  });

  test("robots points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Sitemap: https://liteicons.vercel.app/sitemap.xml");
  });

  test("the IndexNow key file is served as plain text at the site root", async ({ request }) => {
    // The key is public by design (IndexNow checks it at this URL); .github/workflows/indexnow.yml uses it.
    const key = "d5fa2f979737962a90a22cc049fa1f9c";
    const response = await request.get(`/${key}.txt`, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect((await response.text()).trim()).toBe(key);
  });
});

test.describe("packages and hero", () => {
  test("lists the npm packages and tools", async ({ page }) => {
    await page.goto("/packages");
    for (const name of ["@liteds/icons", "@liteds/icons-react", "@liteds/icons-vue", "@liteds/icons-svelte", "@liteds/icons-astro", "@liteds/icons-react-native", "@liteds/icons-angular", "Download all", "Bundle", "Figma plugin", "Figma file"]) {
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    }
    // Before the first publish a package shows "Coming soon" and no install command.
    const react = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "@liteds/icons-react", exact: true }) });
    if ((await react.getByText("Coming soon", { exact: true }).count()) === 0) {
      await expect(react.getByText("npm install @liteds/icons-react", { exact: true })).toBeVisible();
    }
    const core = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "@liteds/icons", exact: true }) });
    if ((await core.getByText("Coming soon", { exact: true }).count()) === 0) {
      await expect(core.getByRole("link", { name: /^npm/ })).toHaveAttribute("href", "https://www.npmjs.com/package/@liteds/icons");
    }
    await expect(page.getByRole("link", { name: "Black version" })).toHaveAttribute("href", `/downloads/lite-icons-v${version}-black.zip`);
    // Live status: packages not on npm yet say "Coming soon"; the plugin links out only once Figma has approved it.
    const rn = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "@liteds/icons-react-native", exact: true }) });
    await expect(rn.getByText(/^(Coming soon|v\d+\.\d+\.\d+)$/)).toBeVisible();
    if ((await rn.getByText("Coming soon", { exact: true }).count()) === 0) {
      await expect(rn.getByText("npm install @liteds/icons-react-native react-native-svg", { exact: true })).toBeVisible();
    }
    const plugin = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Figma plugin", exact: true }) });
    if ((await plugin.getByText("In review", { exact: true }).count()) === 0) {
      await expect(plugin.getByRole("link", { name: /Open in Figma Community/ })).toHaveAttribute(
        "href",
        "https://www.figma.com/community/plugin/1709631631139769940",
      );
    } else {
      await expect(plugin.getByRole("link")).toHaveCount(0);
    }
    await expect(page.getByRole("link", { name: /Duplicate from Figma Community/ })).toHaveAttribute(
      "href",
      "https://www.figma.com/community/file/1709892085085750842/lite-icons",
    );
  });

  test("hero buttons lead to the docs and the icons", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Explore icons" }).click();
    // Navigations can be slow while the whole suite runs in parallel; allow for that.
    await expect(page).toHaveURL(/#icons$/, { timeout: 15_000 });
    await expect(page.getByRole("searchbox", { name: "Search icons" })).toBeInViewport();
    // Start again from the top: after scrolling, the sticky header can sit over the hero.
    await page.goto("/");
    await page.getByRole("link", { name: "Get started" }).click();
    await expect(page).toHaveURL(/\/docs$/, { timeout: 15_000 });
  });
});
