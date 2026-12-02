import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
// In the cloud sandbox the preinstalled Chromium may not match this Playwright version: set
// PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium to use it.
const launchOptions = process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : undefined;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], launchOptions } },
    { name: "mobile", use: { ...devices["Pixel 7"], launchOptions } },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    // A test password for /stats; Upstash isn't configured in tests, so nothing is stored.
    env: { STATS_PASSWORD: "e2e-stats-password" },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
