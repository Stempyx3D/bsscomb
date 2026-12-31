import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import {
  alphaVersion,
  releaseEntry,
  release027,
  release026,
  release025,
  release024,
  release023,
  release022,
  release021,
  release020,
  release010,
} from "../apps/web/src/version";
import { readFile } from "node:fs/promises";
const alpha = resolve(
  "materials/designs/alpha design 0.13/bsscomb-alpha-design-0.13.html",
);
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
    // The archived desktop used today's 80% preset. Mobile keeps its original baseline.
    if (width > 960)
      await page.addInitScript(() =>
        localStorage.setItem(
          "bsscomb.preferences.09",
          JSON.stringify({ uiScale: "80%" }),
        ),
      );
    try {
      // Feed the archived renderer the current release copy and category. Preserve the
      // archive, older notes and pixel thresholds. Reuse the Improved badge color for the new category.
      const fixture = (await readFile(alpha, "utf8"))
        .replace("13 Dec 2026", releaseEntry[4][0])
        .replace("'Removed']", "'Removed','Performance update']")
        .replace("['About',[]]", "['About',[]],['Performance',[]]")
        .replace(".tag1{", ".tag1,.tag4{")
        .replaceAll("Alpha 0.13", "Alpha " + alphaVersion)
        .replace(
          "Pick a bee from the catalog or use Brush to fill empty slots.",
          "Drag a bee from Catalog to an empty slot or use Brush.",
        )
        .replace(
          "Build a hive with a bee catalog, editing tools and a combo library.",
          "Build a hive with bees and combos from Catalog.",
        )
        .replace("r[0]==='0.13'", "r[0]==='" + alphaVersion + "'")
        .replace(
          "const releases17=[",
          "const releases17=[" +
            JSON.stringify(releaseEntry) +
            "," +
            JSON.stringify(release027) +
            "," +
            JSON.stringify(release026) +
            "," +
            JSON.stringify(release025) +
            "," +
            JSON.stringify(release024) +
            "," +
            JSON.stringify(release023) +
            "," +
            JSON.stringify(release022) +
            "," +
            JSON.stringify(release021) +
            "," +
            JSON.stringify(release020) +
            "," +
            JSON.stringify(release010) +
            ",",
        );
      const preview = "http://127.0.0.1:4173/reference.html";
      await ref.route(preview, (route) =>
        route.fulfill({ contentType: "text/html", body: fixture }),
      );
      await Promise.all([ref.goto(preview), page.goto("/")]);
      const both = async (f: (p: Page) => Promise<unknown>) =>
        Promise.all([ref, page].map(f));
      async function check(label: string) {
        // Saving… is transient and the status is visible behind modal backdrops.
        await both((p) =>
          expect(p.locator("#saveState")).toHaveText("Saved locally"),
        );
        const shots = await Promise.all(
          [ref, page].map(async (p) => {
            await p.mouse.move(width - 2, height - 2);
            await p.evaluate(async () => {
              await document.fonts.ready;
              await new Promise<void>((done) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => done()),
                ),
              );
            });
            // Slice 1 intentionally replaces the sidebars and the mobile shell.
            // Compare the untouched regions against the frozen design.
            const target =
              label === "editor" || label === "selection"
                ? "#board"
                : label === "header"
                  ? "header"
                  : label === "image export"
                    ? "#export13"
                    : label === "openPrefs10"
                      ? "#settings10"
                      : "#news17";
            // Both shells center their board inside different available space.
            // Render the unchanged vectors at the same pixel size and origin.
            const style =
              target === "#board"
                ? "#board { position:fixed!important; left:60px!important;top:100px!important; width:257px!important;height:553px!important;z-index:1000;background:#0c1018; }"
                : "dialog::backdrop {background:#0c1018!important;}";
            return (
              await p
                .locator(target)
                .screenshot({ animations: "disabled", style })
            ).toString("base64");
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
      // Apply the approved brand, menu spacing and retired counter to the reference only.
      await ref.locator("header strong").evaluate((el) => {
        el.setAttribute("class", "brand");
        el.innerHTML = '<img src="./mark.svg" alt="">bss<span>comb</span>';
      });
      await ref.addStyleTag({
        content: `header #score { display: none !important; }
          header strong.brand { display:inline-flex; align-items:center; white-space:nowrap; font-size:19px; font-weight:750; gap:0; letter-spacing:-0.5px; }
          header strong.brand::before { content:none; }
          .brand img { width:24px; height:24px; margin-right:7px; }
          .brand span { color:var(--gold); }
          @media (min-width: 961px) {
            body header { justify-content:flex-start; column-gap:0; }
            body header #menus8 { margin-left:40px; }
            body header nav { margin-left:auto; }
          }`,
      });
      await expect(page.locator("header #score")).toHaveCount(0);
      await check("header");
      await check("editor");
      await both((p) => p.click('[data-cell="45"]'));
      await expect(page.locator("#editStats")).toBeVisible();
      await expect(page.locator("#beeDetail")).toBeHidden();
      await check("selection");
      if (width > 960) {
        for (const id of ["change17", "openPrefs10"]) {
          await both((p) => p.click("#" + id));
          await check(id);
          await both((p) => p.keyboard.press("Escape"));
        }
        await both(image);
        // Model the requested hive picker in the reference only.
        await ref.locator("#svg8").evaluate((svg) => {
          svg.insertAdjacentHTML(
            "afterend",
            '<select style="flex:2;min-width:0;width:0" aria-label="Hive"><option>My hive</option></select>',
          );
        });
        // Include the new optional layer in the comparison without editing the archive.
        await ref.locator("#imgids").evaluate((ids) => {
          ids.parentElement!.insertAdjacentHTML(
            "afterend",
            '<label><input type="checkbox">Equipped Beequips</label>',
          );
        });
        await check("image export");
      }
    } finally {
      await ref.close();
    }
  });
}
test("desktop scale defaults to the enlarged baseline, saves locally and leaves hive zoom alone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await start(page);
  const open = async () => {
    await page.click("#openPrefs10");
    await page.click('#cats10 button:has-text("Appearance")');
  };
  const field = page.locator("#opt-uiScale");
  await page.click("[data-category=comboPane]");
  await page.click("[data-category=beePane]");
  const sizes = () =>
    page.evaluate(() =>
      [
        "header",
        "#menus8 button",
        ".species",
        ".recipe",
        "#belt button",
        "footer",
      ].map((selector) => {
        const css = getComputedStyle(document.querySelector(selector)!);
        return [
          css.fontSize,
          css.paddingTop,
          css.paddingLeft,
          css.marginBottom,
        ].map(parseFloat);
      }),
    );
  await expect(page.locator("body")).toHaveCSS("font-size", "18px");
  const compact = await page.locator("#zoomMenu").isVisible();
  if (compact) await page.click("#zoomMenu");
  await page.click("#plus");
  if (compact) await page.click("#zoomMenu");
  const zoom = await page.locator("#scale").textContent();
  await open();
  await expect(field).toHaveValue("100%");
  for (const option of ["120%", "110%", "100%", "90%", "80%"]) {
    await field.selectOption(option);
    await expect(field).toHaveValue(option);
    expect((await sizes()).flat().every(Number.isInteger)).toBe(true);
    await expect(page.locator("#scale")).toHaveText(zoom!);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).toHaveCSS("font-size", "14px");
  await page.reload();
  await open();
  await expect(field).toHaveValue("80%");
  await page.click("[data-default=uiScale]");
  await expect(field).toHaveValue("100%");
  await field.selectOption("120%");
  await page.keyboard.press("Escape");
  for (const width of [970, 1024, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const menu = document
            .querySelector("#viewMenu")!
            .getBoundingClientRect();
          const pane = document
            .querySelector("#links")!
            .getBoundingClientRect();
          return (
            menu.right <= pane.left &&
            ["#catalog", "#stored"].every(
              (id) => document.querySelector(id)!.clientHeight >= 120,
            )
          );
        }),
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 1920, height: 1080 });
  await open();
  await page.click("[data-default=uiScale]");
  await page.keyboard.press("Escape");
  for (const width of [1920, 1366, 1280, 970, 390]) {
    await page.setViewportSize({ width, height: width === 1280 ? 720 : 800 });
    // The font can stay at 18px while the resize handler still needs to
    // switch the header layout. Measure after the browser's resize phase.
    await page.evaluate(
      () => new Promise<void>((done) => requestAnimationFrame(() => done())),
    );
    await expect(page.locator("body")).toHaveCSS(
      "font-size",
      width === 390 ? "14px" : "18px",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await expect(page.locator("#hiveTitle")).toBeVisible();
    if (width >= 1280)
      expect(
        await page
          .locator("#belt")
          .evaluate((el) => el.scrollHeight - el.clientHeight),
      ).toBeLessThanOrEqual(1);
  }
});
test("level mutation switches and their labels use the hand cursor", async ({
  page,
}) => {
  await start(page);
  await page.click("[data-tool=b]", { button: "right" });
  for (const field of ["#statForm", "#brushStrip"]) {
    const toggle = page
      .locator(field + ' input[data-field="paired"]:visible')
      .first();
    await expect(toggle).toHaveCSS("cursor", "pointer");
    await expect(toggle.locator("..")).toHaveCSS("cursor", "pointer");
  }
  await expect(page.locator("#statForm input[type=number]")).toHaveCSS(
    "cursor",
    "text",
  );
  await expect(page.locator("#cq")).toHaveCSS("cursor", "text");
});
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
    ["save8", "#localFile"],
    ["export", "#localFile"],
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
