import { expect, test } from "@playwright/test";

test.describe("install commands: npm / yarn / pnpm / bun", () => {
  test("each block keeps its own pick, and every page load starts on npm", async ({ page }) => {
    await page.goto("/docs");
    expect(await page.locator("[data-install-command]").count()).toBeGreaterThanOrEqual(2);
    const js = page.locator("[data-install-command]").filter({ hasText: /@liteds\/icons$/ });
    const react = page.locator("[data-install-command]").filter({ hasText: "@liteds/icons-react" }).first();
    await expect(js.getByRole("tabpanel")).toHaveText("npm install @liteds/icons");

    // ARIA tabs: the selected tab is the only one in the Tab order.
    const tabs = js.getByRole("tablist", { name: "Package manager" });
    await expect(tabs.getByRole("tab")).toHaveText(["npm", "yarn", "pnpm", "bun"]);
    await expect(tabs.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");
    await expect(tabs.getByRole("tab", { name: "pnpm", exact: true })).toHaveAttribute("tabindex", "-1");

    await tabs.getByRole("tab", { name: "pnpm", exact: true }).click();
    await expect(js.getByRole("tabpanel")).toHaveText("pnpm add @liteds/icons");
    await expect(js.getByRole("button", { name: "Copy “pnpm add @liteds/icons”" })).toBeVisible();
    // The other blocks don't follow.
    await expect(react.getByRole("tabpanel")).toHaveText("npm install @liteds/icons-react");
    await expect(react.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");

    // Nothing is saved: a reload starts on npm again.
    await page.reload();
    await expect(js.getByRole("tabpanel")).toHaveText("npm install @liteds/icons");
  });

  test("arrow keys, Home and End move between tabs and select them", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard");
    await page.goto("/docs");
    const list = page.getByRole("tablist", { name: "Package manager" }).first();
    const panel = page.getByRole("tabpanel").filter({ hasText: /@liteds\/icons$/ });
    await list.getByRole("tab", { name: "npm", exact: true }).focus();

    await page.keyboard.press("ArrowRight");
    await expect(list.getByRole("tab", { name: "yarn", exact: true })).toBeFocused();
    await expect(panel).toHaveText("yarn add @liteds/icons");
    await page.keyboard.press("End");
    await expect(list.getByRole("tab", { name: "bun", exact: true })).toBeFocused();
    await expect(panel).toHaveText("bun add @liteds/icons");
    await page.keyboard.press("ArrowRight");
    await expect(list.getByRole("tab", { name: "npm", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(list.getByRole("tab", { name: "bun", exact: true })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(panel).toHaveText("npm install @liteds/icons");

    // Tab leaves the tablist: the panel comes next, then the copy button.
    await page.keyboard.press("Tab");
    await expect(list.getByRole("tab", { name: "yarn", exact: true })).not.toBeFocused();
  });

  test("packages with a peer dependency install both in every tab", async ({ page }) => {
    await page.goto("/packages");
    const rn = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "@liteds/icons-react-native", exact: true }) });
    test.skip((await rn.getByText("Coming soon", { exact: true }).count()) > 0, "not on npm yet");
    const panel = rn.getByRole("tabpanel");
    for (const [tab, command] of [
      ["npm", "npm install @liteds/icons-react-native react-native-svg"],
      ["yarn", "yarn add @liteds/icons-react-native react-native-svg"],
      ["pnpm", "pnpm add @liteds/icons-react-native react-native-svg"],
      ["bun", "bun add @liteds/icons-react-native react-native-svg"],
    ]) {
      await rn.getByRole("tab", { name: tab, exact: true }).click();
      await expect(panel).toHaveText(command);
    }
  });
});
