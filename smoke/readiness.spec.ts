import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
const alpha = pathToFileURL(
  resolve("materials/designs/alpha design 0.13/bsscomb-alpha-design-0.13.html"),
).href;
const start = async (p: Page) => {
  await p.goto("/");
  await p.click("#go17");
};
async function image(p: Page) {
  await p.click("[data-menu8=File]");
  await p.click("#pop8 [data-op=img8]");
}
for (const [width, height] of [
  [1366, 800],
  [375, 780],
] as const) {
  test("Alpha 0.13 visual comparison " + width, async ({ page, browser }) => {
    test.setTimeout(60000);
    const ref = await browser.newPage({ viewport: { width, height } });
    await page.setViewportSize({ width, height });
    try {
      await Promise.all([ref.goto(alpha), page.goto("/")]);
      const both = async (f: (p: Page) => Promise<unknown>) =>
        Promise.all([ref, page].map(f));
      async function check(label: string) {
        const shots = await Promise.all(
          [ref, page].map(async (p) => {
            await p.mouse.move(width - 2, height - 2);
            await p.evaluate(() => document.fonts.ready.then(() => true));
            return (await p.screenshot({ animations: "disabled" })).toString(
              "base64",
            );
          }),
        );
        if (shots[0] === shots[1]) return;
        const changed = await page.evaluate(async (sources) => {
          const pixels = await Promise.all(
            sources.map(async (src) => {
              const i = new Image();
              i.src = "data:image/png;base64," + src;
              await i.decode();
              const c = document.createElement("canvas");
              c.width = i.width;
              c.height = i.height;
              const ctx = c.getContext("2d")!;
              ctx.drawImage(i, 0, 0);
              return ctx.getImageData(0, 0, c.width, c.height).data;
            }),
          );
          let n = 0;
          for (let i = 0; i < pixels[0]!.length; i += 4)
            if (
              pixels[0]![i] !== pixels[1]![i] ||
              pixels[0]![i + 1] !== pixels[1]![i + 1] ||
              pixels[0]![i + 2] !== pixels[1]![i + 2]
            )
              n++;
          return n;
        }, shots);
        // Two runs of the frozen page itself can differ at rounded edges in Chromium.
        expect(changed, label).toBeLessThanOrEqual(
          Math.max(100, Math.ceil(width * height * 0.0003)),
        );
      }
      await both((p) => p.locator("#go17").waitFor());
      await check("welcome");
      await both((p) => p.click("#go17"));
      await both((p) =>
        expect(p.locator("#saveState")).toContainText("Saved locally"),
      );
      await check("editor");
      await both((p) => p.click('[data-cell="45"]'));
      await check("selection");
      if (width > 960) {
        for (const id of ["change17", "openPrefs10"]) {
          await both((p) => p.click("#" + id));
          await check(id);
          await both((p) => p.keyboard.press("Escape"));
        }
        await both(image);
        await check("image export");
      } else {
        await both((p) => p.click("#pick"));
        await check("bee catalog");
        await both((p) => p.click("#trace"));
        await check("combo library");
      }
    } finally {
      await ref.close();
    }
  });
}
test("Share follows browser file support and sends the generated PNG", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperties(navigator, {
      canShare: {
        value: (data: ShareData) => data.files?.[0]?.type === "image/png",
      },
      share: {
        value: async (data: ShareData) => {
          const file = data.files![0]!;
          document.body.dataset.shared = file.type + " " + file.size;
        },
      },
    });
  });
  await start(page);
  await image(page);
  await page.click("#share13");
  await expect(page.locator("body")).toHaveAttribute(
    "data-shared",
    /^image\/png \d{4,}$/,
  );
  await page.click("#svg8");
  await expect(page.locator("#share13")).toBeHidden();
});
test("download PNG and SVG with the active starter combo", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  await start(page);
  await image(page);
  for (const type of ["png", "svg"]) {
    await page.click("#" + type + "8");
    const download = page.waitForEvent("download");
    await page.click("#download13");
    const file = await download;
    expect(file.suggestedFilename()).toMatch(new RegExp("\\." + type + "$"));
    const bytes = await readFile(await file.path());
    if (type === "svg") expect(bytes.toString()).toContain("Basic Squad");
    else expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  }
});
test("open the editor's own JSON and project downloads with their traits and locks", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  await start(page);
  const slot = page.locator('[data-cell="45"]');
  await page.click("[data-tool=l]");
  await slot.click();
  const label = await slot.getAttribute("aria-label");
  expect(label).toContain("locked");
  for (const [action, input] of [
    ["export", "#read8"],
    ["save8", "#read8"],
    ["export", "#upload6"],
  ] as const) {
    await page.click("[data-menu8=File]");
    const pending = page.waitForEvent("download");
    await page.click("#pop8 [data-op=" + action + "]");
    const file = await pending;
    await page.keyboard.press("Escape");
    await page.click("[data-tool=l]");
    await slot.click();
    await expect(slot).not.toHaveAccessibleName(/locked/);
    if (input === "#upload6") {
      await page.click("[data-menu8=File]");
      await page.click("#pop8 [data-op=manager]");
    }
    await page.setInputFiles(input, {
      name: file.suggestedFilename(),
      mimeType: "application/json",
      buffer: await readFile(await file.path()),
    });
    await expect(page.locator("#notice8")).toContainText("Opened");
    await expect(slot).toHaveAccessibleName(label!);
  }
});
test("edit, undo and reopen offline", async ({ page, context }) => {
  await start(page);
  const slot = page.locator('[data-cell="45"]');
  await page.click("[data-tool=e]");
  await slot.click();
  await expect(slot).toHaveAccessibleName(/Empty/i);
  await page.click("#undo");
  await expect(slot).toHaveAccessibleName(/Basic/);
  await page.click("[data-tool=e]");
  await slot.click();
  await expect(page.locator("#saveState")).toContainText("Saved locally");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(slot).toHaveAccessibleName(/Empty/i);
  await expect(page.locator("#go17")).toBeHidden();
});
test("stale tab cannot overwrite newer edits", async ({ page, context }) => {
  await start(page);
  await expect(page.locator("#saveState")).toContainText("Saved locally");
  const second = await context.newPage();
  await second.goto("/");
  await second.waitForSelector('[data-cell="45"]');
  await second.click("[data-tool=e]");
  await second.click('[data-cell="45"]');
  await expect(second.locator("#saveState")).toContainText("Saved locally");
  await page.click("[data-tool=e]");
  await page.click('[data-cell="46"]');
  await expect(page.locator("#saveState")).toContainText("Unsaved");
  await second.reload();
  await expect(second.locator('[data-cell="46"]')).toHaveAccessibleName(
    /Basic/,
  );
});
