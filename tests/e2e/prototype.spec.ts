import { test, expect, freshPrototype } from "./fixtures";

// force: colour buttons are aria-disabled (but still clickable, to explain why) once 3 are picked
const pick = (page: import("@playwright/test").Page, c: string) => page.getByRole("button", { name: `Add ${c}` }).click({ force: true });
const size = (page: import("@playwright/test").Page, s: string) => page.getByRole("radio", { name: new RegExp(`^Size ${s},`) }).click();

test.describe("pack builder prototype", () => {
  test("empty cart state", async ({ page }) => {
    await freshPrototype(page);
    await page.getByRole("button", { name: /Cart 0 items/ }).click();
    const cart = page.getByRole("dialog", { name: /Cart/ });
    await expect(cart).toContainText("Your cart is empty");
    await page.keyboard.press("Escape");
    await expect(cart).toBeHidden();
  });

  test("happy path: two colours resolve to the real combo and add to cart", async ({ page }) => {
    await freshPrototype(page);
    await pick(page, "Maroon");
    await pick(page, "Green");
    await expect(page.getByText("ribbed-vest-combo-green-maroon")).toBeVisible();
    await size(page, "L");
    await expect(page.getByText("₹1,799").first()).toBeVisible();
    await page.getByRole("button", { name: /Add to cart/ }).click();
    const cart = page.getByRole("dialog", { name: /Cart/ });
    await expect(cart).toContainText("The Keeper Combo");
    await expect(cart).toContainText("₹1,799");
    await cart.getByRole("button", { name: /Checkout \(demo\)/ }).click();
    await expect(cart).toContainText("POST /cart/add.js");
  });

  test("no results: a repeated-colour trio offers alternatives and a split", async ({ page }) => {
    await freshPrototype(page);
    await pick(page, "Black");
    await pick(page, "Black");
    await pick(page, "Green");
    await expect(page.getByText("No matching product")).toBeVisible();
    await pick(page, "White"); // 4th pick is blocked
    await expect(page.getByText(/holds up to 3 tanks/)).toBeVisible();
    await page.getByRole("button", { name: /Black ×2 combo \+ Green single/ }).click();
    await expect(page.getByText(/Pick a size first/)).toBeVisible();
    await size(page, "M");
    await page.getByRole("button", { name: /Black ×2 combo \+ Green single/ }).click();
    await expect(page.getByRole("dialog", { name: /Cart/ })).toContainText("₹3,048");
  });

  test("out of stock: sold-out size shows alternatives that work", async ({ page }) => {
    await freshPrototype(page);
    await pick(page, "White");
    await pick(page, "White");
    await size(page, "XL");
    await expect(page.getByText(/Size XL is sold out/)).toBeVisible();
    await expect(page.getByRole("button", { name: /Add to cart/ })).toHaveCount(0);
    await page.getByRole("button", { name: /Size S.*Same pack, in stock/ }).click();
    await expect(page.getByRole("radio", { name: /^Size S,/ })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("button", { name: /Add to cart/ })).toBeVisible();
  });

  test("quantity limits are enforced in builder and cart", async ({ page }) => {
    await freshPrototype(page);
    await pick(page, "Maroon");
    await pick(page, "Maroon");
    await size(page, "S"); // sample stock = 1
    await expect(page.getByText(/only 1 left/)).toBeVisible();
    await page.getByRole("button", { name: "Increase quantity" }).click();
    await expect(page.getByText(/Max 1 of this pack per order/)).toBeVisible();
    await page.getByRole("button", { name: /Add to cart/ }).click();
    const cart = page.getByRole("dialog", { name: /Cart/ });
    await expect(cart.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    await cart.getByRole("textbox", { name: "Quantity" }).fill("9");
    await expect(cart.getByRole("textbox", { name: "Quantity" })).toHaveValue("1");
    await cart.getByRole("button", { name: "Close cart" }).click();
    await page.getByRole("button", { name: /Add to cart/ }).click();
    await expect(page.getByText(/Limit reached/)).toBeVisible();
    // default limit is 5
    if (await page.getByRole("button", { name: "Close cart" }).isVisible()) await page.getByRole("button", { name: "Close cart" }).click();
    await page.getByRole("button", { name: "Start over" }).click();
    await pick(page, "Black");
    await size(page, "M");
    for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Increase quantity" }).click();
    await expect(page.getByLabel("Quantity 5")).toBeVisible();
  });

  test("invalid input in the fit finder, then a recommendation", async ({ page }) => {
    await freshPrototype(page);
    await page.getByRole("button", { name: /Not sure\? Find my size/ }).click();
    const chest = page.getByLabel(/Chest, measured/);
    await page.getByRole("button", { name: "Find my size" }).click();
    await expect(page.getByText("Enter your chest measurement.")).toBeVisible();
    await chest.fill("abc");
    await page.getByRole("button", { name: "Find my size" }).click();
    await expect(page.getByText(/Use numbers only/)).toBeVisible();
    await expect(chest).toHaveAttribute("aria-invalid", "true");
    await chest.fill("99");
    await page.getByRole("button", { name: "Find my size" }).click();
    await expect(page.getByText(/Did you mean cm/)).toBeVisible();
    await page.getByRole("radio", { name: "cm" }).click();
    await page.getByRole("button", { name: "Find my size" }).click(); // 99cm = 39in -> M
    await expect(page.getByRole("img", { name: /M, \d+% match/ })).toBeVisible();
    await page.getByText("Relaxed").click();
    await page.getByRole("button", { name: "Find my size" }).click();
    await page.getByRole("button", { name: "Why L?" }).click();
    await expect(page.getByText(/size up by one/).first()).toBeVisible();
    await page.getByRole("button", { name: "Use L" }).click();
    await expect(page.getByRole("radio", { name: /^Size L,/ })).toHaveAttribute("aria-checked", "true");
  });

  test("refresh persistence, and corrupted storage is dropped safely", async ({ page }) => {
    await freshPrototype(page);
    await pick(page, "Green");
    await size(page, "M");
    await page.getByRole("button", { name: /Add to cart/ }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: /Cart 1 items/ })).toBeVisible();
    await page.evaluate(() => localStorage.setItem("ironix-pack-cart-v1", '{"state":{"lines":[{"id":"x","handle":"nope","qty":-3}, 42]},"version":1}'));
    await page.reload();
    await expect(page.getByRole("button", { name: /Cart 0 items/ })).toBeVisible();
    await page.evaluate(() => localStorage.setItem("ironix-pack-cart-v1", "{not json"));
    await page.reload();
    await expect(page.getByRole("button", { name: /Cart 0 items/ })).toBeVisible();
  });

  test("shareable URL restores state, syncs, and cleans bad params", async ({ page }) => {
    await freshPrototype(page, "?c=green.maroon&s=L");
    await expect(page.getByText("ribbed-vest-combo-green-maroon")).toBeVisible();
    await expect(page.getByRole("radio", { name: /^Size L,/ })).toHaveAttribute("aria-checked", "true");
    await pick(page, "Black");
    await expect(page).toHaveURL(/c=green\.maroon\.black&s=L/);
    await page.goto("/prototype?c=green.purple&s=XXL");
    await expect(page.getByText(/Shared link fixed/)).toContainText("purple");
    await expect(page.getByRole("button", { name: /Remove Green from slot 1/ })).toBeVisible();
  });

  test("embedded builder works inside the portal", async ({ page }) => {
    await page.goto("/#prototype");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const frame = page.locator("#prototype");
    await frame.getByRole("button", { name: "Add Black" }).click();
    await frame.getByRole("radio", { name: /^Size M,/ }).click();
    await frame.getByRole("button", { name: /Add to cart/ }).click();
    await expect(frame.getByRole("dialog", { name: /Cart/ })).toContainText("The Keeper");
  });
});

test("AI comparison toggles between today and after on a phone", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone layout only");
  await page.goto("/#ai");
  const ai = page.locator("#ai");
  const today = ai.getByRole("button", { name: "Today" }).first();
  const after = ai.getByRole("button", { name: "After the plan" }).first();
  await expect(today).toHaveAttribute("aria-pressed", "true");
  const panel = ai.locator("[aria-live=polite]").first();
  await expect(panel.getByText("IRONIX | Premium Streetwear & Gym Wear India")).toBeVisible();
  await after.click();
  await expect(after).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByText("Men's Ribbed Vests & Gym Tanks | IRONIX India")).toBeVisible();
  await expect(panel.getByText("IRONIX | Premium Streetwear & Gym Wear India")).toHaveCount(0);
});
