import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

const violations = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`);
const smallTargets = (page: Page) => page.locator("button, select, a, [role=switch], label.ab-check, input:not([type=checkbox]):not([type=hidden]):not([aria-hidden=true])").evaluateAll((els) =>
  els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24); }).map((e) => e.outerHTML));
const fitsWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
/** axe does not look at text inside a chart, so compare its color with the theme's. */
const strayChartText = (page: Page) => page.locator(".ab-plot text:not(.ab-limit)").evaluateAll((els) => els.filter((e) => {
  const probe = e.closest(".ab-plot")!.appendChild(document.createElement("i"));
  probe.style.color = "var(--ab-muted)";
  const want = getComputedStyle(probe).color;
  probe.remove();
  return getComputedStyle(e).fill !== want;
}).map((e) => e.textContent));

for (const theme of ["light", "dark"]) {
  for (const density of ["ultra", "compact", "comfortable"]) {
    for (const width of [1366, 390]) {
      test(`${theme} ${density} at ${width}: sign-in and settings are accessible, fit and have 24px targets`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await page.addInitScript(([t, d]) => { localStorage.setItem("ab-theme", t); localStorage.setItem("ab-console-density", d); }, [theme, density]);
        for (const hash of ["#login", "#settings"]) {
          await page.goto(`/${hash}`);
          await page.reload();
          await expect(page.getByLabel("Theme", { exact: true })).toHaveValue(theme);
          expect(await violations(page)).toEqual([]);
          expect(await smallTargets(page)).toEqual([]);
          expect(await fitsWidth(page)).toBe(true);
          // No box cuts off its own content.
          expect(await page.locator(".ab-frame").evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).length)).toBe(0);
        }
      });
    }
  }
}

test("dark theme: the console and every component page are accessible", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => localStorage.setItem("ab-theme", "dark"));
  await page.goto("/");
  await expect(page.locator(".ab-root")).toHaveCSS("background-color", "rgb(14, 18, 26)");
  expect(await violations(page)).toEqual([]);
  expect(await strayChartText(page)).toEqual([]);
  await page.goto("/#components");
  for (const name of ["Buttons", "Form fields", "Badges", "Density scope", "Tailwind", "Data grid", "Tree", "Navigation", "Charts", "Overlays"]) {
    await page.locator("aside").getByRole("button", { name, exact: true }).click();
    expect(await violations(page), name).toEqual([]);
    if (name === "Charts") {
      expect(await page.locator(".ab-plot text").count()).toBeGreaterThan(20);
      expect(await strayChartText(page)).toEqual([]);
    }
  }
});

test("popups take the theme, and it follows the operating system on request", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const root = page.locator(".ab-root");
  await expect(root).toHaveCSS("background-color", "rgb(238, 241, 245)");
  await page.getByLabel("Theme", { exact: true }).selectOption("dark");
  await page.getByRole("button", { name: /^Actions/ }).click();
  await expect(page.locator(".ab-popup")).toHaveCSS("background-color", "rgb(23, 29, 40)");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await expect(page.locator(".ab-palette")).toHaveCSS("background-color", "rgb(23, 29, 40)");
  await page.keyboard.press("Escape");
  await page.getByLabel("Theme", { exact: true }).selectOption("system");
  await expect(root).toHaveCSS("background-color", "rgb(238, 241, 245)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveCSS("background-color", "rgb(14, 18, 26)");
  await page.reload();
  await expect(page.getByLabel("Theme", { exact: true })).toHaveValue("system");
});

test("signing in works with the keyboard and shows what is wrong", async ({ page }) => {
  await page.goto("/#login");
  await page.getByLabel("User name").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Enter your user name")).toBeVisible();
  await expect(page.getByLabel("User name")).toBeFocused();
  await page.keyboard.type("dba");
  await page.keyboard.press("Tab");
  await page.keyboard.type("wrong");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Wrong user name or password");
  await page.getByLabel("Password").fill("right");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: /^Actions/ })).toBeVisible();
});

test("settings can be changed, checked, discarded and saved", async ({ page }) => {
  await page.goto("/#settings");
  const save = page.getByRole("button", { name: "Save", exact: true });
  await expect(save).toBeDisabled();
  const auto = page.getByRole("switch", { name: "Update automatically" });
  await auto.focus();
  await page.keyboard.press("Space");
  await expect(auto).not.toBeChecked();
  await expect(page.getByRole("status")).toHaveText("1 unsaved change");
  await page.getByLabel("Update every, seconds").fill("2");
  await expect(page.getByText("Enter a number from 5 to 600")).toBeVisible();
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(auto).toBeChecked();
  await page.getByRole("button", { name: "Alerts" }).click();
  await page.getByRole("switch", { name: "Quiet at night" }).click();
  await save.click();
  await expect(page.getByRole("status").first()).toHaveText("All changes saved");
  await expect(page.locator(".ab-toast")).toContainText("Settings saved");
});
