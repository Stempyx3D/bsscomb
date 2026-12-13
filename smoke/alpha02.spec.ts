import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const dir = "materials/designs/alpha design 0.02";
const file = resolve(dir, "bsscomb-alpha-design-0.02.html");

for (const width of [1366, 961, 390, 320]) {
  test("Alpha 0.02 canvas at " + width, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width, height: 800 },
      hasTouch: width < 960,
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL(file).href);
    const el = (s: string) => page.locator(s);
    const cell = (i: number) => el("[data-cell='" + i + "']");
    const center = async (i: number) => {
      const b = (await cell(i).boundingBox())!;
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    expect(errors).toEqual([]);
    await expect(el(".recipe")).toHaveCount(125);
    await el("#fit").click();
    await cell(2).focus();
    await page.keyboard.press("s");
    await expect(cell(2)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(cell(3)).toHaveClass(/multi/);
    await page.keyboard.press("v");
    await expect(cell(3)).toBeFocused();
    const start = await center(2);
    const end = await center(3);
    const mouse = page.mouse;
    await mouse.move(start.x, start.y);
    await mouse.down();
    await mouse.move(end.x, end.y, { steps: 6 });
    await expect(el("#delta")).toBeVisible();
    await mouse.up();
    await expect(cell(3)).toHaveAttribute("aria-label", /Tadpole/);
    await el("#undo").click();
    await cell(2).click();
    await cell(3).click();
    await expect(cell(3)).toHaveAttribute("aria-label", /Tadpole/);
    await el("#undo").click();
    await el("[data-tool=l]").click();
    await cell(14).click();
    await el("[data-tool=v]").click();
    const lock = await center(14);
    const from = await center(12);
    await mouse.move(from.x, from.y);
    await mouse.down();
    await mouse.move(lock.x, lock.y, { steps: 5 });
    await expect(el("#delta")).toContainText("Locked");
    await mouse.up();
    await expect(cell(14)).toHaveAttribute("aria-label", /Hasty.*locked/);
    await el("#undo").click();
    await mouse.move(lock.x, lock.y);
    await mouse.down();
    await mouse.move(from.x, from.y, { steps: 5 });
    await expect(el("#delta")).toContainText("Battle Momentum");
    await expect(el("#effects polygon").first()).toBeVisible();
    await mouse.up();
    await expect(cell(12)).toHaveAttribute("aria-label", /Hasty/);
    await el("#undo").click();
    await el("[data-tool=m]").click();
    await cell(14).dragTo(cell(12));
    await expect(cell(12)).toHaveAttribute("aria-label", /Hasty/);
    await el("#undo").click();
    await el("[data-tool=v]").hover();
    await expect(el("#tip")).toContainText("Select");
    await page.keyboard.press("v");
    await el("[data-tool=s]").click();
    const a = await center(6);
    const b = await center(18);
    await mouse.move(a.x - 6, a.y - 6);
    await mouse.down();
    await mouse.move(b.x + 6, b.y + 6, { steps: 6 });
    await mouse.up();
    expect(await el(".multi").count()).toBeGreaterThan(3);
    await page.keyboard.press("Escape");
    await mouse.move(b.x, b.y);
    await mouse.wheel(0, -120);
    await expect(el("#scale")).not.toHaveText("100%");
    await el("#fit").click();
    await expect(el("#scale")).toHaveText("100%");
    await el("#keys").click();
    await expect(el("#dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    if (width < 960) {
      const touch = await page.context().newCDPSession(page);
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [await center(2)],
      });
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [await center(3)],
      });
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await expect(cell(3)).toHaveAttribute("aria-label", /Tadpole/);
      await el("#undo").click();
      await cell(2).tap();
      await expect(el("#bin")).toBeVisible();
    }
    expect(errors).toEqual([]);
    await page.close();
  });
}
