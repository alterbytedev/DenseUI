import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const MESSAGE = "This page is only available on desktop (wide screen). It is not supported on mobile devices.";

for (const [name, width, height] of [["phone", 360, 740], ["tablet, upright", 768, 1024]] as const) {
  test.describe(name, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true });

    test("the console says it is for desktop and offers a way on", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("alert")).toContainText(MESSAGE);
      await expect(page.locator(".ab-plot")).toHaveCount(0);
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
      await page.getByRole("button", { name: /settings screen/ }).click();
      await expect(page.getByRole("button", { name: "Discard" })).toBeVisible();
    });
  });
}

test("the console comes back when the window is wide enough", async ({ page }) => {
  await page.setViewportSize({ width: 1023, height: 768 });
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(MESSAGE);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator(".ab-plot").first()).toBeVisible();
  // Time labels do not run into each other in the narrow charts.
  await expect.poll(() => page.locator(".ab-plot").evaluateAll((plots) => plots.some((plot) => {
    const boxes = Array.from(plot.querySelectorAll("text")).filter((t) => /^\d\d:\d\d/.test(t.textContent ?? "")).map((t) => t.getBoundingClientRect());
    return boxes.some((b, i) => i > 0 && b.left < boxes[i - 1].right);
  }))).toBe(false);
});

test("on a phone the sidebar goes on top and panels go under each other", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.setContent(`<style>${readFileSync("registry/alterbyte/alterbyte.css", "utf8")} body { margin: 0 }</style>
    <div class="ab-root ab-shell" data-density="compact"><div class="ab-body">
      <aside class="ab-sidebar">Sites</aside>
      <main class="ab-main"><div class="ab-panel-grid" style="grid-template-rows: 100px">
        <section class="ab-frame" style="grid-column: span 8">One</section><section class="ab-frame" style="grid-column: span 4">Two</section>
      </div></main>
    </div></div>`);
  const [side, one, two] = await Promise.all([".ab-sidebar", ".ab-frame >> nth=0", ".ab-frame >> nth=1"].map((s) => page.locator(s).boundingBox()));
  expect(side!.width).toBeGreaterThan(340);
  expect(one!.width).toBeGreaterThan(340);
  expect(two!.width).toBeGreaterThan(340);
  expect(one!.y).toBeGreaterThan(side!.y + side!.height - 1);
  expect(two!.y).toBeGreaterThan(one!.y + one!.height - 1);
});

test.describe("touch", () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  test("header controls stay on the screen", async ({ page }) => {
    for (const hash of ["#login", "#settings", ""]) {
      await page.goto(`/${hash}`);
      await expect(page.locator(".ab-header select").first()).toBeVisible();
      const outside = await page.locator(".ab-header :is(button, select)").evaluateAll((els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > window.innerWidth; }).map((e) => e.outerHTML.slice(0, 80)));
      expect(outside, hash).toEqual([]);
    }
  });

  test("fields do not make the phone zoom in", async ({ page }) => {
    await page.goto("/#settings");
    for (const field of await page.locator(".ab-settings .ab-input").all()) await expect(field).toHaveCSS("font-size", "16px");
  });
});
