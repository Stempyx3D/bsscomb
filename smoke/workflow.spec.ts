import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test.beforeEach(async ({ page: p }) => {
  await p.goto("/");
  await p.click("#go17");
});
test("catalog drop arms Brush and hive bonus search finds Stubborn", async ({
  page: p,
}) => {
  await p.fill("#query", "token lifespan");
  await p.dragAndDrop("[data-bee=F]", "[data-tool=q]");
  await expect(p.locator("[data-tool=q]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await p.click("[data-cell='0']");
  await expect(p.locator("[data-cell='0']")).toHaveAccessibleName(/Stubborn/);
  await p
    .locator("#highlight6")
    .evaluate((el) => (el as HTMLInputElement).click());
  await expect(p.locator("[data-cell='45']")).toHaveCSS("opacity", "0.15");
  await expect(p.locator("[data-cell='0']")).toHaveCSS("opacity", "1");
  await p.click("[data-category=comboPane]");
  await p.fill("#cq", "Tadpole Bee");
  await expect(p.locator(".comboOpen").first()).toBeVisible();
});
test("canvas commits title, cycle hives, export without activating and middle close", async ({
  page: p,
}) => {
  await p.click("#nameText");
  await p.fill("#renameInput", "First hive");
  await p.locator("#canvas").click({ position: { x: 10, y: 10 } });
  await expect(p.locator("#nameText")).toHaveText("First hive");
  await p.click("#tabs6 [data-op=new]");
  await p.keyboard.press("Control+Alt+ArrowLeft");
  await expect(p.locator("#nameText")).toHaveText("First hive");
  await p.keyboard.press("Control+2");
  await expect(p.locator("#nameText")).not.toHaveText("First hive");
  await p.click("[data-menu8=File]");
  await p.click("#pop8 [data-op=img8]");
  await p.click("#svg8");
  await p.selectOption("#exportHive", { index: 0 });
  const ready = p.waitForEvent("download");
  await p.click("#download13");
  const file = await ready;
  expect(file.suggestedFilename()).toMatch(/First.*hive\.svg/i);
  expect(await readFile(await file.path(), "utf8")).toContain("First hive");
  await p.keyboard.press("Escape");
  await expect(p.locator("#nameText")).not.toHaveText("First hive");
  await p
    .locator("#tabList [data-op=switch]")
    .first()
    .click({ button: "middle" });
  await expect(p.locator("#tabList [data-doc]")).toHaveCount(1);
});
test("held hive shortcuts repeat in both directions and wrap", async ({
  page: p,
}) => {
  const add = p.locator("#tabs6 [data-op=new]");
  await add.click();
  await add.click();
  const tabs = p.locator("#tabList [data-op=switch]");
  await expect(tabs).toHaveCount(3);
  await p.keyboard.down("Control");
  for (const [key, order] of [
    ["2", [0, 1, 2]],
    ["1", [1, 0, 2]],
  ] as const) {
    await p.keyboard.down(key);
    await expect(tabs.nth(order[0])).toHaveAttribute("aria-pressed", "true");
    // Playwright marks keydown as repeat when the key is already held.
    for (const index of order.slice(1)) {
      await expect
        .poll(async () => {
          await p.keyboard.down(key);
          return tabs.nth(index).getAttribute("aria-pressed");
        })
        .toBe("true");
    }
    await p.keyboard.up(key);
  }
  await p.keyboard.up("Control");
  await p.keyboard.press("Control+Alt+ArrowRight");
  await expect(tabs.first()).toHaveAttribute("aria-pressed", "true");
});
test("mobile catalog precedes hive", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 800 });
  const pick = await p.locator("#pick").boundingBox(),
    hive = await p.locator("#hide").boundingBox();
  expect(pick!.x).toBeLessThan(hive!.x);
});
