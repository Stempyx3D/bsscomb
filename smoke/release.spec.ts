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
  await p.click("[data-category=comboPane]");
  await expect(p.locator(".recipe").first()).toContainText(
    "+20% пилку від Basic Bee",
  );
  await p.locator(a).focus();
  await p.keyboard.press("ArrowRight");
  await expect(p.locator(b)).toBeFocused();
});
test("reset restores only A1–E1 and undo recovers edits and locks", async ({
  page: p,
}) => {
  await start(p);
  const labels = () =>
    p
      .locator("#board [data-cell]")
      .evaluateAll((cells) => cells.map((c) => c.getAttribute("aria-label")));
  const initial = await labels();
  expect(initial.slice(0, 45).every((s) => s?.endsWith(" Empty"))).toBe(true);
  expect(initial.slice(45)).toEqual(
    [..."ABCDE"].map((c) => c + "1 Basic · Level 17 · Gifted · Ability rate %"),
  );
  await p.dragAndDrop(a, '[data-cell="40"]');
  await p.click("#breakCombo");
  await p.click("[data-tool=l]");
  await p.click(b);
  const edited = await labels();
  expect(edited[40]).toContain("Basic");
  expect(edited[46]).toContain("locked");
  await p.click("#reset");
  await expect(p.locator("#dialog")).toContainText("A1–E1");
  await p.click("#dialog .primary");
  expect(await labels()).toEqual(initial);
  await p.click("#undo");
  expect(await labels()).toEqual(edited);
  await p.click("#redo");
  await saved(p);
  await p.reload();
  await p.waitForSelector(a);
  expect(await labels()).toEqual(initial);
});
test("stable IDs follow identical bees when swapped and undone", async ({
  page: p,
}) => {
  await start(p);
  const ids = async () =>
    (await project(p)).traits.slice(45).map((v: { id: string }) => v.id);
  const old = await ids();
  expect(new Set(old).size).toBe(5);
  await p.dragAndDrop(a, b);
  await saved(p);
  expect(await ids()).toEqual([old[1], old[0], ...old.slice(2)]);
  await p.click("#undo");
  await saved(p);
  await p.reload();
  expect(await ids()).toEqual(old);
});
test("opening a second tab after erasing keeps the first writer current", async ({
  page: p,
  context,
}) => {
  await start(p);
  await p.click("[data-tool=e]");
  await p.click(a);
  await saved(p);
  const q = await context.newPage();
  await q.goto("/");
  await saved(q);
  await expect(q.locator(a)).toHaveAccessibleName(/Empty/i);
  await p.click(b);
  await saved(p);
  await q.reload();
  await expect(q.locator(b)).toHaveAccessibleName(/Empty/i);
});
for (const fault of ["broken", "null", "history", "no backup"])
  test(
    "recover previous save and retain damaged record: " + fault,
    async ({ page: p }) => {
      await start(p);
      await p.click("[data-tool=e]");
      await p.click(a);
      await saved(p);
      await p.click(b);
      await saved(p);
      const damaged = await p.evaluate(
        (mode) =>
          new Promise<string | null>((resolve, reject) => {
            const req = indexedDB.open("bsscomb-editor");
            req.onsuccess = () => {
              const tx = req.result.transaction("workspace", "readwrite");
              const table = tx.objectStore("workspace");
              const read = table.get("studio13");
              let raw: string | null = mode === "null" ? null : "broken";
              read.onsuccess = () => {
                if (mode === "no backup") table.delete("studio13.previous");
                if (mode === "history") {
                  const ws = JSON.parse(read.result.raw);
                  delete ws.docs[0].history;
                  ws.docs[0].log[1].state = null;
                  raw = JSON.stringify(ws);
                }
                table.put({ ...read.result, raw }, "studio13");
              };
              tx.oncomplete = () => {
                req.result.close();
                resolve(raw);
              };
              tx.onabort = () => reject(tx.error);
            };
          }),
        fault,
      );
      await p.reload();
      if (fault === "no backup") {
        await expect(p.locator("#saveState")).toContainText("Unsaved");
        await p.click("[data-tool=e]");
        await p.click(a);
        expect(
          await p.evaluate(
            () =>
              !window.dispatchEvent(
                new Event("beforeunload", { cancelable: true }),
              ),
          ),
        ).toBe(true);
        expect((await project(p)).h[45]).toBe("-");
        return;
      }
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
      ).toBe(damaged);
    },
  );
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

