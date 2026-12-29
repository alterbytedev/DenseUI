import { defineConfig, devices } from "@playwright/test";

// Runs against the Next.js app made by scripts/test-install.mjs.
export default defineConfig({
  testDir: "tests/install",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:4174" },
  webServer: { command: "npm run start -- --port 4174", cwd: ".sandbox/next-app", url: "http://localhost:4174", env: { NEXT_TELEMETRY_DISABLED: "1" } },
});
