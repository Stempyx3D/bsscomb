import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
const cell = (i: number) => `[data-cell="${i}"]`,
  gear = "[data-template=bandage]",
  badge = '[data-equipped="45"]',
  stored = "#stored .beequips .arm";
async function center(p: Page, s: string) {
  const b = (await p.locator(s).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}
async function save(p: Page) {
  await p.click("[data-menu8=File]");
  const pending = p.waitForEvent("download");
  await p.click("#pop8 [data-op=as8]");
  const file = await pending;
  expect(file.suggestedFilename()).toMatch(/\.bssc$/);
  return JSON.parse(await readFile(await file.path(), "utf8"));
}
test.beforeEach(async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined }),
  );
  await p.goto("/");
  await p.click("#go17");
});
test("live targets, rejected drops, swap two rolls, reopen and undo", async ({
  page: p,
}) => {
  await p.click("[data-tool=l]");
  await p.click(cell(46));
  await p.click("[data-tool=v]");
  await p.click("[data-category=equipPane]");
  await p.hover(gear);
  await p.mouse.down();
  await p.hover(cell(46));
  await expect(p.locator(cell(46))).toHaveAttribute(
    "data-gear-state",
    "blocked",
  );
  await expect(p.locator("#gearReason")).toContainText("locked");
  await expect(p.locator(cell(45))).toHaveAttribute("data-gear-state", "ready");
  await expect(p.locator(cell(0))).toHaveAttribute("data-gear-state", "empty");
  await p.mouse.up();
  await expect(p.locator("[data-equipped]")).toHaveCount(0);
  await p.dragAndDrop(gear, cell(45));
  await p.click(badge);
  await expect(
    p.locator("#gearEdit fieldset, #gearEdit [type=submit]"),
  ).toHaveCount(0);
  await p.click("#unequip");
  await p.locator(stored).last().click();
  await p.fill("#inventoryDialog [name=potential]", "4");
  await p.fill("#inventoryDialog [name=wax]", "Hard, Soft");
  await p.fill("#inventoryDialog textarea", "Energy = +6%\nGather Amount = +4");
  await p.click("#inventoryDialog [type=submit]");
  await p
    .locator(stored)
    .last()
    .dragTo(p.locator(cell(45)));
  await p.click("#grid");
  await p.hover(gear);
  await p.mouse.down();
  await p.hover(cell(45));
  await expect(p.locator(cell(45))).toHaveAttribute("data-gear-state", "swap");
  await p.mouse.up();
  await expect(p.locator(stored)).toHaveCount(1);
  await p.click(badge);
  await p.click("#unequip");
  await p.locator(stored).last().click();
  await p.fill("#inventoryDialog [name=potential]", "2");
  await p.fill("#inventoryDialog textarea", "Energy = +7%");
  await p.click("#inventoryDialog [type=submit]");
  await p
    .locator(stored)
    .last()
    .dragTo(p.locator(cell(45)));
  const project = await save(p);
  const { inventory, traits } = project.state;
  expect(inventory[0]).toMatchObject({
    potential: 4,
    wax: "Hard, Soft",
    stats: [
      { name: "Energy", value: "+6%" },
      { name: "Gather Amount", value: "+4" },
    ],
  });
  expect(traits[45].beequip).toMatchObject({
    potential: 2,
    stats: [{ name: "Energy", value: "+7%" }],
  });
  expect(traits[45].beequip.id).not.toBe(inventory[0].id);
  const chooser = p.waitForEvent("filechooser");
  await p.click("[data-menu8=File]");
  await p.click("#pop8 [data-op=open8]");
  await (
    await chooser
  ).setFiles({
    name: "equipment.bssc",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(p.locator(".doc6")).toHaveCount(2);
  expect((await save(p)).state).toEqual(project.state);
  await p.dragAndDrop(stored, cell(45));
  expect((await save(p)).state.traits[45].beequip.potential).toBe(4);
  await p.click(badge);
  await p.click("#unequip");
  await expect(p.locator(stored)).toHaveCount(2);
  await p.click("#undo");
  await expect(p.locator(badge)).toBeVisible();
  await p.dblclick(cell(45));
  await p.fill("#beeEdit [data-field=level]", "2");
  await p.click("#closeBee");
  await expect(p.locator("#notice8")).toContainText("Requires level 3");
  await expect(p.locator(stored)).toHaveCount(2);
  await p.click("#undo");
  await p.click("[data-tool=b]");
  await p.fill("#brushStrip [data-field=level]", "1");
  await p.click(cell(45));
  await expect(p.locator(badge)).toHaveCount(0);
  await p.click("#undo");
  await expect(p.locator(badge)).toBeVisible();
});
test("equipped art is optional in PNG and self-contained SVG", async ({
  page: p,
}) => {
  await p.click("[data-category=equipPane]");
  await p.dragAndDrop(gear, cell(45));
  const hasSprite = await p.locator(badge + " image").count();
  await p.click("#shareImage");
  async function download(format: string, show: boolean) {
    await p.click("#" + format + "8");
    await p.setChecked("#imgbeequips", show);
    const pending = p.waitForEvent("download");
    await p.click("#download13");
    return readFile(await (await pending).path());
  }
  expect((await download("svg", false)).toString()).not.toContain(
    "<title>Bandage</title>",
  );
  const svg = (await download("svg", true)).toString();
  expect(svg).toContain("<title>Bandage</title>");
  if (hasSprite) expect(svg).toContain('<image href="data:image/');
  else expect(svg).toContain("<title>Bandage</title><svg");
  const withGear = await download("png", true);
  expect(withGear.subarray(1, 4).toString()).toBe("PNG");
  expect(withGear.equals(await download("png", false))).toBe(false);
});
test("drag equipped item to Inventory, undo and respect locks", async ({
  page: p,
}) => {
  await p.click("[data-category=equipPane]");
  await p.dragAndDrop(gear, cell(45));
  await expect(p.locator(badge + " circle")).toHaveCount(0);
  const original = (await save(p)).state.traits[45].beequip;
  await p.dragAndDrop(badge, "#links");
  await expect(p.locator(badge)).toHaveCount(0);
  expect((await save(p)).state.inventory[0]).toMatchObject(original);
  await p.click("#undo");
  await expect(p.locator(badge)).toBeVisible();
  await p.click("[data-tool=l]");
  await p.click(cell(45));
  await p.click("[data-tool=v]");
  await p.dragAndDrop(badge, "#links");
  await expect(p.locator(badge)).toBeVisible();
  await expect(p.locator(stored)).toHaveCount(0);
});
test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("pinned rejection banner and sheet collapse", async ({
    page: p,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "CDP touch");
    const session = await p.context().newCDPSession(p);
    const send = (
      type: "touchStart" | "touchMove" | "touchEnd",
      point?: { x: number; y: number },
    ) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: point ? [point] : [],
      });
    for (const [name, valid] of [
      ["Pinecone", false],
      ["Bandage", true],
    ] as const) {
      await p.tap("#pick");
      await p.tap("[data-category=equipPane]");
      await p.fill("#gearQuery", name);
      await p.locator("#gearQuery").blur();
      await send("touchStart", await center(p, "[data-template]"));
      await expect(p.locator("#bees")).toBeHidden();
      await send("touchMove", await center(p, cell(45)));
      if (!valid) {
        await expect(p.locator("#gearReason")).toContainText("Only for");
        const banner = (await p.locator("#gearReason").boundingBox())!;
        expect(banner.y).toBeLessThan(
          (await p.locator("#canvas").boundingBox())!.y + 20,
        );
      }
      await send("touchEnd");
      await expect(p.locator("[data-gear-state]")).toHaveCount(0);
      await expect(p.locator(badge)).toHaveCount(valid ? 1 : 0);
    }
    await p.tap(badge);
    await expect(p.locator("#gearEdit")).toBeVisible();
    await p.tap("#unequip");
    await p.tap("#trace");
    await p.locator(stored).scrollIntoViewIfNeeded();
    await send("touchStart", await center(p, stored));
    await expect(p.locator("#links")).toBeHidden();
    await send("touchMove", await center(p, cell(46)));
    await expect(p.locator(cell(46))).toHaveAttribute(
      "data-gear-state",
      "ready",
    );
    await send("touchEnd");
    await expect(p.locator('[data-equipped="46"]')).toBeVisible();
    await send("touchStart", await center(p, '[data-equipped="46"]'));
    await send("touchMove", await center(p, "#tabs6"));
    await send("touchEnd");
    await expect(p.locator("[data-equipped]")).toHaveCount(0);
    await expect(p.locator(stored)).toHaveCount(1);
  });
});
