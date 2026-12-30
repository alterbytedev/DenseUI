// The parts that open or move: tried on the live examples of the docs, on a desktop and a phone.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SITE = "http://localhost:4174/";
let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") problems.push(m.text()); });
});
test.afterEach(() => expect(problems).toEqual([]));

// An open list hides the rest of the page from screen readers on purpose, which axe also reports as a missing heading.
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]").disableRules(["region", "aria-hidden-focus", "page-has-heading-one"]).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`);

for (const [width, height] of [[1366, 768], [390, 740]]) {
  test(`popups fit the screen and are accessible at ${width}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    await page.goto(SITE);
    const preview = page.locator(".doc-preview");
    const cases = [
      ["date-picker", /^Start date/, ".ab-picker-popup"], ["date-picker", /^Period/, ".ab-picker-popup"],
      ["select", "Role", ".ab-listbox"], ["combobox", "Show Host", ".ab-listbox"],
      ["popover", "Set limit", ".ab-popover"], ["menubar", "File", ".ab-popup"], ["navigation-menu", "Databases", ".ab-popup"],
    ] as const;
    for (const [id, name, popup] of cases) {
      await page.evaluate((hash) => { location.hash = hash; }, `/${id}`);
      const role = id === "select" ? "combobox" : id === "menubar" ? "menuitem" : "button";
      const trigger = preview.getByRole(role, { name });
      await trigger.click();
      const open = page.locator(popup);
      await expect(open).toBeVisible();
      await expect(open).toHaveAttribute("data-density", "ultra");
      await expect.poll(async () => {
        const b = (await open.boundingBox())!;
        return b.x >= 0 && b.y >= 0 && b.x + b.width <= width + 0.5 && b.y + b.height <= height + 0.5;
      }, { message: `${id} ${name} is off the screen` }).toBe(true);
      expect(await violations(page), `${id} ${name}`).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(open).toBeHidden();
    }
  });
}

test("a date and a range are picked and shown", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 15));
  await page.goto(`${SITE}#/date-picker`);
  const preview = page.locator(".doc-preview");
  await preview.getByRole("button", { name: /^Start date/ }).click();
  await page.getByRole("button", { name: /^10 December 2026/ }).click();
  await expect(preview.getByRole("button", { name: "Start date: 10 Dec 2026" })).toBeFocused();
  await preview.getByRole("button", { name: /^Period/ }).click();
  await page.getByRole("button", { name: "Last 7 days" }).click();
  await expect(preview.getByRole("button", { name: "Period: 09 Dec 2026 – 15 Dec 2026" })).toBeVisible();
  // A click on a finished range starts a new one; the second click ends it, in either order.
  await preview.getByRole("button", { name: /^Period/ }).click();
  await page.getByRole("button", { name: /^20 December 2026/ }).first().click();
  await expect(page.getByRole("button", { name: "Done" })).toBeDisabled();
  await page.getByRole("button", { name: /^3 December 2026/ }).first().click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(preview.getByRole("button", { name: "Period: 03 Dec 2026 – 20 Dec 2026" })).toBeVisible();
});

test("lists, codes and chips work with the keyboard", async ({ page }) => {
  await page.goto(`${SITE}#/combobox`);
  const host = page.getByRole("combobox", { name: "Host", exact: true });
  await host.fill("que");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(host).toHaveValue("queue-01");
  await page.getByRole("button", { name: "Remove web-01" }).click();
  await expect(page.getByRole("button", { name: "Remove web-01" })).toHaveCount(0);
  await page.evaluate(() => { location.hash = "/input-otp"; });
  await page.getByRole("textbox", { name: "Sign-in code, character 1 of 6" }).click();
  await page.keyboard.type("123456");
  await expect(page.locator(".doc-preview [role=status]")).toHaveText("Checking 123456");
});

test("a context menu, panes, a chat and a questionnaire do their work", async ({ page }) => {
  await page.goto(`${SITE}#/context-menu`);
  await page.getByRole("group", { name: "Host db-01" }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Restart" }).click();
  await expect(page.locator(".doc-preview [role=status]")).toHaveText("Restarted");

  await page.evaluate(() => { location.hash = "/resizable"; });
  const bar = page.getByRole("separator", { name: "Width of the list" });
  await bar.focus();
  await page.keyboard.press("ArrowRight");
  await expect(bar).toHaveAttribute("aria-valuenow", "35");

  await page.evaluate(() => { location.hash = "/chat"; });
  await page.getByRole("textbox", { name: "Message" }).fill("Restarting it");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log").getByText("Restarting it")).toBeInViewport();

  await page.evaluate(() => { location.hash = "/questionnaire"; });
  const ask = page.getByRole("form", { name: "Report a problem" });
  await ask.getByRole("button", { name: "Next" }).click();
  await expect(ask.getByRole("alert")).toHaveText("Pick an answer.");
  await ask.getByRole("radio", { name: "Testing" }).check();
  await ask.getByRole("button", { name: "Next" }).click();
  await ask.getByRole("checkbox", { name: "Slow" }).check();
  await ask.getByRole("button", { name: "Next" }).click();
  await ask.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator(".doc-preview [role=status]")).toHaveText('Sent: {"env":["test"],"symptom":["slow"]}');
});
