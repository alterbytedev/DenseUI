import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the kit works in a fresh Next.js app", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  await page.goto("/");

  for (const [density, row] of [["ultra", 24], ["compact", 28], ["comfortable", 32]] as const) {
    await page.getByLabel("Density", { exact: true }).selectOption(density);
    const heights = await page.locator(".ab-btn, .ab-input, [data-testid=utility]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(heights).toEqual(Array(7).fill(row));
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  }

  // Kit styles beat Tailwind's reset, utilities beat the kit.
  await expect(page.getByRole("button", { name: "Start" })).toHaveCSS("background-color", "rgb(29, 95, 176)");
  await expect(page.getByRole("button", { name: "Wide" })).toHaveCSS("padding-left", "24px");

  // Reload with a saved density that differs from the server's: no hydration error.
  await page.reload();
  await expect(page.getByLabel("Density", { exact: true })).toHaveValue("comfortable");
  await expect.poll(async () => (await page.getByRole("button", { name: "Start" }).boundingBox())?.height).toBe(32);
  expect(problems).toEqual([]);
});
