// Screens stay tidy: same edges, nothing spilling out of its box, no half-empty screen.
import AxeBuilder from "@axe-core/playwright";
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

for (const path of ["/#settings", "/#login", `${DOCS}/#/introduction`, `${DOCS}/#/ai`]) {
  test.describe("phone header", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    test(`is one row, with the preferences at the right edge: ${path}`, async ({ page }) => {
      await page.goto(path);
      const header = await box(page.locator(".ab-header"));
      expect(header.height).toBeLessThanOrEqual(48);
      const boxes = await Promise.all((await page.locator(".ab-header :is(button, .ab-pref)").all()).map(box));
      expect(boxes.every((b) => b.y >= header.y && b.y + b.height <= header.y + header.height + 0.5)).toBe(true);
      expect(header.x + header.width - Math.max(...boxes.map((b) => b.x + b.width))).toBeCloseTo(0, 0);
    });
  });
}

test("a short laptop screen shows several sessions and whole statements", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const rows = page.getByRole("group", { name: "Sessions, table" }).locator("tbody tr");
  await expect(rows.first()).toBeVisible();
  const floor = (await box(page.locator(".ab-statusbar"))).y;
  expect((await Promise.all((await rows.all()).slice(0, 5).map(bottom))).every((y) => y <= floor)).toBe(true);
  expect(await page.locator(".console-sql td.ab-cut").evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).length)).toBe(0);
});

test("the console's lists reach the bottom of their panels on a full HD screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  for (const name of ["Top SQL", "Wait events", "Alerts"]) {
    const list = page.getByRole("group", { name: `${name}, table` });
    expect(await bottom(list.locator("table")), name).toBeGreaterThanOrEqual((await bottom(list)) - 1);
  }
});

test("a laptop screen needs no page scroll, and a red figure opens what is behind it", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  expect(await page.locator("main").evaluate((e) => e.scrollHeight - e.clientHeight)).toBe(0);
  await page.getByRole("button", { name: "Alerts, critical" }).click();
  await expect(page.getByRole("group", { name: "Alerts, table" })).toBeVisible();
  await page.getByRole("button", { name: "Blocked" }).click();
  await expect(page.getByRole("group", { name: "Lock waits, table" })).toBeVisible();
});

test("docs text is centred on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${DOCS}/#/button`);
  const main = await box(page.locator(".doc-main"));
  const article = await box(page.locator(".doc"));
  expect(Math.abs((article.x - main.x) - (main.x + main.width - article.x - article.width))).toBeLessThanOrEqual(16);
});

test("trees beside each other end on the same line, and their rows stay inside", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${DOCS}/#/tree`);
  const trees = page.locator(".doc-preview figure");
  await expect(trees).toHaveCount(4);
  expect(await bottom(trees.nth(0))).toBeCloseTo(await bottom(trees.nth(1)), 0);
  expect(await bottom(trees.nth(2))).toBeCloseTo(await bottom(trees.nth(3)), 0);
  expect(await page.locator(".doc-preview .ab-tree-rows").evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).length)).toBe(0);
});

test("the groups of key figures share one row and one height on a laptop", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const groups = page.locator(".ab-stat-group");
  await expect(groups).toHaveCount(4);
  const boxes = await Promise.all((await groups.all()).map(box));
  expect(new Set(boxes.map((b) => `${Math.round(b.y)}:${Math.round(b.height)}`)).size).toBe(1);
});

test("every look of the key figures stays inside its box", async ({ page }) => {
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${DOCS}/#/stat-strip`);
    await expect(page.locator(".doc-preview .ab-stats")).toHaveCount(4);
    expect(await page.locator(".doc-preview .ab-stats, .doc-preview .ab-stat").evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent)), `${width}`).toEqual([]);
  }
});

test("key figures scroll away with the content", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 500 });
  await page.goto("/");
  const stats = page.locator(".ab-main > .ab-stats");
  const before = (await box(stats)).y;
  await page.locator(".ab-main").evaluate((e) => e.scrollBy(0, 60));
  expect(before - (await box(stats)).y).toBeCloseTo(60, 0);
});

test("the name of an open submenu stays readable", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Menu/ }).click();
  const demo = page.getByRole("menuitem", { name: "Demo", exact: true });
  await demo.click();
  await expect(page.getByRole("menuitem", { name: "Settings screen" })).toBeVisible();
  await expect(demo).not.toHaveCSS("color", "rgb(255, 255, 255)");
});

