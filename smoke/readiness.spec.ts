import { expect, test } from "@playwright/test";

for (const width of [360, 1366]) {
  test(`keyboard access at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 768 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: "bsscomb" }),
    ).toBeVisible();
    const summary = page.locator("summary");
    const answer = page.getByText(/Hive editing/);
    await expect(answer).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(summary).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(answer).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath(`shell-${width}.png`) });
    await page.keyboard.press("Space");
    await expect(answer).toBeHidden();
  });
}
