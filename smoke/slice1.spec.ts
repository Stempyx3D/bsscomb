import { test, expect, type Page } from "@playwright/test";
const basic = '[data-bee="B"]';
const cell = (i: number) => '[data-cell="' + i + '"]';
async function open(page: Page) {
  await page.goto("/");
  await page.click("#go17");
  await expect(page.locator("#board [data-cell]")).toHaveCount(50);
}
async function geometry(page: Page) {
  return page.evaluate(() =>
    ["canvas", "board"].map((id) => {
      const el = document.getElementById(id)!;
      const { x, y, width, height } = el.getBoundingClientRect();
      return [x, y, width, height, el.scrollLeft, el.scrollTop];
    }),
  );
}
test("Catalog tabs, filters, favorites and details keep Brush and hive independent", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 1366, height: 800 });
  await open(p);
  await expect(p.locator("#c6")).toHaveAttribute("aria-pressed", "true");
  await p.click("#a6");
  await expect(p.locator("#analysis6")).toContainText("Hive bonuses");
  await p.click("#c6");
  await expect(p.locator("#stored")).toBeVisible();
  await p.click("[data-category=equipPane]");
  await expect(p.locator("#equipPane")).toBeVisible();
  await p.click("[data-category=beePane]");
  await expect(p.locator("#catalog .group")).toHaveText([
    "Common",
    "Rare",
    "Epic",
    "Legendary",
    "Mythic",
    "Event",
  ]);
  await expect(p.locator("#catalog .arm")).toHaveCount(46);
  await expect(p.locator("#grid")).toHaveText("grid");
  const tiles = await p.locator("#catalog .species").evaluateAll((els) =>
    els.map((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );
  expect(tiles.every((t) => Math.abs(t.width - t.height) < 1)).toBeTruthy();
  expect(tiles.filter((t) => t.y === tiles[1]!.y)).toHaveLength(3);
  await expect(p.locator(".plus11")).toHaveCount(0);
  await p.click("[data-fold=Common]");
  await expect(p.locator(basic)).toBeHidden();
  await p.click("[data-fold=Common]");
  await p.click("#catalog [data-star=B]");
  await p.click("[data-favorites=bt]");
  await expect(p.locator("#catalog .arm")).toHaveCount(1);
  await p.click("#beePane .searchOptions");
  await p.click("#br");
  await p.click("[data-tool=q]");
  const before = await geometry(p);
  await p.hover(basic);
  await expect(p.locator("#beeHint")).toContainText("×1.2 pollen");
  await p.click(basic);
  await expect(p.locator("#beeHeading")).toHaveText("Bee details");
  await expect(p.locator(".catalogPortrait b")).toHaveText("Basic Bee");
  await expect(p.locator("#beeDetail")).not.toContainText("Placement");
  await expect(p.locator("#beeDetail")).toContainText("Gifted hive bonus");
  expect(await geometry(p)).toEqual(before);
  await p.click("[data-bee=V]");
  await expect(p.locator(".catalogPortrait b")).toHaveText("Bomber Bee");
  await expect(p.locator("#bee11")).toContainText("Basic");
  await p.click("#closeBee");
  await expect(p.locator("#beeDetail")).toBeHidden();
  await p.click(basic);
  await p.locator("#canvas").click({ position: { x: 505, y: 100 } });
  await expect(p.locator("#beeDetail")).toBeHidden();
  await expect(p.locator("#undo")).toBeDisabled();
  await p.click("[data-tool=i]");
  await p.click("[data-bee=V]");
  await expect(p.locator("#bee11")).toContainText("Bomber");
});
test("both catalog layouts drop onto empty cells and store displaced bees with one-step undo", async ({
  page: p,
}) => {
  await open(p);
  for (const [i, view] of ["grid", "rows"].entries()) {
    await expect(p.locator("#grid")).toHaveText(view);
    if (view === "rows")
      await expect(p.locator(basic + " span")).toHaveText([
        "Colorless · Common",
        "×1.2 pollen",
      ]);
    await p.dragAndDrop(basic, cell(i));
    await expect(p.locator(cell(i))).toHaveAccessibleName(/Basic/);
    await expect(p.locator("#beeDetail")).toBeHidden();
    await p.click("#grid");
  }
  await p.dragAndDrop("[data-bee=V]", cell(0));
  await expect(p.locator(cell(0))).toHaveAccessibleName(/Bomber/);
  await expect(p.locator("#stored .bees .arm")).toHaveAccessibleName(/Basic/);
  await p.click("#undo");
  await expect(p.locator("#stored .bees")).toHaveCount(0);
  await expect(p.locator(cell(0))).toHaveAccessibleName(/Basic/);
  await p.click("#undo");
  await expect(p.locator(cell(1))).toHaveAccessibleName(/Empty/);
});
for (const [width, height] of [
  [1366, 800],
  [970, 720],
  [390, 844],
  [844, 390],
] as const) {
  test(
    "tool options preserve fitted and zoomed hive at " + width,
    async ({ page: p }) => {
      await p.setViewportSize({ width, height });
      await open(p);
      await p.locator("#canvas").focus();
      await expect(p.locator("#canvas")).toHaveCSS("outline-style", "none");
      await expect(p.locator(".levelTag").first()).toHaveCSS(
        "user-select",
        "none",
      );
      await expect(p.locator("#keys svg")).toHaveCount(1);
      for (const zoom of [100, 125]) {
        if (zoom === 125) {
          const menu = p.locator("#zoomMenu");
          if (await menu.isVisible()) await menu.click();
          await p.click("#plus");
          await expect(p.locator("#scale")).toHaveText("125%");
          if (await menu.isVisible()) await menu.click();
        }
        const before = await geometry(p);
        for (const t of ["q", "b", "u"]) {
          await p.click("[data-tool=" + t + "]");
          await p.click("#tune");
          await expect(p.locator("#statPanel")).toBeVisible();
          expect(await geometry(p)).toEqual(before);
          await p.click("#closeStat");
        }
        await p.click("[data-tool=v]");
        if (width > 960) {
          await p.click("#foldBelt");
          expect(await geometry(p)).toEqual(before);
          await p.click("#foldBelt");
        }
        await p.click("#keys");
        await expect(p.locator("#settings10")).toBeVisible();
        await p.keyboard.press("Escape");
        expect(await geometry(p)).toEqual(before);
      }
    },
  );
}
test.describe("Mobile catalog", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("a tap opens details, a swipe scrolls, holding lifts the bee and closes the sheet", async ({
    page: p,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Touch injection uses CDP");
    await open(p);
    const before = await geometry(p);
    const session = await p.context().newCDPSession(p);
    const send = (
      type: "touchStart" | "touchMove" | "touchEnd",
      x = 0,
      y = 0,
    ) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    const center = async (s: string) => {
      const r = (await p.locator(s).boundingBox())!;
      return [r.x + r.width / 2, r.y + r.height / 2] as const;
    };
    await p.tap("#pick");
    await p.tap(basic);
    await expect(p.locator("#beeHint")).toBeHidden();
    await expect(p.locator("#beeDetail")).toBeVisible();
    await p.tap("#closeBee");
    expect(await geometry(p)).toEqual(before);
    const [x, y] = await center("[data-bee=V]");
    await send("touchStart", x, y);
    for (let i = 1; i <= 7; i++) await send("touchMove", x, y - 16 * i);
    await send("touchEnd");
    await expect
      .poll(() => p.locator("#catalog").evaluate((el) => el.scrollTop))
      .toBeGreaterThan(20);
    await expect(p.locator("#bees")).toBeVisible();
    await p.tap("#trace");
    await expect(p.locator("#stored")).toBeVisible();
    await p.tap("#pick");
    await p.fill("#query", "Basic Bee");
    await p.locator("#query").blur();
    await p.locator(basic).scrollIntoViewIfNeeded();
    await send("touchStart", ...(await center(basic)));
    await expect(p.locator("#catalogDrag")).toBeVisible({ timeout: 1000 });
    await expect(p.locator("#bees")).toBeHidden();
    expect(await geometry(p)).toEqual(before);
    await send("touchMove", ...(await center(cell(22))));
    await send("touchEnd");
    await expect(p.locator(cell(22))).toHaveAccessibleName(/Basic/);
  });
});

