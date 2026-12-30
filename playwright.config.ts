import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:4173" },
  webServer: [
    { command: "npm run build:demo && npx vite preview demo --port 4173 --strictPort", url: "http://localhost:4173" },
    { command: "npx vite build docs && npx vite preview docs --port 4174 --strictPort", url: "http://localhost:4174" },
  ],
});
