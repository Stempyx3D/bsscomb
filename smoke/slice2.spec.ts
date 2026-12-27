import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const submit = "#inventoryDialog [type=submit]",
  bee = "#stored .bees .arm",
  gear = "#stored .beequips .arm",
  combo = "#stored .combos .arm";
const cell = (i: number) => '[data-cell="' + i + '"]';
async function start(p: Page) {
  await p.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  await p.goto("/");
  await p.click("#go17");
}
async function file(p: Page, op: string) {
  if (await p.locator("#more8").isVisible()) {
    await p.tap("#more8");
    await p.tap("[data-sub8=File]");
  } else await p.click("[data-menu8=File]");
  await p.click("#pop8 [data-op=" + op + "]");
}
async function save(p: Page, op = "save8") {
  const pending = p.waitForEvent("download");
  await file(p, op);
  const dl = await pending;
  expect(dl.suggestedFilename()).toMatch(
    op === "export" ? /\.json$/ : /\.bssc$/,
  );
  return JSON.parse(await readFile(await dl.path(), "utf8"));
}
async function open(p: Page, data: unknown, json = false) {
  const chooser = p.waitForEvent("filechooser");
  await file(p, json ? "json8" : "open8");
  await (
    await chooser
  ).setFiles({
    name: json ? "test.json" : "test.bssc",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
}
for (const json of [true, false]) {
  test(`legacy ${json ? "JSON" : "BSSC"} mutations survive edits and reopening`, async ({
    page: p,
  }) => {
    await start(p);
    const types = [
      "Attack",
      "Attack %",
      "Gather amount",
      "Gather amount %",
      "Convert amount",
      "Convert amount %",
      "Energy %",
      "Ability rate %",
      "Critical chance %",
      "Instant conversion %",
      "Bee movespeed %",
    ];
    const h = Array.from({ length: 50 }, (_, i) =>
      i < types.length ? "B" : "-",
    );
    const traits = h.map((code, i) => ({
      id: code === "-" ? undefined : "legacy-" + i,
      level: 17,
      gifted: false,
      mutation: types[i] ?? "",
      amount: code === "-" ? 0 : i + 1.5,
    }));
    const state = {
      h,
      traits,
      l: [],
      inventory: [],
      combos: [],
      preferred: null,
    };
    await open(
      p,
      {
        name: "Legacy",
        state,
        ...(json
          ? { version: 1 }
          : {
              format: "bsscomb",
              version: 3,
              snapshots: [{ name: "Original", state }],
            }),
      },
      json,
    );
    await expect(p.locator("#nameText")).toHaveText("Legacy");
    await p.dblclick(cell(0));
    const selector = p.locator("#beeEdit [data-field=mutation]");
    await expect(selector).toHaveValue("Attack");
    expect(
      await selector
        .locator("option")
        .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value)),
    ).toEqual(["", ...types]);
    await selector.selectOption("Attack %");
    await p.click("#closeBee");
    const op = json ? "export" : "save8";
    const exported = await save(p, op);
    expect(exported.state.traits[0]).toMatchObject({
      id: "legacy-0",
      mutation: "Attack %",
    });
    expect(exported.state.traits[0]).not.toHaveProperty("amount");
    for (let i = 1; i < types.length; i++)
      expect(exported.state.traits[i]).toMatchObject(traits[i]!);
    if (!json)
      expect(exported.snapshots[0].state.traits[0]).toMatchObject(traits[0]!);
    await open(p, { ...exported, name: "Reopened" }, json);
    await expect(p.locator("#nameText")).toHaveText("Reopened");
    expect((await save(p, op)).state.traits).toEqual(exported.state.traits);
  });
}
async function deposit(p: Page, index = 0) {
  await p.click("#stockCount");
  await p.click("#storeFrom");
  await p.selectOption("[name=source]", String(index));
  await p.click(submit);
}
async function gearItem(p: Page) {
  await p.click("#stockCount");
  await p.click("#newGear");
  await p.fill("[name=gearName]", "Test charm");
  await p.fill("[name=potential]", "4");
  await p.fill("[name=wax]", "Hard");
  await p.fill("[name=stats]", "Pollen = +3%\nAttack = +1");
  await p.click(submit);
}
test("stored rows and tiles, inline cancel, delete, undo and per-hive history", async ({
  page: p,
}) => {
  await start(p);
  await expect(p.locator("#stored .fold b")).toHaveText(["0", "0", "0"]);
  await deposit(p);
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Empty/);
  await p.click("[data-section=bees]");
  await expect(p.locator(bee)).toBeHidden();
  await p.click("[data-section=bees]");
  for (const view of ["grid", "rows"]) {
    await expect(p.locator("#inventoryGrid")).toHaveText(view);
    const before = await p.locator(".bees").boundingBox();
    await p.click("#stored .bin");
    await expect(p.locator(".confirmItem")).toContainText("Are you sure");
    if (view === "grid")
      expect(await p.locator(".confirmItem").boundingBox()).toEqual(before);
    await p.click("#stored [data-cancel]");
    await p.click("#stored .bin");
    await p.click("#stored [data-remove]");
    await expect(p.locator(bee)).toHaveCount(0);
    await p.click("#undo");
    await expect(p.locator(bee)).toHaveCount(1);
    await p.click("#inventoryGrid");
  }
  await file(p, "new");
  await expect(p.locator(bee)).toHaveCount(0);
  await p.click(".doc6:first-child [data-op=switch]");
  await expect(p.locator(bee)).toHaveCount(1);
  await p.click("#redo");
  await expect(p.locator(bee)).toHaveCount(0);
  await p.click("#undo");
  await expect(p.locator("#saveState")).toContainText("Saved locally");
  await p.reload();
  await expect(p.locator(bee)).toHaveCount(1);
  await p.click("#undo");
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Basic/);
});
test("desktop hold selects once, mixed counts, cancel and atomic delete", async ({
  page: p,
}) => {
  await start(p);
  await p.dragAndDrop("[data-bee=B]", cell(0));
  await deposit(p, 6);
  await deposit(p);
  await gearItem(p);
  await p.hover(bee);
  await p.mouse.down();
  await expect(p.locator(bee)).toHaveAttribute("aria-pressed", "true");
  await p.mouse.up();
  await p.click(gear);
  await p.click(combo);
  await p.click("#deleteStored");
  await expect(p.locator("#inventoryDialog dd")).toHaveText(["1", "1", "1"]);
  await p.click("#inventoryDialog [data-cancel]");
  await expect(p.locator("#deleteStored")).toContainText("3");
  await p.click("#deleteStored");
  await p.click(submit);
  await expect(p.locator("[data-stored]")).toHaveCount(0);
  await p.click("#undo");
  await expect(p.locator("[data-stored]")).toHaveCount(3);
});
test("round-trip individual properties, equipment, membership, stored combos and locks", async ({
  page: p,
}) => {
  await start(p);
  const initial = await save(p);
  expect(initial.version).toBe(3);
  const first = initial.state.traits[45];
  expect(initial.state.combos[0].members).toContain(first.id);
  await gearItem(p);
  await p.click(gear);
  await p.fill("[name=potential]", "5");
  await p.click(submit);
  await p.dragAndDrop(gear, cell(0));
  await expect(p.locator(gear)).toHaveCount(1);
  await p.dragAndDrop(gear, cell(45));
  await expect(p.locator(gear)).toHaveCount(0);
  await deposit(p, 6);
  await p.click(combo);
  await p.locator("[name=level]").first().fill("22");
  await p.click(submit);
  const stored = await save(p, "as8");
  const [charm, squad] = stored.state.inventory;
  expect(squad.members[0]).not.toHaveProperty("beequip");
  expect(squad.members[0]).toMatchObject({
    ...first,
    level: 22,
  });
  expect(charm).toMatchObject({
    kind: "beequips",
    potential: 5,
    wax: "Hard",
    stats: [
      { name: "Pollen", value: "+3%" },
      { name: "Attack", value: "+1" },
    ],
  });
  await open(p, stored);
  await expect(p.locator(".doc6")).toHaveCount(2);
  await p.dragAndDrop(combo, cell(45));
  await expect(p.locator(cell(45))).toHaveAccessibleName(/Level 22/);
  await p.click("#undo");
  await expect(p.locator(combo)).toHaveCount(1);
  await p.click("#redo");
  await p.dragAndDrop(gear, cell(45));
  await p.click("[data-tool=l]");
  await p.click(cell(49));
  const active = await save(p);
  expect(active.state.combos).toEqual(initial.state.combos);
  expect(active.state.l).toEqual([49]);
  expect(active.state.traits[45].beequip).toEqual(charm);
  await open(p, active);
  await expect(p.locator(".doc6")).toHaveCount(3);
  expect((await save(p)).state).toEqual(active.state);
  await deposit(p);
  await p.click(bee);
  await p.fill("[name=level]", "18");
  await p.uncheck("[name=gifted]");
  await p.selectOption("[name=mutation]", "Attack");
  await expect(p.locator("[name=amount]")).toHaveCount(0);
  await p.click(submit);
  const saved = await save(p);
  expect(saved.state.inventory[0]).toEqual(charm);
  expect(saved.state.inventory[1]).not.toHaveProperty("amount");
  expect(saved.state.inventory[1]).toMatchObject({
    id: first.id,
    level: 18,
    mutation: "Attack",
    gifted: false,
  });
  await open(p, saved);
  await expect(p.locator(".doc6")).toHaveCount(4);
  await p.click("#inventoryGrid");
  await p.dragAndDrop(bee, cell(49));
  await expect(p.locator(bee)).toHaveCount(1);
  await p.dragAndDrop(bee, cell(0));
  expect((await save(p)).state.traits[0]).toMatchObject({
    id: first.id,
    level: 18,
  });
  await expect(p.locator(gear)).toHaveCount(1);
  await p.dragAndDrop(gear, cell(0));
  expect((await save(p)).state.traits[0]).toMatchObject({
    beequip: active.state.traits[45].beequip,
  });
});
test("open older projects and JSON, validate before mutating, explicit image formats", async ({
  page: p,
}) => {
  await start(p);
  const layout = await save(p, "export");
  expect(layout.state.inventory).toBeUndefined();
  await open(p, layout, true);
  await expect(p.locator(".doc6")).toHaveCount(2);
  const old = {
    ...layout,
    format: "bsscomb",
    name: "Legacy",
    snapshots: [{ name: "Before", state: layout.state }],
  };
  delete old.state.traits[45].id;
  await open(p, old);
  await expect(p.locator(".doc6")).toHaveCount(3);
  const upgraded = await save(p);
  expect(upgraded.name).toBe("Legacy");
  expect(upgraded.state.traits[45].id).toBeTruthy();
  expect(upgraded.snapshots[0].state.inventory).toEqual([]);
  await open(p, upgraded);
  await expect(p.locator(".doc6")).toHaveCount(4);
  const cells = Array(50).fill(null);
  cells[1] = {
    ...layout.state.traits[45],
    id: "individual",
    code: "B",
    locked: true,
  };
  await open(p, {
    format: "bsscomb",
    version: 2,
    state: { name: "Older", cells, priority: [] },
  });
  await expect(p.locator(cell(1))).toHaveAccessibleName(/locked/);
  expect((await save(p)).state.traits[1].id).toBe("individual");
  upgraded.snapshots[0].state.inventory = [
    { ...upgraded.snapshots[0].state.traits[45], kind: "bees", code: "B" },
  ];
  await open(p, upgraded);
  await expect(p.locator("#notice8")).toContainText("Could not open");
  await expect(p.locator(".doc6")).toHaveCount(5);
  await expect(p.locator(cell(1))).toHaveAccessibleName(/locked/);
  for (const op of ["svg8", "png8"]) {
    await file(p, op);
    await expect(p.locator("#" + op)).toHaveAttribute("aria-pressed", "true");
    await p.keyboard.press("Escape");
  }
});
test.describe("Mobile inventory", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 720 } });
  test("Select is distinct from scroll and hold to drag", async ({
    page: p,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Touch injection uses CDP");
    await start(p);
    await p.tap("#trace");
    for (let i = 0; i < 5; i++) await deposit(p);
    await gearItem(p);
    await p.tap("#inventoryGrid");
    await p.tap("#selectStored");
    await p.locator(bee).first().tap();
    await p.tap("#deleteStored");
    await expect(p.locator("#inventoryDialog dd")).toHaveText(["1", "0", "0"]);
    await p.tap("#inventoryDialog [data-cancel]");
    await p.tap("#selectStored");
    const session = await p.context().newCDPSession(p);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      x = 0,
      y = 0,
    ) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    const center = async (s: string) => {
      const b = (await p.locator(s).first().boundingBox())!;
      return [b.x + b.width / 2, b.y + b.height / 2] as const;
    };
    const [x, y] = await center(bee);
    await touch("touchStart", x, y);
    for (let i = 1; i <= 6; i++) await touch("touchMove", x, y - i * 15);
    await touch("touchEnd");
    await expect
      .poll(() => p.locator("#stored").evaluate((el) => el.scrollTop))
      .toBeGreaterThan(20);
    await expect(p.locator("#links")).toBeVisible();
    await p.locator(bee).first().scrollIntoViewIfNeeded();
    await touch("touchStart", ...(await center(bee)));
    await expect(p.locator("#catalogDrag")).toBeVisible({ timeout: 1500 });
    await expect(p.locator("#links")).toBeHidden();
    await touch("touchMove", ...(await center(cell(22))));
    await touch("touchEnd");
    await expect(p.locator(cell(22))).toHaveAccessibleName(/Basic/);
    await p.tap("#trace");
    await expect(p.locator(bee)).toHaveCount(4);
    await p.tap("#hide");
    const saved = await save(p);
    expect(saved.state.inventory).toHaveLength(5);
    await open(p, saved);
    await expect(p.locator(".doc6")).toHaveCount(2);
    await p.tap("#trace");
    await expect(p.locator(bee)).toHaveCount(4);
    await expect(p.locator(gear)).toHaveCount(1);
  });
});
