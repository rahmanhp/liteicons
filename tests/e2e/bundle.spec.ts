import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { unzipSync } from "fflate";
import { openPage } from "./helpers";

test.describe("bundle", () => {
  test("adds icons with their own style and color, then downloads one ZIP", { tag: "@smoke" }, async ({ page }) => {
    await openPage(page, "/icons/house");
    await page.getByRole("button", { name: "Add to bundle" }).click();
    await expect(page.getByRole("button", { name: "In bundle" })).toBeVisible();

    // Bundles saved before the Lite rename move to the new key.
    await page.evaluate(() => {
      const items = JSON.parse(localStorage.getItem("liteds:icons-bundle")!);
      localStorage.removeItem("liteds:icons-bundle");
      localStorage.setItem("lite-icons-bundle", JSON.stringify([...items, { slug: "heart", style: "solid", color: "#e11d48" }]));
    });
    await openPage(page, "/icons");
    await page.getByRole("button", { name: "Bundle, 2 icons" }).click();
    expect(await page.evaluate(() => localStorage.getItem("lite-icons-bundle"))).toBeNull();

    const dialog = page.getByRole("dialog", { name: "Your bundle" });
    await expect(dialog.getByRole("list", { name: "Icons in your bundle" }).getByRole("listitem")).toHaveCount(2);
    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Download ZIP" }).click()]);
    expect(download.suggestedFilename()).toBe("lite-icons-bundle.zip");
    const files = unzipSync(new Uint8Array(fs.readFileSync((await download.path())!)));
    expect(Object.keys(files).sort()).toEqual([
      "lite-icons-bundle/LICENSE.txt",
      "lite-icons-bundle/README.txt",
      "lite-icons-bundle/png/heart-solid-e11d48.png",
      "lite-icons-bundle/png/house-stroke.png",
      "lite-icons-bundle/svg/heart-solid-e11d48.svg",
      "lite-icons-bundle/svg/house-stroke.svg",
    ]);
    expect(new TextDecoder().decode(files["lite-icons-bundle/svg/heart-solid-e11d48.svg"])).toContain('fill="#e11d48"');

    await dialog.getByRole("button", { name: "Remove Heart (Solid)" }).click();
    await dialog.getByRole("button", { name: "Clear bundle" }).click();
    await dialog.getByRole("button", { name: "Remove all 1?" }).click();
    await expect(dialog.getByRole("heading", { name: "Your bundle is empty" })).toBeVisible();
  });
});
