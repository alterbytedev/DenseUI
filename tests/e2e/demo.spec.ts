import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const DENSITIES = { ultra: { row: 24, font: 12 }, compact: { row: 28, font: 13 }, comfortable: { row: 32, font: 14 } } as const;
const PAGES = ["Buttons", "Form fields", "Badges", "Density scope", "Tailwind", "Data grid", "Tree", "Navigation", "Charts", "Overlays"];
type Density = keyof typeof DENSITIES;

const setDensity = (page: Page, d: Density) => page.getByLabel("Density", { exact: true }).selectOption(d);
const openPage = (page: Page, name: string) => page.locator("aside").getByRole("button", { name, exact: true }).click();
const height = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!.height;

let problems: string[];
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/#components");
});
test.afterEach(() => expect(problems).toEqual([]));

for (const [density, want] of Object.entries(DENSITIES) as [Density, (typeof DENSITIES)[Density]][]) {
  test.describe(density, () => {
    test.beforeEach(({ page }) => setDensity(page, density));

    test("controls have the density's height and font size", async ({ page }) => {
      for (const name of PAGES.slice(0, 3)) {
        await openPage(page, name);
        const sizes = await page.locator(".ab-btn, .ab-input").evaluateAll((els) => els.map((e) => [e.getBoundingClientRect().height, parseFloat(getComputedStyle(e).fontSize)]));
        expect(sizes.length).toBeGreaterThan(5);
        for (const size of sizes) expect(size).toEqual([want.row, want.font]);
      }
    });

    test("click targets are at least 24 by 24", async ({ page }) => {
      for (const name of PAGES) {
        await openPage(page, name);
        const small = await page.locator("button, select, a, [role=treeitem], .ab-tree-twisty, .ab-pick label, label.ab-check, input:not([type=checkbox])").evaluateAll((els) =>
          els.filter((e) => { const r = e.getBoundingClientRect(); return r.width < 24 || r.height < 24; }).map((e) => e.outerHTML));
        expect(small).toEqual([]);
      }
    });

    for (const name of PAGES) {
      test(`${name} has no accessibility violations`, async ({ page }) => {
        await openPage(page, name);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
      });
    }

    test("the form works with the keyboard only", async ({ page }) => {
      await page.locator("aside").getByRole("button", { name: "Form fields" }).focus();
      await page.keyboard.press("Enter");
      const host = page.getByLabel("Hostname");
      for (let i = 0; i < 10 && !(await host.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press("Tab");
      await expect(host).toBeFocused();
      expect(await host.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");
      await page.keyboard.press("Enter");
      await expect(page.getByText("Enter a hostname first")).toBeVisible();
      await expect(host).toHaveAttribute("aria-invalid", "true");
      await page.keyboard.type("host-01");
      await page.keyboard.press("Tab");
      await expect(page.getByLabel("Environment")).toBeFocused();
      await page.keyboard.press("Tab"); // skips the disabled Owner field
      await expect(page.getByRole("checkbox", { name: "Monitor this host" })).toBeFocused();
      await page.keyboard.press("Space");
      await expect(page.getByRole("checkbox", { name: "Monitor this host" })).not.toBeChecked();
      await page.keyboard.press("Tab");
      await expect(page.getByRole("switch", { name: "Send alerts" })).toBeFocused();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("status")).toHaveText("Saved host-01 (demo only)");
    });
  });
}

test("density is remembered after a reload", async ({ page }) => {
  await setDensity(page, "comfortable");
  await page.reload();
  await expect(page.getByLabel("Density", { exact: true })).toHaveValue("comfortable");
  await expect.poll(() => height(page, ".ab-toolbar .ab-btn")).toBe(32);
});

test("each container can have its own density, also through Tailwind utilities", async ({ page }) => {
  await openPage(page, "Density scope");
  for (const [d, { row }] of Object.entries(DENSITIES)) expect(await height(page, `main [data-density=${d}] .ab-btn`)).toBe(row);
  await openPage(page, "Tailwind");
  for (const [d, { row, font }] of Object.entries(DENSITIES)) {
    expect(await height(page, `[data-testid=tw-row-${d}]`)).toBe(row);
    await expect(page.getByTestId(`tw-row-${d}`)).toHaveCSS("font-size", `${font}px`);
  }
});

test("Tailwind utilities override the kit, and the kit overrides Tailwind's reset", async ({ page }) => {
  await openPage(page, "Tailwind");
  const button = page.getByTestId("tw-compact").getByRole("button");
  await expect(button).toHaveCSS("border-radius", "6px");
  await expect(button).toHaveCSS("padding-left", "24px");
  await expect(button).toHaveCSS("border-top-width", "1px");
  await expect(button).toHaveCSS("background-color", "rgb(247, 249, 252)");
});

for (const [density, { row }] of Object.entries(DENSITIES) as [Density, (typeof DENSITIES)[Density]][]) {
  test(`${density}: grid, tree and popup rows follow the density`, async ({ page }) => {
    await setDensity(page, density);
    await openPage(page, "Data grid");
    expect(await height(page, ".ab-table-grid thead th")).toBeGreaterThanOrEqual(row);
    expect(await height(page, ".ab-table-grid tbody td")).toBeLessThanOrEqual(row + 1);
    await page.getByRole("button", { name: /Columns/ }).focus();
    await page.keyboard.press("Enter");
    const item = page.getByRole("menuitemcheckbox", { name: "Note" });
    expect((await item.boundingBox())!.height).toBe(row); // rendered outside the density container
    // Base UI puts focusable guards around an open menu on purpose, and popups render outside the landmarks.
    const { violations } = await new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]").disableRules("region").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
    await item.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("columnheader", { name: "Note" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Columns/ })).toBeFocused();
    await openPage(page, "Tree");
    expect(await height(page, "[role=treeitem]")).toBe(row);
  });
}

