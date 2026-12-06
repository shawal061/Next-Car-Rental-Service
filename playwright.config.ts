import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const WEBHOOK_PORT = 4010;
const baseURL = `http://localhost:${PORT}`;

/**
 * End-to-end tests run against a production build (`npm run build` first).
 * A mock webhook stands in for the business's booking inbox.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node tests/e2e/mock-webhook.mjs",
      url: `http://localhost:${WEBHOOK_PORT}/health`,
      env: { MOCK_WEBHOOK_PORT: String(WEBHOOK_PORT) },
      reuseExistingServer: false,
    },
    {
      command: `npx next start -p ${PORT}`,
      url: baseURL,
      env: {
        BOOKING_WEBHOOK_URL: `http://localhost:${WEBHOOK_PORT}/hook`,
        NEXT_PUBLIC_SITE_URL: baseURL,
      },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