test("Alpha release appears once after a 0.13 upgrade and has Ukrainian tool labels", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.addInitScript(() => {
    if (!localStorage.getItem("bsscomb.changelog.read"))
      localStorage.setItem("bsscomb.changelog.read", "0.13");
  });
  await p.goto("/");
  await expect(p.locator("#news17 .tag4")).toHaveText([
    "Performance update",
    "Performance update",
    "Performance update",
  ]);
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.7 · 27 Dec 2026");
  await expect(p.locator("#news17")).toContainText(
    "Tap the round radiation icon",
  );
  await expect(p.locator("#news17")).toContainText(
    "white icon with a question mark",
  );
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.6 · 27 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Updated 26 Beesmas combos");
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.5 · 20 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Keep both");
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.4 · 20 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Dazzling Drain");
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.3 · 18 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.2 · 17 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.1 · 16 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Alpha 0.2.0 · 16 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Alpha 0.1.0 · 13 Dec 2026");
  await expect(p.locator("#news17")).toContainText("Drag with two fingers");
  await p.click("#go17");
  await p.click("#openPrefs10");
  await p.selectOption("#opt-lang", { index: 1 });
  await p.keyboard.press("Escape");
  await saved(p);
  await p.reload();
  await expect(p.locator("#news17")).toBeHidden();
  await p.click("[data-tool=b]", { button: "right" });
  await expect(p.locator("#statForm")).toContainText(
    "Також застосувати мутацію",
  );
  await p.keyboard.press("Escape");
  await p.click("#change17");
  await expect(p.locator("#detail17")).toContainText("Alpha 0.2.8");
  await expect(p.locator("#detail17")).toContainText("Ctrl+C");
  await p.getByRole("button", { name: "Alpha 0.2.7", exact: true }).click();
  await expect(p.locator("#detail17")).toContainText(
    "Alpha 0.2.7 · 27 груд. 2026",
  );
  await expect(p.locator("#detail17")).toContainText("Натисніть круглу кнопку");
  await expect(p.locator("#detail17")).toContainText(
    "Білий значок зі знаком питання",
  );
  await p.getByRole("button", { name: "Alpha 0.2.6", exact: true }).click();
  await expect(p.locator("#detail17")).toContainText(
    "Alpha 0.2.6 · 27 груд. 2026",
  );
  await expect(p.locator("#detail17")).toContainText(
    "Оновлено 26 комбінацій Beesmas",
  );
  await p.getByRole("button", { name: "Alpha 0.2.5", exact: true }).click();
  await expect(p.locator("#detail17")).toContainText(
    "Alpha 0.2.5 · 20 груд. 2026",
  );
  await p.selectOption("#filter17", "4");
  await expect(p.locator("#detail17 .tag4")).toHaveText(
    "Оновлення продуктивності",
  );
  await expect(p.locator("#detail17")).toContainText(
    "Масштабування двома пальцями",
  );
  await p.getByRole("button", { name: "Alpha 0.2.4", exact: true }).click();
  await expect(p.locator("#detail17")).toContainText("позначки рівнів");
  await p.getByRole("button", { name: "Alpha 0.2.3", exact: true }).click();
  await expect(p.locator("#detail17")).toContainText("раз за кадр");
  await p.fill("#search17", "41 предмета");
  await p.selectOption("#filter17", "0");
  await expect(p.locator("#detail17")).toContainText("41 предмета");
  await expect(p.locator("#detail17 .tag2")).toHaveCount(0);
  await p.selectOption("#filter17", "-1");
  await p.fill("#search17", "0.1.0");
  await p.getByRole("button", { name: "Alpha 0.1.0", exact: true }).click();
  await expect(p.locator("#detail17")).toContainText("двома пальцями");
  await expect(p.locator("#detail17")).toContainText(
    "Локальний редактор вуликів",
  );
});
test("combo preview, cancellation, automatic configuration and one-step undo", async ({
  page: p,
}) => {
  await start(p);
  async function plan() {
    await p.click("[data-category=comboPane]");
    await p.fill("#cq", "The Furious");
    await p.locator("#list .comboOpen").first().hover();
    await p.getByRole("button", { name: "Place The Furious on hive" }).click();
    await p.click('[data-cell="22"]');
    await expect(p.locator("#placing8 .giftStroke")).toHaveCount(3);
    await expect(p.locator("#status")).toContainText("Critical chance");
  }
  await plan();
  await p.click("#cancel9");
  await expect(p.locator("#board [aria-label*='Empty']")).toHaveCount(45);
  await plan();
  await p.click("#accept9");
  const configured = p.locator(
    '#board [aria-label*="Gifted"][aria-label*="Critical chance %"]',
  );
  await expect(configured).toHaveCount(3);
  await expect(p.locator(".recipe").first()).toContainText("Active");
  await p.click("#undo");
  await expect(configured).toHaveCount(0);
  await expect(p.locator("#board [aria-label*='Empty']")).toHaveCount(45);
  await p.click("#redo");
  await saved(p);
  await p.reload();
  await expect(configured).toHaveCount(3);
});
test("reusing a bee keeps its level, identity and compatible mutation", async ({
  page: p,
}) => {
  await start(p);
  const state = await project(p);
  state.h[0] = "n";
  state.traits[0] = {
    id: "precise-1",
    level: 21,
    gifted: false,
    mutation: "Critical chance %",
    amount: 4,
  };
  await p.setInputFiles("#read8", {
    name: "reuse.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 1, name: "Reuse", state })),
  });
  await expect(p.locator('[data-cell="0"]')).toHaveAccessibleName(/Precise/);
  await p.click("[data-category=comboPane]");
  await p.fill("#cq", "The Furious");
  await p.locator("#list .comboOpen").first().hover();
  await p.getByRole("button", { name: "Place The Furious on hive" }).click();
  await p.click('[data-cell="22"]');
  await p.click("#old11");
  await p.click("#accept9");
  const result = await project(p);
  expect(result.traits[result.h.indexOf("n")]).toMatchObject({
    ...state.traits[0],
    gifted: true,
  });
  await p.click("#undo");
  await expect(p.locator('[data-cell="0"]')).toHaveAccessibleName(
    /Precise · Level 21 · Critical chance %/,
  );
});

