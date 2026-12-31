import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
test.beforeEach(async ({ page: p }) => {
  await p.goto("/");
  await p.click("#go17");
});
test("duplicate and paste across hives, protect locks and undo", async ({
  page: p,
}) => {
  const cell = (n: number) => p.locator('[data-cell="' + n + '"]');
  const name = await p.locator("#nameText").innerText();
  await cell(45).click();
  await p.keyboard.press("Control+c");
  await p.click("#duplicateHive");
  await expect(p.locator("#nameText")).toHaveText(name + " 2");
  await cell(20).click();
  await p.keyboard.press("Control+v");
  await expect(cell(20)).toHaveAccessibleName(/Basic/);
  await p.click("[data-menu8=File]");
  const pending = p.waitForEvent("download");
  await p.click("#pop8 [data-op=export]");
  const state = JSON.parse(
    await readFile(await (await pending).path(), "utf8"),
  ).state;
  expect(state.traits[20]).toMatchObject({
    level: state.traits[45].level,
    gifted: state.traits[45].gifted,
    mutation: state.traits[45].mutation,
  });
  expect(state.traits[20].id).not.toEqual(state.traits[45].id);
  await p.keyboard.press("Escape");
  await p.click("#undo");
  await expect(cell(20)).not.toHaveAccessibleName(/Basic/);
  await cell(45).click();
  await p.keyboard.press("Control+c");
  await cell(21).click();
  await p.keyboard.press("Control+v");
  await p.keyboard.press("g");
  await cell(21).click();
  await expect(cell(21)).not.toHaveAccessibleName(/Gifted/);
  await p.keyboard.press("s");
  await cell(21).click();
  await expect(cell(21)).toHaveAccessibleName(/locked/);
  await p.keyboard.press("v");
  await cell(21).click();
  await p.keyboard.press("Control+v");
  await expect(cell(21)).not.toHaveAccessibleName(/Gifted/);
  await p.keyboard.press("Control+c");
  await cell(46).click();
  await p.keyboard.press("Control+v");
  await expect(cell(46)).not.toHaveAccessibleName(/Gifted|locked/);
  await p.click("#undo");
  await p.dragAndDrop("[data-bee=F]", '[data-cell="22"]');
  await cell(22).click();
  await p.keyboard.press("Control+c");
  await cell(46).click();
  await p.keyboard.press("Control+v");
  await p.click("#breakCombo");
  await expect(cell(46)).not.toHaveAccessibleName(/Basic/);
  await p.click("#undo");
  await expect(cell(46)).toHaveAccessibleName(/Gifted/);
  await p.keyboard.press("Control+1");
  await expect(p.locator("#nameText")).toHaveText(name);
  await expect(cell(20)).not.toHaveAccessibleName(/Basic/);
  await p.click("#duplicateHive");
  await expect(p.locator("#nameText")).toHaveText(name + " 3");
});
test("tool hotkeys and full-width zoom", async ({ page: p }) => {
  await p.setViewportSize({ width: 1800, height: 920 });
  await expect(p.locator("[data-tool=v]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  for (const [key, id] of [
    "ii",
    "pq",
    "lb",
    "bq",
    "gg",
    "mu",
    "sl",
    "ee",
    "hh",
    "vv",
  ]) {
    await p.keyboard.press(key!);
    await expect(p.locator("[data-tool=" + id + "]")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  await p.keyboard.down("Space");
  await expect(p.locator("#canvas")).toHaveClass(/pan/);
  await p.keyboard.up("Space");
  await expect(p.locator("#canvas")).not.toHaveClass(/pan/);
  await p.click("#plus");
  await expect(p.locator("#canvas")).toHaveCSS("margin-left", "0px");
  await expect
    .poll(() =>
      p
        .locator("#stage")
        .evaluate((e) => getComputedStyle(e, "::after").height),
    )
    .toBe("20px");
});
test("empty cells keep their search picker after copying a bee", async ({
  page: p,
}) => {
  const cell = (n: number) => p.locator('[data-cell="' + n + '"]');
  await cell(45).click();
  await p.keyboard.press("Control+c");
  await cell(20).click();
  await expect(p.locator("#picker")).toBeVisible();
  await p.fill("#findBee", "Stubborn");
  await p.keyboard.press("Control+v");
  await expect(cell(20)).toHaveAccessibleName(/Empty/);
  await p.fill("#findBee", "Stubborn");
  await expect(p.locator("#results button")).toHaveCount(1);
  await p.locator("#results button").click();
  await expect(cell(20)).toHaveAccessibleName(/Stubborn/);
  await cell(21).click();
  await expect(p.locator("#picker")).toBeVisible();
  await p.keyboard.press("Control+v");
  await expect(p.locator("#picker")).toBeHidden();
  await expect(cell(21)).toHaveAccessibleName(/Basic/);
  await p.click("#undo");
  await expect(cell(21)).toHaveAccessibleName(/Empty/);
  await cell(22).click();
  await expect(p.locator("#picker")).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(p.locator("#picker")).toBeHidden();
  await expect(cell(22)).toHaveAccessibleName(/Empty/);
});
test.describe("touch picker with a keyboard clipboard", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("tap an empty cell to search after copying", async ({ page: p }) => {
    await p.tap('[data-cell="45"]');
    await p.keyboard.press("Control+c");
    await p.tap('[data-cell="20"]');
    await expect(p.locator("#picker")).toBeVisible();
    await p.fill("#findBee", "Stubborn");
    await p.locator("#results button").tap();
    await expect(p.locator('[data-cell="20"]')).toHaveAccessibleName(
      /Stubborn/,
    );
  });
});
test("mobile hides shortcuts until keyboard use", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 800 });
  await p.hover("[data-tool=v]");
  await expect(p.locator("#tip kbd")).toHaveAttribute("hidden", "");
  await expect(p.locator("#tip kbd")).toBeHidden();
  await p.keyboard.press("v");
  await p.hover("[data-tool=i]");
  await expect(p.locator("#tip kbd")).toBeVisible();
  await expect(p.locator("#tip kbd")).toHaveText("I");
});
test("guide opens under worker control", async ({ page: p }) => {
  await p.waitForFunction(
    () => !!navigator.serviceWorker.controller,
    undefined,
    { timeout: 7000 },
  );
  await p.goto("/about/");
  await expect(p.locator("h1")).toHaveText(
    "Plan your Bee Swarm Simulator hive",
  );
});
