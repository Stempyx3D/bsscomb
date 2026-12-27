import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const cell = (i: number) => '[data-cell="' + i + '"]';
const tool = (key: string) => '[data-tool="' + key + '"]';
const field = (key: string) => '[data-field="' + key + '"]';
const basic = "[data-bee=B]",
  bomber = "[data-bee=V]";
async function center(p: Page, selector: string) {
  const b = (await p.locator(selector).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}
async function state(p: Page) {
  await p.click("[data-menu8=File]");
  const pending = p.waitForEvent("download");
  await p.click("#pop8 [data-op=save8]");
  return JSON.parse(await readFile(await (await pending).path(), "utf8")).state;
}
async function attach(p: Page, i: number) {
  await p.click("#stockCount");
  await p.click("#newGear");
  await p.fill("[name=gearName]", "One");
  await p.fill("[name=stats]", "Pollen = +2%");
  await p.click("#inventoryDialog [type=submit]");
  await p.dragAndDrop("#stored .beequips .arm", cell(i));
  await expect(p.locator(cell(i))).toHaveAccessibleName(/One/);
}
test.beforeEach(async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  await p.goto("/");
  await p.click("#go17");
});
test("nine tools, single and double click, live properties and brush modes", async ({
  page: p,
}) => {
  expect(
    await p
      .locator("#belt [data-tool]")
      .evaluateAll((es) => es.map((e) => e.getAttribute("data-tool"))),
  ).toEqual([..."viqbguleh"]);
  await p.click(cell(21));
  await p.fill("#findBee", "Bomber Bee");
  await p.keyboard.press("Enter");
  await expect(p.locator(cell(21))).toHaveAccessibleName(/Bomber/);
  await p.click(cell(21));
  await expect(p.locator("#beeDetail")).toBeHidden();
  for (const id of ["editStats", "bin", "lockSlot"])
    await expect(p.locator("#" + id)).toBeVisible();
  await p.click("#editStats");
  await p.fill("#beeEdit " + field("level"), "20");
  await p.click("#closeBee");
  await expect(p.locator(cell(21))).toHaveAccessibleName(/Level 20/);
  await p.dblclick(cell(21));
  await p.fill("#beeEdit " + field("level"), "21");
  await p.check("#beeEdit " + field("gifted"));
  await p.selectOption("#beeEdit " + field("mutation"), "Attack");
  await expect(p.locator("#beeEdit " + field("amount"))).toHaveCount(0);
  await p.click("#closeBee");
  await attach(p, 21);
  await p.click(tool("i"));
  await p.click(cell(21));
  await expect(p.locator(tool("q"))).toHaveAttribute("aria-pressed", "true");
  await expect(p.locator("#overrideBrush")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await p.click(cell(45));
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Basic/);
  await p.click(cell(3));
  const painted = (await state(p)).traits[3];
  expect(painted).toMatchObject({
    gifted: true,
    level: 21,
    mutation: "Attack",
  });
  expect(painted).not.toHaveProperty("amount");
  expect(painted).not.toHaveProperty("beequip");
  await p.click("#tune");
  await p.uncheck("#advancedBrush");
  await expect(p.locator("#advancedFields")).toBeHidden();
  await p.click("#closeStat");
  await p.click(cell(4));
  await expect(p.locator(cell(4))).not.toHaveAccessibleName(/Attack/);
  await p.click("#tune");
  await p.check("#advancedBrush");
  await expect(p.locator("#advancedFields " + field("level"))).toHaveValue(
    "21",
  );
  await p.check("#keepStats");
  await p.click("#closeStat");
  await p.click("#overrideBrush");
  await p.click(cell(45));
  await expect(p.locator(cell(45))).toHaveAccessibleName(
    /Bomber.*Level 17.*Gifted.*Ability rate/,
  );
  await p.click("#undo");
  for (const b of [basic, bomber]) {
    await p.click(tool("i"));
    await p.click(b);
    await expect(p.locator("#bee11")).toContainText(
      b === basic ? "Basic" : "Bomber",
    );
    await p.click("#tune");
    await expect(p.locator("#advancedFields " + field("mutation"))).toHaveValue(
      "",
    );
    await p.click("#closeStat");
    await p.click("#grid");
  }
});
test("Shift and Alt, grouped moves, marquee, warning and cancellation", async ({
  page: p,
}) => {
  await p.dragAndDrop(basic, cell(20));
  await p.dragAndDrop(bomber, cell(21));
  for (const i of [20, 21]) await p.click(cell(i), { modifiers: ["Shift"] });
  await expect(p.locator(".multi")).toHaveCount(2);
  await p.click(cell(20), { modifiers: ["Alt"] });
  await expect(p.locator(".multi")).toHaveCount(1);
  await p.keyboard.press("Escape");
  await expect(p.locator(".multi")).toHaveCount(0);
  const a = await center(p, cell(20)),
    b = await center(p, cell(21));
  await p.keyboard.down("Shift");
  await p.mouse.move(a.x - 14, a.y + 12);
  await p.mouse.down();
  await p.mouse.move(b.x + 12, b.y - 12);
  await expect(p.locator("#marquee")).toBeVisible();
  await p.mouse.up();
  await p.keyboard.up("Shift");
  await expect(p.locator(".multi")).toHaveCount(2);
  await p.dragAndDrop(cell(20), cell(45));
  await p.click("#keepCombo");
  await expect(p.locator(cell(21))).toHaveAccessibleName(/Bomber/);
  await p.dragAndDrop(cell(20), cell(45));
  await p.click("#breakCombo");
  await expect(p.locator(cell(46))).toHaveAccessibleName(/Bomber/);
  await expect(p.locator(".multi")).toHaveCount(2);
  await p.locator("#canvas").click({ position: { x: 10, y: 10 } });
  await expect(p.locator(".multi")).toHaveCount(0);
  await p.click("#undo");
  await expect(p.locator(cell(21))).toHaveAccessibleName(/Bomber/);
});
test("locked targets reject select swaps, overrides and catalog drops", async ({
  page: p,
}) => {
  await p.dragAndDrop(bomber, cell(11));
  await p.click(tool("l"));
  await p.click(cell(45));
  await p.click(tool("v"));
  const before = await state(p);
  await p.dragAndDrop(cell(11), cell(45));
  await p.dragAndDrop(cell(45), cell(11));
  await p.dragAndDrop(bomber, cell(45));
  await p.click(tool("i"));
  await p.click(bomber);
  await p.click("#overrideBrush");
  await p.click(cell(45));
  expect(await state(p)).toEqual(before);
});
test("single bee storage, occupied catalog drops, separate gear and Undo", async ({
  page: p,
}) => {
  await attach(p, 45);
  const before = await state(p);
  await p.dragAndDrop(bomber, cell(45));
  const replaced = await state(p);
  expect(replaced.inventory).toHaveLength(2);
  expect(replaced.inventory[0]).toEqual(before.traits[45].beequip);
  expect(replaced.inventory[1].id).toBe(before.traits[45].id);
  expect(replaced.inventory[1]).not.toHaveProperty("beequip");
  await p.click("#undo");
  expect(await state(p)).toEqual(before);
  await p.dragAndDrop(cell(45), "#canvas", {
    targetPosition: { x: 12, y: 10 },
  });
  await p.click("#breakCombo");
  const next = await state(p);
  expect(next.inventory).toEqual(replaced.inventory);
  expect(next.h[45]).toBe("-");
  await p.click("#undo");
  expect(await state(p)).toEqual(before);
});
test("combo Catalog details, free bee reuse, held movement and equipment storage", async ({
  page: p,
}) => {
  await p.click(cell(0));
  await p.fill("#findBee", "Precise");
  await p.keyboard.press("Enter");
  const before = await state(p);
  await p.click("[data-category=comboPane]");
  await p.fill("#cq", "The Furious");
  for (const view of ["grid", "rows"]) {
    await expect(p.locator("#grid")).toHaveText(view);
    await p.hover(".comboOpen");
    await expect(p.locator("#beeHint")).toContainText("Critical chance");
    await p.click(".comboOpen");
    await expect(p.locator("#beeHeading")).toHaveText("The Furious");
    await p.click("#closeBee");
    await p.click("#grid");
  }
  const drop = () => p.dragAndDrop(".comboOpen", cell(22));
  await drop();
  await expect(p.locator("#reuse11")).toContainText("Precise");
  await p.keyboard.press("Escape");
  expect(await state(p)).toEqual(before);
  await drop();
  await p.click("#new11");
  const added = await state(p);
  expect(added.traits[0]).toEqual(before.traits[0]);
  expect(added.h.filter((code: string) => code === "n")).toHaveLength(2);
  await p.click("#undo");
  await drop();
  await p.click("#old11");
  const after = await state(p);
  expect(after.combos).toHaveLength(2);
  expect(after.traits[after.h.indexOf("n")].id).toBe(before.traits[0].id);
  await p.click("#undo");
  expect(await state(p)).toEqual(before);
  const point = await p
    .locator(".comboContour path:last-child")
    .evaluate((e: SVGPathElement) => {
      const q = e
        .getPointAtLength(e.getTotalLength() * 0.41)
        .matrixTransform(e.getScreenCTM()!);
      return [q.x, q.y] as const;
    });
  await p.mouse.click(...point);
  await expect(p.locator("#beeHeading")).toHaveText("Basic Squad");
  await p.click("#closeBee");
  await attach(p, 45);
  const start = await center(p, cell(45)),
    end = await center(p, cell(35));
  async function hold() {
    await p.mouse.move(start.x, start.y);
    await p.mouse.down();
    await expect(p.locator("#holdRing")).toBeVisible();
    await expect(p.locator("#stashZone")).toBeVisible();
  }
  await hold();
  await p.mouse.move(end.x, end.y);
  await expect(p.locator("#singleGhost")).toBeVisible();
  await p.mouse.up();
  await expect(p.locator(cell(35))).toHaveAccessibleName(/Basic.*One/);
  await p.click("#undo");
  await hold();
  const zone = (await p.locator("#canvas").boundingBox())!;
  await p.mouse.move(zone.x + 12, zone.y + 8);
  await p.mouse.up();
  const stored = await state(p);
  expect(stored.inventory[1].members.map((b: { id: string }) => b.id)).toEqual(
    before.combos[0].members,
  );
  expect(stored.inventory[0].name).toBe("One");
  expect(stored.inventory[1].members[0]).not.toHaveProperty("beequip");
});
test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("single tap selects, double tap opens compact editor", async ({
    page: p,
  }) => {
    await p.tap(cell(47));
    await expect(p.locator("#editStats")).toBeVisible();
    await expect(p.locator("#beeDetail")).toBeHidden();
    await p.tap(cell(47));
    await expect(p.locator("#beeEdit")).toBeVisible();
    await expect(p.locator("#beeEdit")).toContainText("C1");
    await expect(p.locator("#beeProfile .giftBonus")).toBeVisible();
    await expect(p.locator("#applyBee,.profileMods")).toHaveCount(0);
  });
  for (const via of ["double tap", "pencil"]) {
    test(
      "edit a bee through " + via + " with the mobile keyboard open",
      async ({ page: p }) => {
        const level = p.locator("#beeEdit " + field("level"));
        await p.tap(cell(47));
        await p.tap(via === "pencil" ? "#editStats" : cell(47));
        await expect(p.locator("#beeProfile .giftBonus")).toBeInViewport();
        await level.tap();
        await p.setViewportSize({ width: 390, height: 456 });
        await expect(level).toBeFocused();
        await expect(level).toBeInViewport();
        await level.fill("19");
        await level.press("Enter");
        await p.setViewportSize({ width: 390, height: 844 });
        await expect(p.locator("#beeProfile .giftBonus")).toBeInViewport();
        await p.tap("#closeBee");
        await expect(p.locator("#beeDetail")).toBeHidden();
        await expect(p.locator(cell(47))).toHaveAccessibleName(/Level 19/);
        await p.tap(cell(47));
        await p.tap("#editStats");
        await expect(level).toHaveValue("19");
      },
    );
  }
  test("Multi, Box, Clear, combo hold, and touch Catalog placement", async ({
    page: p,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Touch injection uses CDP");
    const session = await p.context().newCDPSession(p);
    const send = (
      type: "touchStart" | "touchMove" | "touchEnd",
      point?: { x: number; y: number },
    ) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: point ? [point] : [],
      });
    await p.tap("[data-select=multi]");
    await p.tap(cell(45));
    await p.tap(cell(46));
    await p.tap(cell(45));
    await expect(p.locator(".multi")).toHaveCount(1);
    await p.tap("#clearSelection");
    await p.tap("[data-select=box]");
    const a = await center(p, cell(45)),
      b = await center(p, cell(46));
    await send("touchStart", { x: a.x - 12, y: a.y + 10 });
    await send("touchMove", { x: b.x + 12, y: b.y - 10 });
    await send("touchEnd");
    await expect(p.locator(".multi")).toHaveCount(2);
    await p.tap("#clearSelection");
    await expect(p.locator(".multi")).toHaveCount(0);
    await send("touchStart", a);
    await expect(p.locator("#holdRing")).toBeVisible();
    expect((await center(p, "#holdRing")).y).toBeLessThan(a.y - 30);
    await expect(p.locator("#stashZone")).toBeVisible();
    await send("touchMove", await center(p, cell(35)));
    await send("touchEnd");
    await expect(p.locator(cell(35))).toHaveAccessibleName(/Basic/);
    await expect(p.locator(cell(39))).toHaveAccessibleName(/Basic/);
    await p.tap("#pick");
    await p.tap("[data-category=comboPane]");
    await p.fill("#cq", "The Furious");
    await p.locator("#cq").blur();
    await send("touchStart", await center(p, ".comboOpen"));
    await expect(p.locator("#bees")).toBeHidden();
    await send("touchMove", await center(p, cell(22)));
    await send("touchEnd");
    await expect(p.locator("#board [aria-label*=Critical]")).toHaveCount(3);
  });
});

