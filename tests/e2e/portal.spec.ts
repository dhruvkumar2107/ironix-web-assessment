import { test, expect } from "./fixtures";

test.describe("portal", () => {
  test("every route loads with a single h1 and no console errors", async ({ page, errors }) => {
    for (const r of ["/", "/prototype", "/report"]) {
      const res = await page.goto(r);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
    }
    const nf = await page.goto("/does-not-exist");
    expect(nf?.status()).toBe(404);
    errors.length = 0; // the 404 document logs a resource error by design
  });

  test("hero scan pins open the matching finding", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByText(/Scan complete/)).toBeVisible();
    await page.getByRole("button", { name: /Black Friday Drop.*Open finding A3/ }).click();
    await expect(page.getByRole("tab", { name: /expired promo/ })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#audit").getByRole("tabpanel")).toContainText("Black Friday Drop");
  });

  test("audit tabs work by mouse and keyboard", async ({ page }) => {
    await page.goto("/#audit");
    const tabs = page.locator("#audit").getByRole("tab");
    await tabs.nth(1).click();
    await expect(page.locator("#audit").getByRole("tabpanel")).toContainText("men&#39;s");
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(2)).toBeFocused();
    await page.keyboard.press("End");
    await expect(tabs.nth(4)).toHaveAttribute("aria-selected", "true");
    // every finding links to real ironix.in URLs
    for (let i = 0; i < 5; i++) {
      await tabs.nth(i).click();
      const links = page.locator("#audit").getByRole("tabpanel").locator('a[href^="https://ironix.in"]');
      expect(await links.count()).toBeGreaterThan(0);
    }
  });

  test("command palette: open, filter, empty state, run, close", async ({ page }) => {
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: /Jump to/ });
    // The shortcut listener attaches on hydration; retry until it is live.
    await expect(async () => {
      // Ctrl+K toggles, and the palette chunk loads on first open: only press while it's closed.
      if (!(await page.locator("#cmdk").isVisible())) await page.keyboard.press("Control+k");
      await expect(dialog).toBeVisible({ timeout: 1500 });
    }).toPass();
    await page.keyboard.type("zzzz");
    await expect(dialog).toContainText("Nothing matches");
    await page.getByRole("combobox", { name: "Search commands" }).fill("A4");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("tab", { name: /schema/ })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("button", { name: /Jump to/ }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("matrix re-ranks the roadmap by keyboard, and reset restores it", async ({ page }) => {
    await page.goto("/#matrix");
    const roadmap = page.getByRole("list", { name: /Roadmap tasks/ });
    const first = roadmap.locator("li").first();
    await expect(first).toContainText("Permanent homepage H1");
    const t8 = page.getByRole("button", { name: /^T8:/ });
    await t8.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowUp"); // impact 2 -> 5
    await expect(t8).toHaveAccessibleName(/Impact 5, effort 1, Quick win/);
    await expect(roadmap.locator("li").first()).toContainText("Alt text on the hero image");
    await page.getByRole("button", { name: "Reset to my estimates" }).click();
    await expect(first).toContainText("Permanent homepage H1");
  });

  test("matrix drag moves a task", async ({ page }) => {
    await page.goto("/#matrix");
    const t5 = page.getByRole("button", { name: /^T5:/ });
    await t5.scrollIntoViewIfNeeded();
    const box = (await t5.boundingBox())!;
    const plot = (await page.locator(".aspect-\\[4\\/5\\]").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(plot.x + plot.width * 0.1, plot.y + plot.height * 0.1, { steps: 8 });
    await page.mouse.up();
    await expect(t5).toHaveAccessibleName(/effort 1/);
  });

  test("before/after comparisons and proof tabs", async ({ page }) => {
    await page.goto("/#ai");
    // Desktop: both states side by side, no toggle needed.
    const sideBySide = page.locator("#ai [data-compare=side]").first();
    await expect(sideBySide.getByText("IRONIX | Premium Streetwear & Gym Wear India")).toBeVisible();
    await expect(sideBySide.getByText("Men's Ribbed Vests & Gym Tanks | IRONIX India")).toBeVisible();
    await page.goto("/#proof");
    const proof = page.locator("#proof");
    await proof.getByRole("tab", { name: "Verify it" }).click();
    await expect(proof.getByRole("tabpanel")).toContainText("Rich Results Test");
    await proof.getByRole("tab", { name: /sameAs/ }).click();
    await expect(proof.getByRole("tabpanel")).toContainText("instagram.com/ironixindia");
  });

  test("JSON-LD generator validates input live", async ({ page }) => {
    await page.goto("/#proof");
    const checks = page.locator("text=/\\d+ errors/");
    await expect(checks).toHaveText(/^0 errors/);
    await page.getByLabel("rating (1–5)").fill("5");
    await expect(page.getByText(/Rating without reviews is misleading/)).toBeVisible();
    await page.getByLabel("review count").fill("12");
    await page.getByLabel("rating (1–5)").fill("4.6");
    await expect(page.locator("pre").filter({ hasText: "AggregateRating" })).toBeVisible();
    await page.getByLabel("name", { exact: true }).fill("");
    await expect(page.getByText(/Required: product name is empty/)).toBeVisible();
    await page.getByLabel("image URL").fill("http://insecure.example/x.jpg");
    await expect(page.getByText(/absolute https/)).toBeVisible();
    await page.getByLabel("gtin (optional)").fill("12ab");
    await expect(page.getByText(/GTIN must be 8, 12, 13 or 14 digits/)).toBeVisible();
    await page.getByRole("button", { name: /Reset to The Keeper/ }).click();
    await expect(checks).toHaveText(/^0 errors/);
  });

  test("report fits on exactly three A4 pages", async ({ page }) => {
    await page.goto("/report");
    await expect(page.locator(".report-page")).toHaveCount(3);
    for (const el of await page.locator(".report-page").all()) {
      const over = await el.evaluate((n) => n.scrollHeight - n.clientHeight);
      expect(over, "page content overflows A4").toBeLessThanOrEqual(1);
    }
  });

  test("keyboard: skip link reaches main", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});