test("placement never reconfigures a locked bee", async ({ page: p }) => {
  await start(p);
  const state = await project(p);
  state.h[22] = "n";
  state.traits[22] = {
    id: "locked-precise",
    level: 20,
    gifted: false,
    mutation: "Attack",
    amount: 3,
  };
  state.l = [22];
  await p.setInputFiles("#read8", {
    name: "locked.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 1, name: "Locked", state })),
  });
  await expect(p.locator('[data-cell="22"]')).toHaveAccessibleName(/locked/);
  await expect(p.locator("#board [data-lock-icon]")).toBeVisible();
  await expect(p.locator("#board [data-lock-icon] + text")).toHaveText("C6");
  await p.click("[data-category=comboPane]");
  await p.fill("#cq", "The Furious");
  await p.locator("#list .comboOpen").first().hover();
  await p.getByRole("button", { name: "Place The Furious on hive" }).click();
  await p.click('[data-cell="22"]');
  await expect(p.locator("#accept9")).toBeHidden();
  await p.click('[data-cell="12"]');
  await p.click("#accept9");
  const result = await project(p);
  expect(result.traits[22]).toEqual(state.traits[22]);
  expect(result.l).toEqual([22]);
});

test("A full gifted hive reuses labels across drag previews, drop and undo", async ({
  page: p,
}) => {
  await start(p);
  const state = await project(p);
  for (let i = 0; i < 50; i++) {
    state.h[i] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstBBBB"[i];
    state.traits[i] = {
      ...state.traits[45],
      id: "bee-" + i,
      level: 15 + (i % 5),
      gifted: true,
    };
  }
  await p.setInputFiles("#read8", {
    name: "full.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 1, name: "Full", state })),
  });
  const tags = p.locator("#levelLayer .levelTag");
  await expect(tags).toHaveCount(50);
  const original = await tags.elementHandles();
  const move = async (i: number) => {
    const r = (await p.locator('[data-cell="' + i + '"]').boundingBox())!;
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  };
  await move(46);
  await p.mouse.down();
  for (const i of [47, 48, 49, 47]) {
    await move(i);
    await expect(tags.nth(46)).toHaveText(String(15 + (i % 5)));
    await expect(tags.nth(i)).toHaveText("16");
  }
  await p.mouse.up();
  await expect(p.locator("#singleGhost")).toHaveCount(0);
  await expect(tags.nth(46)).toHaveText("17");
  await p.click("#undo");
  await expect(tags.nth(46)).toHaveText("16");
  await expect(tags.nth(47)).toHaveText("17");
  expect(
    await p.evaluate((nodes) => nodes.every((el) => el.isConnected), original),
  ).toBe(true);
});