test("grid checkboxes move with the arrow keys", async ({ page }) => {
  await openPage(page, "Data grid");
  await page.getByLabel("Select host-001").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await expect(page.getByLabel("Select host-002")).toBeChecked();
  await page.getByRole("region", { name: "Hosts" }).getByRole("button", { name: "Restart" }).click();
  await expect(page.getByText("Restarted host-002")).toBeVisible();
});

// Base UI puts focusable guards around popups on purpose, and popups render outside the landmarks.
const scanPopup = async (page: Page, off: string[] = []) => {
  const { violations } = await new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]").disableRules(["region", ...off]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
};
const inView = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).boundingBox())!;
  const view = page.viewportSize()!;
  expect(box.x >= 0 && box.y >= 0 && box.x + box.width <= view.width && box.y + box.height <= view.height).toBe(true);
};

for (const [density, { row }] of Object.entries(DENSITIES) as [Density, (typeof DENSITIES)[Density]][]) {
  for (const [width, height_] of [[1280, 720], [390, 640]]) {
    test(`${density} at ${width}: popups follow the density, fit the screen and are accessible`, async ({ page }) => {
      await setDensity(page, density);
      await openPage(page, "Overlays");
      await page.setViewportSize({ width, height: height_ });
      const main = page.locator("main");
      for (const [button, popup] of [["Dialog", ".ab-dialog"], ["Confirm", ".ab-dialog"], ["Drawer", ".ab-drawer"], ["Command palette", ".ab-palette"]]) {
        await main.getByRole("button", { name: button, exact: true }).click();
        await expect(page.locator(popup)).toBeVisible();
        await expect(page.locator(popup)).toHaveAttribute("data-density", density);
        await inView(page, popup);
        for (const b of await page.locator(`${popup} .ab-btn`).all()) expect((await b.boundingBox())!.height).toBe(row);
        await scanPopup(page);
        await page.keyboard.press("Escape");
        await expect(page.locator(popup)).toHaveCount(0);
        await expect(main.getByRole("button", { name: button, exact: true })).toBeFocused();
      }
      await main.getByRole("button", { name: /^Menu/ }).click();
      expect((await page.getByRole("menuitem", { name: "Restart" }).boundingBox())!.height).toBe(row);
      await scanPopup(page);
      await page.keyboard.press("Escape");
      await main.getByRole("button", { name: "Critical toast" }).click();
      await expect(page.locator(".ab-toast")).toBeVisible();
      await inView(page, ".ab-toast");
      // Urgent toasts are announced by a hidden role="alert" copy, so Base UI hides the visible one from screen readers until it has focus.
      await expect(page.getByRole("alert").filter({ hasText: "Disk almost full" })).toBeAttached();
      await scanPopup(page, ["aria-hidden-focus"]);
    });
  }
}

test("menu, submenu, toast and command palette work with the keyboard only", async ({ page }) => {
  await openPage(page, "Overlays");
  const main = page.locator("main");
  const result = page.getByTestId("result");
  await main.getByRole("button", { name: /^Menu/ }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Jakarta" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(result).toHaveText("Moved to Jakarta");

  await main.getByRole("button", { name: "Critical toast" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".ab-toast")).toBeVisible();
  await page.keyboard.press("F6");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator(".ab-toast").getByRole("button", { name: "Open" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(result).toHaveText("Opened disk");
  await expect(page.locator(".ab-toast")).toHaveCount(0);

  await page.keyboard.press("Control+k");
  await page.keyboard.type("journal");
  await page.keyboard.press("Enter");
  await expect(result).toHaveText("Opened logs");
});