test("Delete uses the selection, protects text and locks, and undoes as one edit", async ({
  page: p,
}) => {
  await p.dragAndDrop(basic, cell(20));
  await p.dragAndDrop(bomber, cell(21));
  await attach(p, 20);
  await p.click(cell(20));
  await p.fill("#query", "basic");
  await p.press("#query", "Home");
  await p.press("#query", "Delete");
  await expect(p.locator("#query")).toHaveValue("asic");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Basic.*One/);
  await p.locator("#query").blur();
  await p.keyboard.press("Delete");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Empty/);
  await expect(p.locator("#stored .beequips .arm")).toHaveCount(1);
  await p.click("#undo");
  for (const i of [20, 21]) await p.click(cell(i), { modifiers: ["Shift"] });
  await p.keyboard.press("Delete");
  for (const i of [20, 21])
    await expect(p.locator(cell(i))).toHaveAccessibleName(/Empty/);
  await p.click("#undo");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Basic.*One/);
  await expect(p.locator(cell(21))).toHaveAccessibleName(/Bomber/);
  await p.click(cell(21));
  await p.click("#lockSlot");
  await p.keyboard.press("Delete");
  await expect(p.locator(cell(21))).toHaveAccessibleName(/Bomber/);
});

test("selection and level changes keep slots mounted and defer hidden combo cards", async ({
  page: p,
}) => {
  const combos = p.locator("#list .recipe");
  await expect(combos).toHaveCount(0);
  const original = await p.locator(cell(46)).elementHandle();
  await p.click(cell(45));
  await p.click("#editStats");
  await p.fill("#beeEdit " + field("level"), "22");
  await p.click("#closeBee");
  await expect(p.locator('[data-level-slot="45"] .levelTag')).toHaveText("22");
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Level 22/);
  expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(combos).toHaveCount(0);
  await p.click("[data-category=comboPane]");
  await expect(combos.first()).toBeVisible();
  expect(await combos.count()).toBeLessThan(60);
  await expect(p.locator("#list .comboGroup")).toHaveAttribute(
    "data-count",
    "204",
  );
  const last = await combos.last().elementHandle();
  await p.click("#undo");
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Level 17/);
  expect(await last!.evaluate((el) => el.isConnected)).toBe(true);
  await p.click("[data-category=beePane]");
  await p.click("#redo");
  await p.click("[data-category=comboPane]");
  await expect(combos.first()).toBeVisible();
  expect(await combos.count()).toBeLessThan(60);
  await expect(p.locator("#list .comboGroup")).toHaveAttribute(
    "data-count",
    "204",
  );
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Level 22/);
});

