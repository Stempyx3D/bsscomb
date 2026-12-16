import { expect, test, type Page } from "@playwright/test";
async function start(p: Page) {
  await p.goto("/");
  await p.click("#go17");
}
const tab = "[data-category=equipPane]";
const card = "[data-template]";
const gear = "[data-template=festive-wreath]";
test("Beequip search, grid, rows, favorites and floating details", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 1366, height: 800 });
  await start(p);
  const geometry = () =>
    p
      .locator("#canvas,#board")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  const before = await geometry();
  await p.click(tab);
  await expect(p.locator(card)).toHaveCount(41);
  const tiles = await p
    .locator("#equipList .species")
    .evaluateAll((els) =>
      els.slice(0, 4).map((e) => e.getBoundingClientRect().toJSON()),
    );
  expect(tiles[0].width).toBeCloseTo(tiles[0].height, 0);
  expect(tiles[2].y).toBe(tiles[0].y);
  expect(tiles[3].y).toBeGreaterThan(tiles[0].y);
  await p.click("#equipPane .searchOptions");
  await p.selectOption("#gearCategory", "Beesmas");
  await p.selectOption("#gearColor", "Red");
  await expect(p.locator(card)).toHaveCount(2);
  await p.click("#equipPane .searchOptions");
  await p.fill("#gearQuery", "Festive Bee");
  await expect(p.locator(card)).toHaveCount(1);
  await p.hover(gear);
  for (const label of [
    "Festive Wreath",
    "Ticket Chance",
    "Festive Bee",
    "Level 10",
    "Limit 1",
    "Red",
  ])
    await expect(p.locator("#beeHint")).toContainText(label);
  await p.click("#grid");
  await expect(p.locator("#grid")).toHaveText("rows");
  await p.click(gear);
  for (const label of ["Festive Wreath", "Festive Mark", "Hive bonuses"])
    await expect(p.locator("#beeProfile")).toContainText(label);
  expect(await geometry()).toEqual(before);
  await expect(p.locator("#beeProfile")).not.toContainText(
    /Potential|Caustic only|Wax/,
  );
  await expect(
    p.locator('.requiredFace[aria-label="Festive Bee"] svg'),
  ).toBeVisible();
  await p.click("#closeBee");
  await p.click("[data-gear-star=festive-wreath]");
  await p.click("#equipPane .searchOptions");
  await p.click("#gearReset");
  await p.click("[data-favorites=gearCategory]");
  await expect(p.locator(card)).toHaveCount(1);
  await p.reload();
  await p.click(tab);
  await p.click("[data-favorites=gearCategory]");
  await expect(p.locator(gear)).toBeVisible();
});
test.describe("touch Beequip Catalog", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  test("tap opens details without hover or drag", async ({ page: p }) => {
    await start(p);
    await p.tap("#pick");
    await p.tap(tab);
    await p.fill("#gearQuery", "Pinecone");
    await p.tap("[data-template=pinecone]");
    await expect(p.locator("#beeHeading")).toHaveText("Pinecone");
    await expect(p.locator("#beeHint")).toBeHidden();
    await expect(p.locator("#catalogDrag")).toBeHidden();
    await p.tap("#closeBee");
    await p.tap("#grid");
    await expect(p.locator("#equipList .arm div")).toBeVisible();
  });
});