for (const screen of ["list", "form", "dashboard-2", "dashboard-2/logs", "dashboard-2/files", "dashboard-3", "dashboard-3/orders"]) {
  test(`the ${screen} sample is accessible and does not scroll sideways`, async ({ page }) => {
    for (const width of [390, 1366, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/#${screen}`);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`), `${width}`).toEqual([]);
    }
  });
}

test("the list adds, opens and removes a server", async ({ page }) => {
  await page.goto("/#list");
  await page.getByRole("button", { name: "Add server" }).click();
  await page.getByLabel("Name").fill("web-999");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "web-999", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "web-999", exact: true })).toContainText("Planned");
  await page.keyboard.press("Escape");
  await page.getByRole("row", { name: /web-999/ }).getByRole("checkbox").check();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("button", { name: "web-999", exact: true })).toHaveCount(0);
});

test("the form says what is missing, and the files and logs follow a choice", async ({ page }) => {
  await page.goto("/#form");
  await page.getByRole("button", { name: "Create database" }).click();
  await expect(page.getByRole("alert")).toHaveText("2 fields need attention");
  await page.goto("/#dashboard-2/files");
  await page.getByRole("treeitem", { name: "infra" }).click();
  await expect(page.getByRole("button", { name: "runbook.md" })).toBeVisible();
  await page.goto("/#dashboard-2/logs");
  await page.getByRole("button", { name: "ERROR", exact: true }).click();
  await expect(page.locator(".ab-object")).not.toContainText("600 of 600");
});

test("the server table pages, searches, fails and recovers", async ({ page }) => {
  await page.goto("/#dashboard-3/orders");
  const count = page.locator(".ab-grid-end [role=status]");
  await expect(count).toHaveText("0 selected, 100,000 rows");
  await page.getByRole("button", { name: "Last page" }).click();
  await expect(page.getByRole("cell", { name: "ORD-000001", exact: true })).toBeVisible();
  await page.getByLabel("Filter Orders").fill("ORD-000123");
  await expect(count).toHaveText("0 selected, 1 rows");
  await page.getByLabel("Fail the next request").check();
  await page.getByLabel("Filter Orders").fill("");
  await expect(page.getByRole("alert")).toContainText("The server did not answer");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(count).toHaveText("0 selected, 100,000 rows");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("key figures are not cut off", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  await expect(page.locator(".ab-stat dt").first()).toBeVisible();
  expect(await page.locator(".ab-stat dt").evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent))).toEqual([]);
});

test("the new controls on the samples change what is shown", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28));
  await page.goto("/#dashboard-3/orders");
  const count = page.locator(".ab-grid-end [role=status]");
  await expect(count).toHaveText("0 selected, 100,000 rows");
  await page.getByRole("button", { name: /^Period/ }).click();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(count).not.toHaveText("0 selected, 100,000 rows");
  await page.goto("/#dashboard-2");
  await page.getByRole("textbox", { name: "Message" }).fill("Space is free again");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log").getByText("Space is free again")).toBeInViewport();
  await page.getByRole("button", { name: "Resolve" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Resolve" }).click();
  await expect(page.locator(".ab-object")).toContainText("RESOLVED");
});

test("the sidebar menus of the dashboards change the view", async ({ page }) => {
  await page.goto("/#dashboard-2");
  await page.getByRole("treeitem", { name: "Files" }).click();
  await expect(page.locator("h1")).toHaveText("Shared drive");
  await page.goto("/#dashboard-3");
  await page.getByRole("navigation", { name: "Sales" }).getByRole("link", { name: "Orders" }).click();
  await expect(page.locator("h1")).toHaveText("Orders");
  await page.getByRole("button", { name: "Hide menu" }).click();
  await expect(page.getByRole("navigation", { name: "Sales" })).toHaveCount(0);
});

test("settings groups fill the width in two columns on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/#settings");
  const groups = await box(page.locator(".ab-settings-groups"));
  const second = await box(page.locator(".ab-settings-groups > section").nth(1));
  expect(Math.abs(second.x + second.width - groups.x - groups.width)).toBeLessThanOrEqual(1);
});