test("canvas shortcuts stay together when resized and open native files and image export", async ({
  page: p,
}) => {
  await open(p);
  for (const width of [1600, 1190, 970, 390, 320]) {
    await p.setViewportSize({ width, height: 800 });
    await expect(p.locator("#zoomMenu")).toBeVisible({ visible: width < 1200 });
    const rects = await p
      .locator(".boardHead .bar > button:visible")
      .evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().toJSON()),
      );
    for (const [i, r] of rects.entries()) {
      expect(r.right).toBeLessThanOrEqual(width);
      if (i) expect(r.left).toBeGreaterThanOrEqual(rects[i - 1].right);
      expect(
        Math.abs(r.y + r.height / 2 - rects[0].y - rects[0].height / 2),
      ).toBeLessThan(2);
    }
  }
  const choosing = p.waitForEvent("filechooser");
  await p.click("#openLocal");
  const picker = await choosing;
  await expect(picker.element().getAttribute("accept")).resolves.toContain(
    ".bssc,.json",
  );
  await picker.setFiles([]);
  await p.click("#shareImage");
  await expect(p.locator("#export13")).toBeVisible();
});

test("catalog and canvas controls keep their geometry at narrow widths and with overflowing tabs", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 1366, height: 800 });
  await open(p);
  const searches = [];
  for (const pane of ["beePane", "equipPane", "comboPane"]) {
    await p.click("[data-category=" + pane + "]");
    searches.push(
      await p
        .locator("#" + pane + " .searchRow :is(button,input)")
        .evaluateAll((els) =>
          els.map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x, y, width, height];
          }),
        ),
    );
  }
  expect(searches[1]).toEqual(searches[0]);
  expect(searches[2]).toEqual(searches[0]);
  await p.click(cell(45));
  for (const width of [1660, 1440, 1320, 1110, 970, 390, 320]) {
    await p.setViewportSize({ width, height: 800 });
    // Let the resize observer switch between inline and popover zoom controls.
    await p.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    await expect(p.locator("#selection")).toBeVisible();
    const head = (await p.locator(".boardHead").boundingBox())!;
    const caption = (await p.locator("#selection").boundingBox())!;
    expect(caption.x - head.x).toBeCloseTo(8, 0);
    const buttons = await p
      .locator(
        ".boardHead .bar > button:visible,.boardHead #zoomControls button:visible",
      )
      .evaluateAll((els) =>
        els.map((e) => {
          const { y, height, right } = e.getBoundingClientRect();
          return { y, height, right };
        }),
      );
    expect(buttons.length).toBeGreaterThanOrEqual(7);
    for (const button of buttons) {
      expect(button.height).toBe(36);
      expect(button.y).toBe(buttons[0]!.y);
      expect(button.right).toBeLessThanOrEqual(head.x + head.width);
      expect(button.y + button.height).toBeLessThanOrEqual(caption.y);
    }
  }
  await p.setViewportSize({ width: 1366, height: 800 });
  const add = p.locator("#tabs6 [data-op=new]");
  async function checkGap() {
    // The active tab scrolls into view on the next animation frame.
    await expect
      .poll(() =>
        p.locator("#tabs6").evaluate((el) => {
          const last = el
            .querySelector("#tabList .doc6:last-child")!
            .getBoundingClientRect();
          const plus = el
            .querySelector("[data-op=new]")!
            .getBoundingClientRect();
          return Math.abs(
            plus.left - last.right - parseFloat(getComputedStyle(el).columnGap),
          );
        }),
      )
      .toBeLessThan(1);
    const plus = (await add.boundingBox())!;
    expect(plus.x + plus.width).toBeLessThanOrEqual(p.viewportSize()!.width);
  }
  await checkGap();
  await add.click();
  await checkGap();
  const before = await geometry(p);
  const button = (await add.boundingBox())!;
  for (let i = 0; i < 12; i++) await add.click();
  expect(
    await p.locator("#tabList").evaluate((e) => e.scrollWidth > e.clientWidth),
  ).toBe(true);
  await checkGap();
  expect(await add.boundingBox()).toMatchObject({
    y: button.y,
    height: button.height,
  });
  expect(await geometry(p)).toEqual(before);
  await p.setViewportSize({ width: 390, height: 800 });
  await add.click();
  await checkGap();
});

