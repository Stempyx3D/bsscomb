import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const a = '[data-cell="45"]',
  b = '[data-cell="46"]';
const saved = async (p: Page) =>
  expect(p.locator("#saveState")).toHaveAttribute("data-saved", "true");
async function start(p: Page) {
  await p.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", {
      value: undefined,
      configurable: true,
    }),
  );
  await p.goto("/");
  await p.click("#go17");
  await saved(p);
}
async function project(p: Page) {
  await p.click("[data-menu8=File]");
  const pending = p.waitForEvent("download");
  await p.click("#pop8 [data-op=export]");
  const file = await pending;
  await p.keyboard.press("Escape");
  return JSON.parse(await readFile(await file.path(), "utf8")).state;
}
test("Ukrainian bonuses and accessible slot stats survive reload", async ({
  page: p,
}) => {
  await start(p);
  await p.click("#openPrefs10");
  await p.selectOption("#opt-lang", { index: 1 });
  await p.keyboard.press("Escape");
  await saved(p);
  await p.reload();
  await expect(p.locator(a)).toHaveAccessibleName(
    /Рівень 17.*Частота здібностей/,
  );
  await expect(p.locator(".recipe").first()).toContainText(
    "+20% пилку від Basic Bee",
  );
  await p.locator(a).focus();
  await p.keyboard.press("ArrowRight");
  await expect(p.locator(b)).toBeFocused();
});
test("stable IDs follow identical bees when swapped and undone", async ({
  page: p,
}) => {
  await start(p);
  const ids = async () =>
    (await project(p)).traits.slice(45).map((v: { id: string }) => v.id);
  const old = await ids();
  expect(new Set(old).size).toBe(5);
  await p.click(a);
  await p.click(b);
  await saved(p);
  expect(await ids()).toEqual([old[1], old[0], ...old.slice(2)]);
  await p.click("#undo");
  await saved(p);
  await p.reload();
  expect(await ids()).toEqual(old);
});
test("recover previous save and retain damaged record", async ({ page: p }) => {
  await start(p);
  await p.click("[data-tool=e]");
  await p.click(a);
  await saved(p);
  await p.click(b);
  await saved(p);
  await p.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("bsscomb-editor");
        req.onsuccess = () => {
          const tx = req.result.transaction("workspace", "readwrite");
          const table = tx.objectStore("workspace");
          const read = table.get("studio13");
          read.onsuccess = () =>
            table.put({ ...read.result, raw: "broken" }, "studio13");
          tx.oncomplete = () => {
            req.result.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
      }),
  );
  await p.reload();
  await saved(p);
  await expect(p.locator(a)).toHaveAccessibleName(/Empty/i);
  await expect(p.locator(b)).toHaveAccessibleName(/Basic/);
  expect(
    await p.evaluate(
      () =>
        new Promise((resolve) => {
          const req = indexedDB.open("bsscomb-editor");
          req.onsuccess = () => {
            const read = req.result
              .transaction("workspace")
              .objectStore("workspace")
              .get("studio13.damaged");
            read.onsuccess = () => {
              resolve(read.result?.raw);
              req.result.close();
            };
          };
        }),
    ),
  ).toBe("broken");
});
test("aborted save leaves current edits exportable", async ({ page: p }) => {
  await start(p);
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      const result = put.call(this, value, key);
      if (key === "studio13") this.transaction.abort();
      return result;
    };
  });
  await p.click("[data-tool=e]");
  await p.click(a);
  await expect(p.locator("#saveState")).toContainText("Unsaved");
  await expect(p.locator("#saveState")).toBeVisible();
  expect((await project(p)).h[45]).toBe("-");
  await p.setViewportSize({ width: 360, height: 780 });
  await expect(p.locator("#saveState")).toBeInViewport();
});
test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("tap to erase and persist", async ({ page: p }) => {
    await start(p);
    await p.tap("[data-tool=e]");
    await p.tap(a);
    await saved(p);
    await p.reload();
    await expect(p.locator(a)).toHaveAccessibleName(/Empty/i);
  });
});
