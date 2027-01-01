import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep screenshots independent of third-party resources
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
});

test("home", async ({ page }) => {
  await page.goto("/");
  // The latest posts change with every new article
  await expect(page).toHaveScreenshot("home.png", {
    mask: [page.locator(".grid:has(a[data-source])")],
  });
});

for (const [name, path] of [
  ["about", "/about/"],
  ["post", "/blog/start-blog/"],
  ["404", "/404/"],
] as const) {
  test(name, async ({ page }) => {
    await page.goto(path);
    // The elapsed time changes every month
    await page.locator("[data-current-period]").evaluateAll((elements) => {
      for (const element of elements) {
        element.textContent = "2025年4月 - 現在 (1年9ヶ月)";
      }
    });
    // So does the copyright year, every January
    await page.locator("footer p").evaluate((element) => {
      element.textContent = "© 2026 ktsu2i.dev";
    });
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}
