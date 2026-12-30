import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the kit works in a fresh Next.js app", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/");

  for (const [density, row] of [["ultra", 24], ["compact", 28], ["comfortable", 32]] as const) {
    await page.getByLabel("Density", { exact: true }).selectOption(density);
    const heights = await page.locator(".ab-btn:not(.ab-frame-actions *), .ab-input, [data-testid=utility], [role=treeitem]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(10);
    expect(new Set(heights)).toEqual(new Set([row]));
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  }

  // Kit styles beat Tailwind's reset, utilities beat the kit.
  await expect(page.getByRole("button", { name: "Start" })).toHaveCSS("background-color", "rgb(29, 95, 176)");
  await expect(page.getByRole("button", { name: "Wide" })).toHaveCSS("padding-left", "24px");

  // Grid, tree, tabs and chart work.
  await page.getByRole("button", { name: "Host", exact: true }).click();
  await page.getByLabel("Site", { exact: true }).selectOption("Jakarta");
  await expect(page.getByText("30 of 60 rows")).toBeVisible();
  await page.getByRole("treeitem", { name: "Surabaya" }).click();
  await expect(page.getByRole("region", { name: "Fresh Next.js install" })).toContainText("sby");
  await expect(page.locator(".recharts-area-area")).toHaveCount(2);
  await page.getByRole("tab", { name: "Notes" }).click();
  await expect(page.getByText("Nothing here")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Backup" })).toHaveAttribute("aria-valuenow", "40");

  // Overlays open, keep the density and close with Escape.
  for (const [button, popup] of [["Dialog", ".ab-dialog"], ["Drawer", ".ab-drawer"], ["Menu", ".ab-popup"], ["Search", ".ab-palette"]]) {
    await page.getByRole("button", { name: button }).click();
    await expect(page.locator(popup)).toHaveAttribute("data-density", "comfortable");
    await page.keyboard.press("Escape");
    await expect(page.locator(popup)).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(page.locator(".ab-toast")).toContainText("Host stopped");

  // Charts, settings and the dark theme.
  await page.getByRole("tab", { name: "More" }).click();
  await expect(page.locator(".recharts-bar-rectangle")).toHaveCount(2);
  await expect(page.getByRole("group", { name: "Disk" })).toContainText("75.0%");
  await page.getByRole("switch", { name: "Automatic" }).click();
  await expect(page.getByRole("switch", { name: "Automatic" })).toBeChecked();
  await page.getByLabel("Theme", { exact: true }).selectOption("dark");
  await expect(page.locator(".ab-root")).toHaveCSS("background-color", "rgb(14, 18, 26)");

  // Reload with a saved density that differs from the server's: no hydration error.
  await page.reload();
  await expect(page.getByLabel("Density", { exact: true })).toHaveValue("comfortable");
  await expect.poll(async () => (await page.getByRole("button", { name: "Start" }).boundingBox())?.height).toBe(32);
  // The sign-in screen, with the theme saved above.
  await page.goto("/login");
  await expect(page.locator(".ab-root")).toHaveCSS("background-color", "rgb(14, 18, 26)");
  await page.getByLabel("User name").fill("ana");
  await page.getByLabel("Password").fill("nope");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".ab-alert")).toHaveText("Wrong password");
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  expect(problems).toEqual([]);
});

test("a server grid keeps its query in the address", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/hosts");
  const count = page.getByRole("status");
  await expect(count).toHaveText("0 selected, 5,000 rows");
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole("cell", { name: "host-0026", exact: true })).toBeVisible();
  await page.getByLabel("Site", { exact: true }).selectOption("Jakarta");
  await expect(page).toHaveURL(/\/hosts\?site=Jakarta$/);
  await expect(count).toHaveText("0 selected, 1,250 rows");
  await page.getByRole("button", { name: "CPU %" }).click();
  await expect(page).toHaveURL(/sort=cpu\.desc/);
  await page.getByLabel("Filter Hosts").fill("host-00");
  await expect(page).toHaveURL(/q=host-00/);
  await page.reload();
  await expect(page.getByLabel("Filter Hosts")).toHaveValue("host-00");
  await expect(page.getByLabel("Site", { exact: true })).toHaveValue("Jakarta");
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  expect(problems).toEqual([]);
});

test("dates and lists work in a fresh Next.js app", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/more");
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.getByRole("button", { name: /^Period/ }).click();
  await page.getByRole("button", { name: "Last 7 days" }).click();
  await expect(page.getByRole("button", { name: /^Period: .+ – .+/ })).toBeVisible();
  await page.getByRole("button", { name: /^Start/ }).click();
  await expect(page.locator(".ab-picker-popup .rdp-day_button").first()).toHaveCSS("width", "24px");
  expect(problems).toEqual([]);
});
