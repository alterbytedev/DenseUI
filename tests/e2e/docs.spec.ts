import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { PAGES } from "../../docs/pages";

const SITE = "http://localhost:4174/";
const IDS = ["introduction", "ai", "changelog", ...PAGES.map((p) => p.id)];

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`);

for (const [theme, width] of [["light", 1366], ["dark", 1366], ["light", 390]] as const) {
  test(`every docs page, ${theme} at ${width}: accessible and no sideways scrolling`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript((t) => localStorage.setItem("ab-theme", t), theme);
    await page.goto(SITE);
    for (const id of IDS) {
      await page.evaluate((hash) => { location.hash = hash; }, `/${id}`);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      expect(await violations(page), id).toEqual([]);
      expect(await page.locator(".doc-main").evaluate((e) => e.scrollWidth <= e.clientWidth), `${id} scrolls sideways`).toBe(true);
      const small = await page.locator("button, select, [role=treeitem], label.ab-check, [role=switch]").evaluateAll((els) =>
        els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24); }).map((e) => e.outerHTML));
      expect(small, id).toEqual([]);
    }
  });
}

test("the code shown is the example that runs, with the app's import path", async ({ page }) => {
  await page.goto(`${SITE}#/button`);
  const file = readFileSync("docs/examples/button.tsx", "utf8").replaceAll("../../registry/alterbyte/", "@/components/alterbyte/");
  await expect(page.getByRole("region", { name: "Example code" })).toHaveText(file, { useInnerText: true });
  await expect(page.getByRole("region", { name: "Install command" })).toHaveText("npx shadcn@latest add @alterbyte/foundation");
});

test("the registry command points at this site, and the registry is there", async ({ page, request }) => {
  await page.goto(SITE);
  await expect(page.getByRole("region", { name: "Add the registry" })).toHaveText(`npx shadcn@latest registry add @alterbyte=${SITE}r/{name}.json`);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy: Install everything" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("npx shadcn@latest add @alterbyte/all");
  // The build of the whole site copies public/r next to the pages; this server only has the pages.
  expect(JSON.parse(readFileSync("public/r/all.json", "utf8")).name).toBe("all");
  expect((await request.get(SITE)).ok()).toBe(true);
});

test("pages are found with the tree and with Ctrl+K", async ({ page }) => {
  await page.goto(SITE);
  await page.getByRole("treeitem", { name: "Data grid" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Data grid");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("bar chart");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bar chart");
  await expect(page).toHaveURL(/#\/bar-chart$/);
});

test("the docs' text styles stay out of the live examples", async ({ page }) => {
  await page.goto(`${SITE}#/bar-chart`);
  await expect(page.locator(".doc-preview .ab-legend")).toHaveCSS("list-style-type", "none");
  await expect(page.locator(".doc-preview .ab-frame-head h2").first()).toHaveCSS("margin-top", "0px");
  await expect(page.locator(".doc-preview .ab-frame-head h2").first()).toHaveCSS("border-bottom-width", "0px");
});

test("every part of the site is reached by clicking", async ({ page }) => {
  const pick = async (name: string) => {
    await page.getByRole("button", { name: /^Menu/ }).click();
    if (name !== "Documentation") await page.getByRole("menuitem", { name: "Demo", exact: true }).click();
    await page.getByRole("menuitem", { name }).click();
  };
  await page.goto(SITE);
  await pick("Demo console");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ERP-PROD-01");
  await pick("Settings screen");
  await expect(page.getByRole("button", { name: "Discard" })).toBeVisible();
  await pick("Sign-in screen");
  await expect(page.getByLabel("User name")).toBeVisible();
  await pick("Documentation");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Introduction");
  // With the keyboard, and from the command palette.
  await page.getByRole("button", { name: /^Menu/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("demo console");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/demo\/index\.html$/);
});

test("the demo on its own offers no link to docs it does not have", async ({ page }) => {
  await page.goto("http://localhost:4173/");
  await page.getByRole("button", { name: /^Menu/ }).click();
  await page.getByRole("menuitem", { name: "Demo", exact: true }).click();
  await expect(page.getByRole("menuitem", { name: "Settings screen" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Documentation" })).toHaveCount(0);
});

test("the introduction's cards are plain cards that open their page", async ({ page }) => {
  await page.goto(SITE);
  for (const list of await page.locator(".doc-cards").all()) await expect(list).toHaveCSS("list-style-type", "none");
  await expect(page.locator(".doc-cards a").first()).toHaveCSS("text-decoration-line", "none");
  await page.locator(".doc-cards a", { hasText: "Data grid" }).click();
  await expect(page.locator(".doc > h1")).toHaveText("Data grid");
});
