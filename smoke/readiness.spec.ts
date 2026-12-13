import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const cell = (page: Page, i: number) =>
  page.locator('[data-slot="' + i + '"]').locator("..");
async function open(page: Page) {
  await page.goto("/");
  await page.getByText("Start editing").click();
  await expect(page.getByRole("status")).toHaveText("Saved locally");
}
for (const width of [360, 1366]) {
  test(
    "keyboard placement, undo and offline restore at " + width,
    async ({ page, context }, testInfo) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      await expect(page.locator("[data-slot]")).toHaveCount(50);
      await expect(cell(page, 45)).toHaveAttribute(
        "aria-label",
        /Basic.*17.*Ability rate/,
      );
      await cell(page, 45).press("Enter");
      await expect(page.getByTitle("Delete", { exact: true })).toBeInViewport();
      await expect(page.getByTitle("Lock / unlock")).toBeInViewport();
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Enter");
      await expect(cell(page, 40)).toHaveAttribute("aria-label", /Basic/);
      await page.keyboard.press("Control+z");
      await expect(cell(page, 40)).toHaveAttribute("aria-label", /Empty/);
      await page.keyboard.press("Control+y");
      await expect(cell(page, 40)).toHaveAttribute("aria-label", /Basic/);
      await expect(page.getByRole("status")).toHaveText("Saved locally");
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await context.setOffline(true);
      await page.reload();
      await expect(cell(page, 40)).toHaveAttribute("aria-label", /Basic/);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath("editor.png") });
    },
  );
}
test("catalog, stroke, combo placement and project interchange", async ({
  page,
}) => {
  await open(page);
  await page.locator(".bees .plus").first().click();
  await cell(page, 10).click();
  await expect(cell(page, 10)).toHaveAttribute("aria-label", /Buoyant/);
  await page.locator('.rail [title="Eyedropper"]').click();
  await cell(page, 10).click();
  await cell(page, 11).dragTo(cell(page, 12));
  await expect(cell(page, 12)).toHaveAttribute("aria-label", /Buoyant/);
  await page.keyboard.press("Control+z");
  await expect(cell(page, 11)).toHaveAttribute("aria-label", /Empty/);
  await expect(cell(page, 12)).toHaveAttribute("aria-label", /Empty/);
  await page.locator(".combos input[type=search]").fill("Battle Momentum");
  await page.locator(".combos .plus").first().click();
  await cell(page, 22).click();
  await page.getByTitle("Confirm", { exact: true }).click();
  await expect(page.locator(".combos article")).toContainText("Matched");
  const pending = page.waitForEvent("download");
  await page.keyboard.press("Control+s");
  const file = await (await pending).path();
  await page.locator("input[type=file]").setInputFiles(file);
  await page.getByText("Open in new tabs").click();
  await expect(page.locator(".tabs>div:not(.grow,.desktop)")).toHaveCount(2);
});
test("download PNG and SVG and switch language", async ({ page }) => {
  await open(page);
  await page.getByText("File", { exact: true }).click();
  await page.getByText("Export image").click();
  for (const ext of ["PNG", "SVG"]) {
    await page.getByText(ext, { exact: true }).click();
    const pending = page.waitForEvent("download");
    await page.getByText("Download " + ext).click();
    const file = await readFile(await (await pending).path());
    if (ext === "PNG") expect(file.readUInt32BE(16)).toBe(1080);
    else expect(file.toString()).toContain("Basic Squad");
  }
  await page.keyboard.press("Escape");
  await page.getByText("Settings", { exact: true }).click();
  await page.getByLabel(/Language/).selectOption("uk");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Журнал змін", { exact: true })).toBeVisible();
});
test("a stale tab cannot overwrite a newer edit", async ({ page, context }) => {
  await open(page);
  const second = await context.newPage();
  await second.goto("/");
  await expect(second.getByRole("status")).toHaveText("Saved locally");
  await cell(page, 45).click();
  await cell(page, 40).click();
  await expect(page.getByRole("status")).toHaveText("Saved locally");
  await cell(second, 46).click();
  await cell(second, 41).click();
  await expect(second.getByRole("status")).toContainText("Unsaved");
  await second.close();
  await page.reload();
  await expect(cell(page, 40)).toHaveAttribute("aria-label", /Basic/);
  await expect(cell(page, 41)).toHaveAttribute("aria-label", /Empty/);
});
test("touch controls, lock, trait editing and cancel", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 375, height: 780 },
    hasTouch: true,
  });
  await open(page);
  await cell(page, 45).tap();
  await page.getByTitle("Lock / unlock").tap();
  await page.getByTitle("Delete", { exact: true }).tap();
  await expect(cell(page, 45)).toHaveAttribute("aria-label", /Basic/);
  await cell(page, 45).tap();
  await page.getByTitle("Lock / unlock").tap();
  await page.getByTitle("Edit bee", { exact: true }).tap();
  await page.getByLabel("Gifted", { exact: true }).uncheck();
  await page.getByLabel("Close", { exact: true }).tap();
  await expect(cell(page, 45)).not.toHaveAttribute("aria-label", /★/);
  await page.locator(".bottom button").last().tap();
  await page.locator(".combos input[type=search]").fill("Battle Momentum");
  await page.locator(".combos .plus").tap();
  await cell(page, 22).tap();
  await page.locator(".handles .danger").tap();
  await expect(cell(page, 22)).toHaveAttribute("aria-label", /Empty/);
  await page.close();
});

test("starter survives add, pan and combo relocation across reload", async ({
  page,
}) => {
  await open(page);
  await page.locator(".bees .plus").first().click();
  await cell(page, 45).click();
  await expect(cell(page, 45)).toHaveAttribute("aria-label", /Basic/);
  await page.keyboard.press("Escape");
  await cell(page, 45).focus();
  await page.keyboard.press("h");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(cell(page, 45)).toHaveAttribute("aria-label", /Basic/);
  await page.locator(".combos input[type=search]").fill("Battle Momentum");
  await page.locator(".combos .plus").first().click();
  await cell(page, 45).click();
  await page.getByTitle("Confirm", { exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Saved locally");
  await page.reload();
  await expect(page.locator('g[aria-label*="Basic"]')).toHaveCount(5);
  await expect(page.locator('g[aria-label*="Empty"]')).toHaveCount(42);
  await page.keyboard.press("Control+z");
  await expect(cell(page, 45)).toHaveAttribute("aria-label", /Basic/);
});
test("trim snapshot names before limiting length, persist and reimport", async ({
  page,
}) => {
  await open(page);
  await page.locator(".tabs").getByText("Snapshots").click();
  page.once("dialog", async (d) => {
    await d.accept(" ".repeat(80) + "abc");
  });
  await page.getByText("Create snapshot").click();
  await expect(page.getByRole("dialog")).toContainText("abc");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("status")).toHaveText("Saved locally");
  await page.reload();
  await expect(cell(page, 45)).toHaveAttribute("aria-label", /Basic/);
  const pending = page.waitForEvent("download");
  await page.keyboard.press("Control+s");
  await page
    .locator("input[type=file]")
    .setInputFiles(await (await pending).path());
  await page.getByText("Open in new tabs").click();
  await page.locator(".tabs").getByText("Snapshots").click();
  await expect(page.getByRole("dialog")).toContainText("abc");
});
