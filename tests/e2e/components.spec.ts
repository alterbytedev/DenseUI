// Every component in all densities, tried on the live examples of the docs.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { PAGES } from "../../docs/pages";

const SITE = "http://localhost:4174/";
const DENSITIES = [["ultra", 24, 12], ["compact", 28, 13], ["comfortable", 32, 14]] as const;

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

const open = async (page: Page, id: string, density = "compact") => {
  await page.addInitScript((d) => localStorage.setItem("ab-density", d), density);
  await page.goto(`${SITE}#/${id}`);
  await expect(page.getByLabel("Density", { exact: true })).toHaveValue(density);
};
const show = async (page: Page, id: string) => {
  await page.evaluate((hash) => { location.hash = hash; }, `/${id}`);
  await expect(page.locator(".doc > h1")).toHaveText(PAGES.find((p) => p.id === id)!.title);
};
const height = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!.height;
const violations = async (page: Page, off: string[] = []) =>
  // Base UI puts focusable guards around popups on purpose, and popups render outside the landmarks.
  (await new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]").disableRules(off).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`);

for (const [density, row, font] of DENSITIES) {
  test(`${density}: controls have the density's height and font size`, async ({ page }) => {
    await open(page, "button", density);
    for (const id of ["button", "form", "toolbar"]) {
      await show(page, id);
      const sizes = await page.locator(".doc-preview :is(.ab-btn, .ab-input)").evaluateAll((els) => els.map((e) => [e.getBoundingClientRect().height, parseFloat(getComputedStyle(e).fontSize)]));
      expect(sizes.length).toBeGreaterThan(1);
      for (const size of sizes) expect(size, id).toEqual([row, font]);
    }
  });

  test(`${density}: every example is accessible and has 24px targets`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, "button", density);
    for (const { id, demo } of PAGES) {
      if (demo !== undefined) continue;
      await show(page, id);
      expect(await violations(page), id).toEqual([]);
      const small = await page.locator(".doc-preview :is(button, select, a, [role=treeitem], [role=switch], .ab-tree-twisty, .ab-pick label, label.ab-check, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([aria-hidden=true]))").evaluateAll((els) =>
        els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24); }).map((e) => e.outerHTML));
      expect(small, id).toEqual([]);
    }
  });

  test(`${density}: grid, tree and popup rows follow the density`, async ({ page }) => {
    await open(page, "data-grid", density);
    expect(await height(page, ".doc-preview .ab-table-grid thead th")).toBeGreaterThanOrEqual(row);
    expect(await height(page, ".doc-preview .ab-table-grid tbody td")).toBeLessThanOrEqual(row + 1);
    await page.getByRole("button", { name: /Columns/ }).focus();
    await page.keyboard.press("Enter");
    // The same column is listed again under "Pinned to the left".
    const item = page.getByRole("menuitemcheckbox", { name: "Note" }).first();
    expect((await item.boundingBox())!.height).toBe(row); // rendered outside the density container
    expect(await violations(page, ["region"])).toEqual([]);
    await item.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("columnheader", { name: "Note" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Columns/ })).toBeFocused();
    await show(page, "tree");
    expect(await height(page, ".doc-preview [role=treeitem]")).toBe(row);
  });

  for (const [width, high] of [[1280, 720], [390, 640]]) {
    test(`${density} at ${width}: popups follow the density, fit the screen and are accessible`, async ({ page }) => {
      await page.setViewportSize({ width, height: high });
      await open(page, "dialog", density);
      const inView = async (selector: string) => {
        const box = (await page.locator(selector).boundingBox())!;
        expect(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= high, selector).toBe(true);
      };
      const preview = page.locator(".doc-preview");
      for (const [id, button, popup] of [["dialog", "Rename", ".ab-dialog"], ["dialog", "Shut down", ".ab-dialog"], ["drawer", "Show details", ".ab-drawer"], ["command-palette", "Open the palette", ".ab-palette"], ["menu", "Actions", ".ab-popup"]]) {
        await show(page, id);
        const trigger = preview.getByRole("button", { name: button });
        await trigger.click();
        await expect(page.locator(popup)).toHaveAttribute("data-density", density);
        await inView(popup);
        for (const b of await page.locator(`${popup} :is(.ab-btn, .ab-menu-item)`).all()) expect((await b.boundingBox())!.height).toBe(row);
        expect(await violations(page, ["region"]), button).toEqual([]);
        await page.keyboard.press("Escape");
        await expect(page.locator(popup)).toHaveCount(0);
        await expect(trigger).toBeFocused();
      }
      await show(page, "toast");
      await preview.getByRole("button", { name: "Critical" }).click();
      await expect(page.locator(".ab-toast")).toBeVisible();
      await inView(".ab-toast");
      // Urgent toasts are announced by a hidden role="alert" copy, so Base UI hides the visible one from screen readers until it has focus.
      await expect(page.getByRole("alert").filter({ hasText: "Disk is full" })).toBeAttached();
      expect(await violations(page, ["region", "aria-hidden-focus"])).toEqual([]);
    });
  }
}

