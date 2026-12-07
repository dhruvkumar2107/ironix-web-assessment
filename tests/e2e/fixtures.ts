import { test as base, expect, type Page } from "@playwright/test";

/** Fails any test that logs a console error or throws on the page. */
export const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    await use(errors);
    expect(errors, "console errors").toEqual([]);
  },
});
export { expect };

export async function freshPrototype(page: Page, query = "") {
  await page.goto("/prototype" + query);
  await page.evaluate(() => localStorage.clear());
  await page.goto("/prototype" + query);
  await expect(page.getByRole("button", { name: /items, open cart/ })).toBeVisible();
}
