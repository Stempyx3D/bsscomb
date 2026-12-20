import { test, expect, type Page } from "@playwright/test";
const first = '[data-cell="45"]',
  second = '[data-cell="46"]';
const saved = (p: Page) =>
  expect(p.locator("#saveState")).toHaveText("Saved locally");
async function fail(p: Page, quota = false) {
  await p.evaluate((full) => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (key === "studio13") {
        IDBObjectStore.prototype.put = put;
        if (full) throw new DOMException("Full", "QuotaExceededError");
        this.transaction.abort();
      }
      return put.call(this, value, key);
    };
  }, quota);
  await p.click("[data-tool=e]");
  await p.click(first);
  await expect(p.locator("#saveState")).toContainText("Unsaved");
}
test.beforeEach(async ({ page: p }) => {
  await p.goto("/");
  await p.click("#go17");
  await saved(p);
});
test("automatic retry includes edits made during backoff", async ({
  page: p,
}) => {
  await fail(p);
  await expect(p.locator("#saveState")).toContainText("Retrying");
  await p.click(second);
  await saved(p);
  await p.reload();
  for (const cell of [first, second])
    await expect(p.locator(cell)).not.toHaveAccessibleName(/Basic/);
});
test("mobile quota error offers manual retry", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 780 });
  await fail(p, true);
  await expect(p.locator("#saveState")).toContainText("full");
  await expect(p.locator("#saveBackup")).toBeInViewport();
  await p.click("#toggleWarning");
  await expect(p.locator("#retrySave")).toBeHidden();
  await p.click("#toggleWarning");
  await p.click("#retrySave");
  await saved(p);
  await expect(p.locator("#retrySave")).toBeHidden();
  await p.reload();
  await expect(p.locator(first)).not.toHaveAccessibleName(/Basic/);
});
test("stale retry stays protected and both edits survive reload", async ({
  page: p,
  context,
}) => {
  const other = await context.newPage();
  await other.goto("/");
  await saved(other);
  await other.click("[data-tool=e]");
  await other.click(first);
  await saved(other);
  await p.click("[data-tool=e]");
  await p.click(second);
  await p.click("#retrySave");
  await expect(p.locator("#saveState")).toContainText("Another tab");
  await p.click("#keepBoth");
  await saved(p);
  await p.reload();
  await expect(p.locator(first)).toHaveAccessibleName(/Basic/);
  await expect(p.locator(second)).not.toHaveAccessibleName(/Basic/);
  const tabs = p.locator(".doc6 [data-op=switch]");
  await expect(tabs).toHaveCount(2);
  await tabs.last().click();
  await expect(p.locator(first)).not.toHaveAccessibleName(/Basic/);
  await expect(p.locator(second)).toHaveAccessibleName(/Basic/);
  await p.click("#undo");
  await expect(p.locator(first)).toHaveAccessibleName(/Basic/);
});
test("reload offers an unsaved draft without replacing the saved hive", async ({
  page: p,
}) => {
  await fail(p, true);
  await p.reload();
  await expect(p.locator(first)).toHaveAccessibleName(/Basic/);
  await p.click("#restoreDraft");
  await saved(p);
  await p.reload();
  await saved(p);
  await expect(p.locator("#restoreDraft")).toBeHidden();
  await p.locator(".doc6 [data-op=switch]").last().click();
  await expect(p.locator(first)).not.toHaveAccessibleName(/Basic/);
});
test("a corrupt draft cannot hide the next recovery copy", async ({
  page: p,
}) => {
  await fail(p, true);
  await p.addInitScript(() => {
    const prefix = "bsscomb.unsaved.";
    const own = Object.keys(localStorage).find((k) => k.startsWith(prefix))!;
    const raw = localStorage.getItem(own)!;
    // Set up a known ordering independent of the browser's Storage key order.
    localStorage.setItem(prefix + "extra", raw);
    const [first, second] = Object.keys(localStorage).filter((k) =>
      k.startsWith(prefix),
    );
    localStorage.setItem(first!, "broken");
    localStorage.setItem(second!, raw);
    sessionStorage.setItem("badKey", first!);
  });
  await p.reload();
  await p.click("#restoreDraft");
  await expect(p.locator("#draftPrompt")).toContainText("next draft");
  await p.click("#restoreDraft");
  await saved(p);
  await expect(p.locator(".doc6")).toHaveCount(2);
  expect(
    await p.evaluate(() =>
      localStorage.getItem(sessionStorage.getItem("badKey")!),
    ),
  ).toBe("broken");
});
test("backup is accessible when neither storage method works", async ({
  page: p,
}) => {
  await p.evaluate(() => {
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined });
    Storage.prototype.setItem = () => {
      throw Error("Storage blocked");
    };
  });
  await fail(p, true);
  await expect(p.locator("#saveState")).toContainText("Keep this tab open");
  const download = p.waitForEvent("download");
  await p.click("#saveBackup");
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.bssc$/);
  const { readFile } = await import("node:fs/promises");
  expect(
    JSON.parse(await readFile(await file.path(), "utf8")).state.h[45],
  ).toBe("-");
});
