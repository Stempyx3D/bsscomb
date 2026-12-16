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
  for (const tool of ["v", "i", "q", "b", "g", "u", "l", "e", "h"]) {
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

  test("two fingers pan across bees with every tool and can still pinch", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Touch injection uses CDP");
    test.setTimeout(60000);
    await page.goto("/");
    await page.click("#go17");
    const session = await page.context().newCDPSession(page);
    const board = page.locator("#board");
    const bee = page.locator("[data-cell='47']");
    const label = await bee.getAttribute("aria-label");
    const tools = await page.locator("#belt [data-tool]").all();
    for (const button of tools) {
      await button.tap();
      await page.locator("#fit").tap();
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const r = (await bee.boundingBox())!;
      const x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      const before = (await board.boundingBox())!;
      for (let i = 0; i <= 7; i++)
        await session.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [
            { x: x + i * 7, y: y - i * 10, id: 1 },
            { x: x + 30 + i * 7, y: y - 140 - i * 10, id: 2 },
          ],
        });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      const after = (await board.boundingBox())!;
      expect(after.x - before.x).toBeCloseTo(49, 0);
      expect(after.y - before.y).toBeCloseTo(-70, 0);
      await expect(page.locator("#scale")).toHaveText("100%");
      await expect(page.locator("#undo")).toBeDisabled();
      await expect(bee).toHaveAttribute("aria-label", label!);
      await expect(button).toHaveAttribute("aria-pressed", "true");
    }
    await page.locator("#belt [data-tool=v]").tap();
    await page.locator("#fit").tap();
    const center = (await page.locator("[data-cell='22']").boundingBox())!;
    const cx = center.x + center.width / 2,
      cy = center.y + center.height / 2;
    const original = (await board.boundingBox())!;
    for (let i = 0; i <= 5; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [
          { x: cx - i * 14, y: cy + i * 8, id: 1 },
          { x: cx + 80 - i * 13, y: cy + i * 8, id: 2 },
        ],
      });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(page.locator("#scale")).toHaveText("100%");
    expect((await board.boundingBox())!.x - original.x).toBeCloseTo(-67.5, 0);
    await page.locator("#fit").tap();
    for (let i = 0; i <= 5; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [
          { x: 145 - i * 5, y: 400, id: 1 },
          { x: 245 + i * 5, y: 400, id: 2 },
        ],
      });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(page.locator("#scale")).toHaveText("150%");
  });
});
