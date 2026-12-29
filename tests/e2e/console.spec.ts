import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

let problems: string[];
test.use({ viewport: { width: 1920, height: 1080 } });
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/");
});
test.afterEach(() => expect(problems).toEqual([]));

const tree = (page: Page) => page.getByRole("tree", { name: "Databases" });
const stat = (page: Page, name: string) => page.locator(".ab-stat", { has: page.getByText(name, { exact: true }) }).locator("dd").first();
const sessions = (page: Page) => page.getByRole("tabpanel").locator("tbody tr");

for (const density of ["ultra", "compact", "comfortable"]) {
  for (const [width, height] of [[1920, 1080], [1366, 768]]) {
    test(`${density} at ${width}: accessible, 24px targets, no page overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.getByLabel("Density", { exact: true }).selectOption(density);
      const small = await page.locator("button, select, input:not([type=checkbox]), .ab-pick label, [role=treeitem]").evaluateAll((els) =>
        els.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 24 || r.height < 24; }).map((e) => e.outerHTML));
      expect(small).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      // At ultra no table needs sideways scrolling. Larger densities on a small screen may.
      const wide = await page.locator(".ab-scroll").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.getAttribute("aria-label")));
      if (density === "ultra") expect(wide).toEqual([]);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html).join(" | ")}`)).toEqual([]);
    });
  }
}

test("starts at ultra density and shows the page without scrolling at 1920x1080", async ({ page }) => {
  await expect(page.getByLabel("Density", { exact: true })).toHaveValue("ultra");
  expect(await page.locator("main").evaluate((e) => e.scrollHeight - e.clientHeight)).toBe(0);
});

test("the tree opens another database and folds with the keyboard", async ({ page }) => {
  await tree(page).getByRole("treeitem", { name: "CRM-PROD-01" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("CRM-PROD-01");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(tree(page).getByRole("treeitem", { name: "CRM-PROD-01" })).toHaveCount(0);
});

test("sessions sort, filter and select", async ({ page }) => {
  const cell = (n: number) => sessions(page).evaluateAll((rows, i) => rows.map((r) => (r as HTMLTableRowElement).cells[i].innerText), n);
  await page.getByRole("button", { name: "SID", exact: true }).click();
  const down = (await cell(1)).map(Number);
  expect(down).toEqual([...down].sort((a, b) => b - a));
  await page.getByRole("button", { name: "SID", exact: true }).click();
  await expect(page.getByRole("columnheader", { name: "SID", exact: true })).toHaveAttribute("aria-sort", "ascending");
  expect((await cell(1)).map(Number)).toEqual([...down].reverse());

  await page.getByLabel("Status").selectOption("BLOCKED");
  expect(new Set((await cell(4)).map((s) => s.replace(/\W/g, "")))).toEqual(new Set(["BLOCKED"]));
  await expect(page.getByRole("button", { name: "Trace" })).toBeDisabled();
  await page.getByLabel("Select all rows").check();
  await page.getByRole("button", { name: "Trace" }).click();
  await expect(page.locator("footer").getByRole("status")).toContainText("Trace:");
});

test("the numbers agree with each other", async ({ page }) => {
  const blocked = await stat(page, "Blocked").innerText();
  await expect(page.getByRole("tab", { name: "Lock waits" })).toHaveText(`Lock waits (${blocked})`);
  await expect(page.getByText(`${blocked} sessions blocked by a lock`)).toBeVisible();
  await page.getByRole("tab", { name: "Sessions" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(sessions(page)).toHaveCount(Number(blocked));
});

test("charts read out with the keyboard and as a table", async ({ page }) => {
  const plot = page.getByRole("region", { name: "Active sessions" }).getByRole("application");
  await plot.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("region", { name: "Active sessions" }).locator(".ab-tip")).toContainText(/08:42:\d\d/);
  await page.getByRole("button", { name: "Active sessions: show as table" }).click();
  await expect(page.getByRole("group", { name: "Active sessions, table" }).locator("tbody tr")).toHaveCount(30);
});