test("each container can have its own density", async ({ page }) => {
  await open(page, "density");
  for (const [density, row] of DENSITIES) expect(await height(page, `.doc-preview [data-density=${density}] .ab-btn`)).toBe(row);
});

test("density is remembered after a reload", async ({ page }) => {
  await page.goto(`${SITE}#/button`);
  await page.getByLabel("Density", { exact: true }).selectOption("comfortable");
  await page.reload();
  await expect(page.getByLabel("Density", { exact: true })).toHaveValue("comfortable");
  await expect.poll(() => height(page, ".doc-preview .ab-btn")).toBe(32);
});

test("the form works with the keyboard only", async ({ page }) => {
  await open(page, "form");
  const host = page.getByLabel("Hostname");
  await expect(host).toHaveAttribute("aria-invalid", "true");
  await host.focus();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("host-01");
  await expect(host).not.toHaveAttribute("aria-invalid", "true");
  expect(await host.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Environment")).toBeFocused();
  await page.keyboard.press("Tab");
  const box = page.getByRole("checkbox", { name: "Monitor this host" });
  await expect(box).toBeFocused();
  await page.keyboard.press("Space");
  await expect(box).not.toBeChecked();
});

test("grid checkboxes move with the arrow keys", async ({ page }) => {
  await open(page, "data-grid");
  await page.getByLabel("Select host-1", { exact: true }).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  const second = page.getByLabel("Select host-2", { exact: true });
  await expect(second).toBeChecked();
  await page.locator(".doc-preview").getByRole("button", { name: "Restart" }).click();
  await expect(second).not.toBeChecked();
});

test("menu, submenu, toast and command palette work with the keyboard only", async ({ page }) => {
  await open(page, "menu");
  const preview = page.locator(".doc-preview");
  await preview.getByRole("button", { name: "Actions" }).focus();
  await page.keyboard.press("Enter");
  // Wait for focus at each step: keys pressed before the menu is ready are lost.
  await expect(page.getByRole("menuitem", { name: /Refresh/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitemcheckbox")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: /Export/ })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "CSV" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toHaveCount(0);

  await show(page, "toast");
  await preview.getByRole("button", { name: "With a button" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".ab-toast")).toBeVisible();
  await page.keyboard.press("F6");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator(".ab-toast").getByRole("button", { name: "Undo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".ab-toast")).toHaveCount(0);

  await show(page, "command-palette");
  await preview.getByRole("button", { name: "Open the palette" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.type("rman");
  await page.keyboard.press("Enter");
  await expect(preview).toContainText("Ran: Backup");
});

test("data grid: pinned columns line up, stay in place and follow a resize; virtual rows hold their widths", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 800 }); // narrow, so the grid scrolls sideways
  await open(page, "data-grid");
  const grid = page.locator(".doc-preview .ab-grid").first();
  const table = grid.locator("table");
  const scroll = (to: { left?: number; top?: number }) => grid.locator(".ab-scroll").evaluate((el, at) => { el.scrollTo(at); }, to);
  /** Pinned cells of the header and of a body row: where they are, from the edge of the grid. */
  const places = () => grid.locator(".ab-scroll").evaluate((el) => ["thead tr", "tbody tr[data-row]"].map((row) =>
    Array.from(el.querySelector(row)!.querySelectorAll("[data-pin=start]"), (cell) => { const r = cell.getBoundingClientRect(); return [Math.round(r.left - el.getBoundingClientRect().left - el.clientLeft), Math.round(r.width)]; })));
  const linedUp = async (count: number) => {
    for (const row of await places()) {
      expect(row).toHaveLength(count);
      let at = 0;
      for (const [left, width] of row) { expect(Math.abs(left - at)).toBeLessThanOrEqual(1); at += width; }
    }
  };
  await expect(table).toHaveAttribute("data-fixed", "true");

  await page.getByRole("button", { name: /Columns/ }).click();
  await page.getByRole("group", { name: "Pinned to the left" }).getByRole("menuitemcheckbox", { name: "Site" }).click();
  await page.keyboard.press("Escape");
  const edge = grid.getByRole("separator", { name: "Resize Host" });
  await edge.focus();
  for (let i = 0; i < 30; i++) await page.keyboard.press("ArrowRight");
  await scroll({ left: 150 });
  expect(await grid.locator(".ab-scroll").evaluate((el) => el.scrollLeft)).toBeGreaterThan(50);
  await linedUp(3); // the checkbox, Host and Site

  const widths = () => table.locator("thead th").evaluateAll((all) => all.map((th) => (th as HTMLElement).offsetWidth));
  const before = await widths();
  await scroll({ top: 2000, left: 150 });
  await expect(table.locator("tbody tr[data-row]").first()).not.toHaveAttribute("aria-rowindex", "2");
  expect(await widths()).toEqual(before);
  await linedUp(3);

  await edge.dblclick(); // back to the widths of the content, and held again
  await expect(table).toHaveAttribute("data-fixed", "true");
  expect(await widths()).not.toEqual(before);
  await linedUp(3);
});
