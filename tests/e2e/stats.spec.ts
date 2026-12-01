import { expect, test } from "@playwright/test";

const auth = (pw: string) => ({ Authorization: `Basic ${Buffer.from(`me:${pw}`).toString("base64")}` });

test.describe("private stats", () => {
  test("asks for the password and stays out of search engines", async ({ request }) => {
    const res = await request.get("/stats");
    expect(res.status()).toBe(401);
    expect(res.headers()["www-authenticate"]).toContain("Basic");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
    expect((await request.get("/stats", { headers: auth("wrong") })).status()).toBe(401);
    expect((await request.get("/api/stats")).status()).toBe(401);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /stats");
  });

  test("shows the dashboard with the right password", async ({ browser }) => {
    const ctx = await browser.newContext({ httpCredentials: { username: "me", password: "e2e-stats-password" } });
    const page = await ctx.newPage();
    await page.goto("/stats");
    await expect(page.getByRole("heading", { name: "Stats", level: 1 })).toBeVisible();
    await expect(page.getByText("Upstash isn’t connected")).toBeVisible();
    await expect(page.getByText(/Live/)).toBeVisible();
    await expect(page.getByRole("img", { name: /Actions per day/ })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await ctx.close();
  });
});

test.describe("usage tracking endpoint", () => {
  test("accepts valid events and rejects anything else", async ({ request, baseURL }) => {
    const post = (data: unknown, headers: Record<string, string> = {}) =>
      request.post("/api/track", { data: JSON.stringify(data), headers: { "content-type": "application/json", ...headers } });
    expect((await post({ e: "copy_svg", slug: "heart", style: "solid" })).status()).toBe(204);
    expect((await post({ e: "copy_svg", slug: "not-an-icon", style: "solid" })).status()).toBe(400);
    expect((await post({ e: "anything" })).status()).toBe(400);
    expect((await post({ e: "search_miss", q: "x".repeat(600) })).status()).toBe(413);
    expect((await post({ e: "download_all", v: "black" }, { origin: "https://evil.example" })).status()).toBe(403);
    expect((await post({ e: "download_all", v: "black" }, { origin: baseURL! })).status()).toBe(204);
  });

  test("the site sends an event when an icon is copied", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const bodies: unknown[] = [];
    await page.route("**/api/track", async (route) => {
      bodies.push(JSON.parse(route.request().postDataBuffer()?.toString() ?? "null"));
      await route.fulfill({ status: 204 });
    });
    await page.goto("/icons/heart");
    await page.getByRole("button", { name: "Copy SVG" }).click();
    await expect.poll(() => bodies).toContainEqual({ e: "copy_svg", slug: "heart", style: "stroke" });
  });
});