test.describe("Mobile zoom", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("pinching a full hive previews the scale without resizing the SVG until release", async ({
    page: p,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "CDP touch input");
    await start(p);
    const state = { h: Array(50).fill("B"), traits: Array(50).fill(null) };
    for (let i = 0; i < 50; i++) {
      state.traits[i] = {
        mutation: "",
        amount: 0,
        id: "bee-" + i,
        level: 20,
        gifted: true,
      };
    }
    await p.setInputFiles("#read8", {
      name: "full.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ version: 1, name: "Full", state })),
    });
    await expect(p.locator("#levelLayer .levelTag")).toHaveCount(50);
    const session = await p.context().newCDPSession(p);
    const board = p.locator("#board");
    const base = (await board.boundingBox())!;
    const x = base.x + base.width / 2,
      y = base.y + base.height / 2;
    for (const out of [false, true]) {
      const initial = await board.evaluate((el) => el.style.width);
      await session.send("Performance.enable");
      const layouts = async () =>
        (await session.send("Performance.getMetrics")).metrics.find(
          (m) => m.name === "LayoutCount",
        )!.value;
      const startCount = await layouts();
      for (let i = 0; i <= 12; i++) {
        const d = out ? 100 - 4 * i : 52 + 4 * i;
        await session.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [
            { x: x - d, y, id: 1 },
            { x: x + d, y, id: 2 },
          ],
        });
      }
      await p.evaluate(
        () =>
          new Promise<void>((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
      const preview = (await board.boundingBox())!;
      test.info().annotations.push({
        type: "Layouts during pinch",
        description: String((await layouts()) - startCount),
      });
      expect(preview.width / base.width).toBeCloseTo(out ? 1 : 100 / 52, 1);
      expect(await board.evaluate((el) => el.style.width)).toBe(initial);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      const end = (await board.boundingBox())!;
      expect(Math.abs(end.width - preview.width)).toBeLessThan(2);
      expect(Math.abs(end.x - preview.x)).toBeLessThan(2);
      expect(Math.abs(end.y - preview.y)).toBeLessThan(2);
      await expect(p.locator("#scale")).toHaveText(out ? "100%" : "192%");
    }
    for (let i = 0; i <= 10; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [
          { x, y: 250 + i * 30, id: 1 },
          { x, y: 330 + i * 30, id: 2 },
        ],
      });
    }
    await p.evaluate(
      () =>
        new Promise<void>((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    );
    const edge = (await board.boundingBox())!;
    expect(edge.y - base.y).toBeCloseTo(base.height * 0.35, 0);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    expect((await board.boundingBox())!.y).toBeCloseTo(edge.y, 0);
    await expect(p.locator("#levelLayer .levelTag")).toHaveCount(50);
  });
});