test("the sales panels leave no empty cell and no list has a double border", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/#dashboard-3");
  const grid = await box(page.locator(".sales-grid"));
  const last = await box(page.locator(".sales-grid > :last-child"));
  expect(Math.abs(last.width - grid.width)).toBeLessThanOrEqual(1);
  await expect(page.locator(".ab-frame > .ab-items")).toHaveCSS("border-top-width", "0px");
  // The numbers beside the pie are not cut off.
  expect(await bottom(page.locator(".ab-pie"))).toBeLessThanOrEqual(await bottom(page.locator(".ab-frame", { has: page.locator(".ab-pie") })));
});

test("the docs menu shows the page that is open, and the search field does not move", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const at: number[] = [];
  for (const [id, name] of [["tree", "Tree"], ["questionnaire", "Questionnaire"], ["toggle", "Toggle and button group"]]) {
    await page.goto(`${DOCS}/#/${id}`);
    await expect(page.locator(".doc-side").getByRole("treeitem", { name, exact: true })).toBeInViewport({ ratio: 0.9 });
    at.push((await box(page.locator(".ab-header .ab-search"))).x);
  }
  expect(new Set(at).size).toBe(1);
});

test("right to left, the lines of a tree stay inside it", async ({ page }) => {
  await page.goto(`${DOCS}/#/tree`);
  await page.evaluate(() => { document.documentElement.dir = "rtl"; });
  const outside = await page.locator(".doc-preview .ab-tree-guides > [data-line]").evaluateAll((cells) => cells.filter((c) => parseFloat(getComputedStyle(c, "::before").right) !== 12).length);
  expect(outside).toBe(0);
});

// Text keeps to a few sizes. 16 is a phone's field, 9 the mark inside a status dot.
for (const [name, width, allowed] of [["phone", 390, [9, 13, 14, 16, 17]], ["desktop", 1366, [9, 11, 12, 15]]] as const) {
  test.describe(`text sizes, ${name}`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: name === "phone", isMobile: name === "phone" });
    for (const screen of ["login", "settings", "list", "form"]) {
      test(screen, async ({ page }) => {
        await page.goto(`/#${screen}`);
        await expect(page.locator(".ab-shell")).toBeVisible();
        const odd = await page.locator("body *:visible").evaluateAll((all, ok) => all
          .filter((e) => e.matches("input:not([type=checkbox], [type=radio], [aria-hidden]), select, textarea") || (!e.closest("svg, option") && Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim())))
          .map((e) => [parseFloat(getComputedStyle(e).fontSize), e.outerHTML.slice(0, 80)] as const)
          .filter(([size]) => !ok.includes(size)), allowed as readonly number[]);
        expect(odd).toEqual([]);
      });
    }
  });
}

// A focus ring never crosses a part joined to the focused one, and no box cuts it off.
for (const id of ["combobox", "number-field", "input-group", "toggle", "menubar", "sidebar"]) {
  test(`focus rings stay tidy: ${id}`, async ({ page }) => {
    await page.goto(`${DOCS}/#/${id}`);
    await expect(page.locator(".doc-preview")).toBeVisible();
    await page.keyboard.press("Tab"); // Focus set by script now counts as keyboard focus.
    const bad = await page.locator(".doc-preview").evaluate((preview) => {
      const out: string[] = [];
      for (const el of Array.from(preview.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href]"))) {
        el.focus();
        if (document.activeElement !== el) continue;
        let ringed: HTMLElement | null = el;
        while (ringed && ringed !== preview && getComputedStyle(ringed).outlineStyle === "none") ringed = ringed.parentElement;
        if (!ringed || ringed === preview) continue;
        const style = getComputedStyle(ringed);
        const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        if (reach <= 0) continue;
        const r = ringed.getBoundingClientRect();
        for (const other of Array.from(ringed.parentElement!.children)) {
          const q = other.getBoundingClientRect();
          if (other !== ringed && q.width > 1 && parseFloat(getComputedStyle(other).borderTopWidth) && Math.max(q.left - r.right, r.left - q.right, q.top - r.bottom, r.top - q.bottom) <= 0.5) out.push(`crosses: ${ringed.outerHTML.slice(0, 80)}`);
        }
        for (let box = ringed.parentElement; box && box !== preview; box = box.parentElement) {
          if (getComputedStyle(box).overflow === "visible") continue;
          const q = box.getBoundingClientRect();
          if (r.left - reach < q.left - 0.5 || r.top - reach < q.top - 0.5 || r.right + reach > q.right + 0.5 || r.bottom + reach > q.bottom + 0.5) out.push(`cut off: ${ringed.outerHTML.slice(0, 80)}`);
          break;
        }
      }
      return out;
    });
    expect(bad).toEqual([]);
  });
}
