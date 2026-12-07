import { expect, test } from "@playwright/test";

test.describe("install commands: npm / yarn / pnpm / bun", () => {
  test("one pick switches every install command and is remembered across pages", async ({ page }) => {
    await page.goto("/docs");
    const blocks = page.locator("[data-install-command]");
    expect(await blocks.count()).toBeGreaterThanOrEqual(2);
    const js = page.getByRole("tabpanel").filter({ hasText: /\blite-icons$/ });
    await expect(js).toHaveText("npm install lite-icons");

    // ARIA tabs: one tablist per block, the selected tab is the only one in the Tab order.
    const first = page.getByRole("tablist", { name: "Package manager" }).first();
    await expect(first.getByRole("tab")).toHaveText(["npm", "yarn", "pnpm", "bun"]);
    await expect(first.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");
    await expect(first.getByRole("tab", { name: "pnpm", exact: true })).toHaveAttribute("tabindex", "-1");

    await first.getByRole("tab", { name: "pnpm", exact: true }).click();
    await expect(js).toHaveText("pnpm add lite-icons");
    await expect(page.getByRole("tabpanel").filter({ hasText: "lite-icons-react" }).first()).toHaveText(
      "pnpm add lite-icons-react",
    );
    for (const list of await page.getByRole("tablist", { name: "Package manager" }).all()) {
      await expect(list.getByRole("tab", { name: "pnpm", exact: true })).toHaveAttribute("aria-selected", "true");
    }
    await expect(page.getByRole("button", { name: "Copy “pnpm add lite-icons”" })).toBeVisible();

    await page.reload();
    await expect(js).toHaveText("pnpm add lite-icons");

    await page.goto("/packages");
    await expect(page.getByRole("tabpanel").filter({ hasText: "lite-icons-react" }).first()).toHaveText(
      "pnpm add lite-icons-react",
    );
  });

  test("arrow keys, Home and End move between tabs and select them", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard");
    await page.goto("/docs");
    const list = page.getByRole("tablist", { name: "Package manager" }).first();
    const panel = page.getByRole("tabpanel").filter({ hasText: /\blite-icons$/ });
    await list.getByRole("tab", { name: "npm", exact: true }).focus();

    await page.keyboard.press("ArrowRight");
    await expect(list.getByRole("tab", { name: "yarn", exact: true })).toBeFocused();
    await expect(panel).toHaveText("yarn add lite-icons");
    await page.keyboard.press("End");
    await expect(list.getByRole("tab", { name: "bun", exact: true })).toBeFocused();
    await expect(panel).toHaveText("bun add lite-icons");
    await page.keyboard.press("ArrowRight");
    await expect(list.getByRole("tab", { name: "npm", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(list.getByRole("tab", { name: "bun", exact: true })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(panel).toHaveText("npm install lite-icons");

    // Tab leaves the tablist: the panel comes next, then the copy button.
    await page.keyboard.press("Tab");
    await expect(list.getByRole("tab", { name: "yarn", exact: true })).not.toBeFocused();
  });

  test("packages with a peer dependency install both in every tab", async ({ page }) => {
    await page.goto("/packages");
    const rn = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "lite-icons-react-native", exact: true }) });
    test.skip((await rn.getByText("Coming soon", { exact: true }).count()) > 0, "not on npm yet");
    const panel = rn.getByRole("tabpanel");
    for (const [tab, command] of [
      ["npm", "npm install lite-icons-react-native react-native-svg"],
      ["yarn", "yarn add lite-icons-react-native react-native-svg"],
      ["pnpm", "pnpm add lite-icons-react-native react-native-svg"],
      ["bun", "bun add lite-icons-react-native react-native-svg"],
    ]) {
      await rn.getByRole("tab", { name: tab, exact: true }).click();
      await expect(panel).toHaveText(command);
    }
  });
});