test("Live combo search distinguishes the renamed Hive Hustle and shows rewards separately", async ({
  page: p,
}) => {
  await p.click("[data-category=comboPane]");
  await p.fill("#cq", "Quick Converters");
  await expect(p.locator(".comboOpen")).toHaveCount(1);
  for (const [id, title] of [
    ["HC417", "Quick Converters"],
    ["HC463", "Hive Hustle"],
  ] as const) {
    await p.fill("#cq", id);
    await p.click(".comboOpen");
    await expect(p.locator("#beeHeading")).toContainText(title);
    await expect(p.locator("#beeProfile")).toContainText(
      "Convert amount / Convert amount %",
    );
    await p.click("#closeBee");
  }
  await p.fill("#cq", "HC502");
  await p.click(".comboOpen");
  for (const text of [
    "Culling Polygons",
    "Energy %",
    "All required bees",
    "5 × Micro-Converter",
    "+20% Triangulate pollen",
  ])
    await expect(p.locator("#beeProfile")).toContainText(text);
});

test("Gift brushing preserves bee artwork, refreshes the border and undoes in one step", async ({
  page: p,
}) => {
  const face = p.locator(cell(45) + " use");
  const original = await face.elementHandle();
  await p.click(tool("g"));
  const a = (await p.locator(cell(45)).boundingBox())!,
    b = (await p.locator(cell(46)).boundingBox())!;
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  await expect(p.locator(cell(46) + " .giftStroke")).toHaveCount(0);
  await p.mouse.up();
  await p.click("#undo");
  for (const i of [45, 46])
    await expect(p.locator(cell(i) + " .giftStroke")).toHaveCount(1);
  expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
});
