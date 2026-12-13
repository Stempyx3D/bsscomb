import { test, expect } from "@playwright/test";

test("background drags pan without editing or changing tools", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.click("#go17");
  const board = page.locator("#board");
  const area = (await page.locator("#canvas").boundingBox())!;
  const x = area.x + area.width - 15,
    y = area.y + area.height / 2;
  for (const tool of ["v", "s", "e", "g", "m"]) {
    const button = page.locator("#belt [data-tool=" + tool + "]");
    await button.click();
    const before = (await board.boundingBox())!;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 90, y + 50, { steps: 8 });
    await page.mouse.up();
    const after = (await board.boundingBox())!;
    expect(after.x - before.x).toBeCloseTo(-90, 0);
    expect(after.y - before.y).toBeCloseTo(50, 0);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#scale")).toHaveText("100%");
    await expect(page.locator("#undo")).toBeDisabled();
    await page.click("#fit");
  }
});

test.describe("phone", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("one finger pans from the margin or empty Select slot", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Touch injection uses CDP");
    await page.goto("/");
    await page.click("#go17");
    const session = await page.context().newCDPSession(page);
    const board = page.locator("#board");
    for (const selector of ["#canvas", "[data-cell='21']"]) {
      const r = (await page.locator(selector).boundingBox())!;
      const x = r.x + (selector === "#canvas" ? r.width - 16 : r.width / 2),
        y = r.y + r.height / 2;
      const before = (await board.boundingBox())!;
      for (let i = 0; i <= 6; i++)
        await session.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [{ x: x - i * 10, y: y + i * 8 }],
        });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      const after = (await board.boundingBox())!;
      expect(after.x - before.x).toBeCloseTo(-60, 0);
      expect(after.y - before.y).toBeCloseTo(48, 0);
      await expect(page.locator("#scale")).toHaveText("100%");
      await expect(page.locator("#undo")).toBeDisabled();
      await page.click("#fit");
    }
  });
});