test("Help and question mark open Keybindings after General", async ({
  page: p,
}) => {
  await open(p);
  await p.click("#openPrefs10");
  await p.keyboard.press("Escape");
  await p.click("[data-menu8=Help]");
  await p.click("#pop8 [data-op=shortcuts]");
  for (const attempt of [1, 2]) {
    if (attempt === 2) await p.keyboard.press("?");
    await expect(p.locator("#cats10 [aria-pressed=true]")).toHaveText(
      "Keybindings",
    );
    await expect(p.locator("#content10 [data-key10]").first()).toBeVisible();
    await p.keyboard.press("Escape");
    await expect(p.locator("#settings10")).toBeHidden();
    await expect(p.locator("#search10")).not.toBeFocused();
  }
});
test.describe("Mobile sheet dismissal", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("tap the exposed hive or pull the grip down on either panel", async ({
    page: p,
  }) => {
    await open(p);
    const session = await p.context().newCDPSession(p);
    for (const [toggle, panel] of [
      ["#pick", "#bees"],
      ["#trace", "#links"],
    ] as const) {
      await p.tap(toggle);
      await expect(p.locator(panel)).toBeVisible();
      // After the sheet settles, y=250 can hit the Beequips tab.
      const exposed = p.locator("#dismissPanel");
      const bounds = (await exposed.boundingBox())!;
      await exposed.tap({ position: { x: bounds.width / 2, y: 24 } });
      await expect(p.locator(panel)).toBeHidden();
      await expect(p.locator("#undo")).toBeDisabled();
      await p.tap(toggle);
      const grip = p.locator(panel + " .sheetGrip");
      await grip.hover();
      const b = (await grip.boundingBox())!;
      const x = b.x + b.width / 2,
        y = b.y + b.height / 2;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + 80 }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await expect(p.locator(panel)).toBeHidden();
    }
  });
});
