import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

for (const route of ["/", "/prototype", "/report"]) {
  test(`axe: no serious or critical violations on ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    await page.waitForTimeout(500);
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
    const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const summary = bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
    expect(summary).toEqual([]);
  });
}

test("reduced motion: hero pins are visible immediately, no scan animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByText(/Scan complete/)).toBeVisible({ timeout: 1500 });
  await expect(page.locator("html.lenis")).toHaveCount(0);
});

test("prototype is fully operable by keyboard", async ({ page }) => {
  await page.goto("/prototype");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Add Green" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab"); // Add Maroon
  await page.keyboard.press("Enter");
  await page.getByRole("radio", { name: /^Size M,/ }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /Add to cart/ }).focus();
  await page.keyboard.press("Enter");
  const cart = page.getByRole("dialog", { name: /Cart/ });
  await expect(cart).toBeVisible();
  // focus is trapped in the open drawer
  for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
  expect(await cart.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(cart).toBeHidden();
});
