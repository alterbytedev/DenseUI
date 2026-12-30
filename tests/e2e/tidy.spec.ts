// Screens stay tidy: same edges, nothing spilling out of its box, no half-empty screen.
import { expect, test, type Locator, type Page } from "@playwright/test";

const DOCS = "http://localhost:4174";
const box = async (locator: Locator) => (await locator.boundingBox())!;
const bottom = async (locator: Locator) => { const b = await box(locator); return b.y + b.height; };
const phone = (page: Page) => page.setViewportSize({ width: 390, height: 844 });

test("panels stay inside their example on a phone", async ({ page }) => {
  await phone(page);
  await page.goto(`${DOCS}/#/panel`);
  const preview = page.locator(".doc-preview");
  expect(await bottom(preview.locator(".ab-frame").last())).toBeLessThanOrEqual(await bottom(preview));
});

test("settings groups end where the section list ends", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#settings");
  for (const section of ["General", "Alerts", "Security"]) {
    await page.getByRole("button", { name: section }).click();
    const groups = page.locator(".ab-settings-groups");
    expect(Math.abs((await bottom(groups.locator(":scope > *").last())) - (await bottom(groups))), section).toBeLessThanOrEqual(1);
    expect(Math.abs((await bottom(page.locator(".ab-settings-foot"))) - (await bottom(page.locator(".ab-settings-nav")))), section).toBeLessThanOrEqual(1);
  }
});

for (const path of ["/#settings", "/#login", `${DOCS}/#/introduction`]) {
  test(`the header's controls share one full row on a phone: ${path}`, async ({ page }) => {
    await phone(page);
    await page.goto(path);
    const header = await box(page.locator(".ab-header"));
    const controls = await page.locator(".ab-header-end > :is(.ab-input, .ab-btn)").all();
    const boxes = await Promise.all(controls.map(box));
    expect(new Set(boxes.map((b) => Math.round(b.y))).size).toBe(1);
    // Sharing the row must not cut the words in a control.
    expect(await page.locator(".ab-header-end > select").evaluateAll((all) => all.filter((e) => {
      const fit = e.cloneNode(true) as HTMLElement;
      fit.style.cssText = "position:absolute;width:max-content;flex:none";
      e.parentElement!.append(fit);
      const cut = fit.getBoundingClientRect().width > e.getBoundingClientRect().width + 1;
      fit.remove();
      return cut;
    }).length)).toBe(0);
    expect(boxes[0]!.x - header.x).toBeCloseTo(8, 0);
    expect(header.x + header.width - (boxes.at(-1)!.x + boxes.at(-1)!.width)).toBeCloseTo(8, 0);
  });
}

test("docs text is centred on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${DOCS}/#/button`);
  const main = await box(page.locator(".doc-main"));
  const article = await box(page.locator(".doc"));
  expect(Math.abs((article.x - main.x) - (main.x + main.width - article.x - article.width))).toBeLessThanOrEqual(16);
});

test("key figures are not cut off", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  await expect(page.locator(".ab-stat dt").first()).toBeVisible();
  expect(await page.locator(".ab-stat dt").evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent))).toEqual([]);
});
