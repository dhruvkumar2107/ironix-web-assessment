import { test, expect } from "./fixtures";

test("guided tour walks every step and doubles as the script", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: /Guided tour/ }).click();
  const tour = page.getByRole("dialog", { name: "A live scan of the real store" });
  await expect(tour).toBeVisible();
  await expect(tour).toContainText("Tour 1 / 9");
  await tour.getByRole("button", { name: /Show presenter script/ }).click();
  await expect(tour).toContainText("I'm Tejas");
  await page.getByRole("button", { name: "Next →" }).click();
  await expect(page.getByRole("dialog", { name: /Five findings/ })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog", { name: /Drag to re-prioritise/ })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("dialog", { name: /Five findings/ })).toBeVisible();
  for (let i = 0; i < 7; i++) await page.getByRole("button", { name: /Next →|Finish/ }).click();
  await expect(page.getByRole("dialog", { name: /Everything in one place/ })).toBeVisible();
  // the spotlighted target is on screen
  const box = await page.locator("[data-tour='submit']").boundingBox();
  expect(box && box.y < 900 && box.y + box.height > 0).toBeTruthy();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("tour starts from the command palette and from ?tour=1, and Esc exits", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Search commands" });
  await expect(async () => {
    // Ctrl+K toggles, and the palette chunk loads on first open: only press while it's closed.
    if (!(await page.locator("#cmdk").isVisible())) await page.keyboard.press("Control+k");
    await expect(search).toBeVisible({ timeout: 1500 });
  }).toPass();
  await search.fill("tour");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "A live scan of the real store" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "A live scan of the real store" })).toHaveCount(0);
  await page.goto("/?tour=1");
  await expect(page.getByRole("dialog", { name: "A live scan of the real store" })).toBeVisible();
});
