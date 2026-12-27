import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const blend = { 20: "O", 26: "J", 31: "I" };
const badge = (i: number) => `[data-mutation-slot="${i}"]`;
const cell = (i: number) => `[data-cell="${i}"]`;
async function open(
  p: Page,
  bees: Record<number, string>,
  locks: number[] = [],
  rolls: Record<number, string> = {},
  gifted = true,
) {
  await p.goto("/");
  await p.click("#go17");
  const h = Array.from({ length: 50 }, (_, i) => bees[i] ?? "-");
  const traits = h.map((v, i) => ({
    id: v === "-" ? undefined : "bee-" + i,
    level: 18,
    gifted: v !== "-" && gifted,
    mutation: rolls[i] ?? "",
    amount: rolls[i] ? 4 : 0,
  }));
  await p.setInputFiles("#read8", {
    name: "Markers.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        name: "Markers",
        state: { h, traits, l: locks },
      }),
    ),
  });
  await expect(p.locator("#nameText")).toHaveText("Markers");
}
test("Brilliant Blend never draws over active combos and the catalog explains why", async ({
  page: p,
}) => {
  await open(p, { ...blend, 21: "t", 22: "m", 32: "a", 27: "V" });
  await expect(p.locator('[data-pattern-name="Limit Breakers"]')).toHaveCount(
    1,
  );
  await expect(p.locator('[data-pattern-name="Detonation Team"]')).toHaveCount(
    1,
  );
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(0);
  await p.click("[data-category=comboPane]");
  await p.fill("#cq", "Brilliant Blend");
  await p.click("#list .comboOpen");
  await expect(p.locator("#beeProfile")).toContainText("Conflict");
  await p.click('#beeProfile [data-op="fix10:68"]');
  await expect(p.locator("#stBody")).toContainText("Limit Breakers");
  await expect(p.locator("#stBody")).toContainText("Detonation Team");
});
test("a later active combo still blocks a previously detected suggestion", async ({
  page: p,
}) => {
  await open(p, { ...blend, 21: "d", 27: "D", 22: "H", 28: "L", 23: "G" });
  await expect(p.locator('[data-pattern-name="True Blue"]')).toHaveCount(1);
  await expect(p.locator('[data-recipe-index="68"]')).toHaveCount(0);
});
test("confirm before replacing a roll, cancel safely and undo the replacement", async ({
  page: p,
}) => {
  await open(p, blend, [], { 20: "Attack %" });
  await p.click(badge(20));
  await expect(p.locator("#stBody")).toContainText("Attack +4%");
  await expect(p.locator("#stBody")).toContainText("Ability rate +1%");
  await p.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Attack \+4%/);
  await p.click(badge(20));
  await p.click("#replaceMutation");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate \+1%/);
  await p.click("#undo");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Attack \+4%/);
});
test("one M changes just one bee, activates the combo on completion and supports Undo and Redo", async ({
  page: p,
}) => {
  await open(p, blend);
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(3);
  await p.click(badge(20));
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate \+1%/);
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(2);
  await p.locator(badge(26)).press("Enter");
  await p.locator(badge(31)).press("Space");
  const outline = p.locator('[data-pattern-name="Brilliant Blend"]');
  await expect(outline).toHaveCount(1);
  await expect(p.locator(".pending10")).toHaveCount(0);
  await p.click("#undo");
  await expect(p.locator(badge(31))).toBeVisible();
  await p.click("#redo");
  await expect(outline).toHaveCount(1);
  await p.click("[data-menu8=File]");
  const download = p.waitForEvent("download");
  await p.click("#pop8 [data-op=export]");
  const { state } = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  for (const j of [20, 26, 31])
    expect(state.traits[j]).toMatchObject({
      id: "bee-" + j,
      level: 18,
      gifted: true,
      mutation: "Ability rate %",
      amount: 1,
    });
});
test("pending combos compete for one bee without stacking duplicate targets", async ({
  page: p,
}) => {
  await open(p, { ...blend, 25: "K", 32: "E" });
  await expect(p.locator(".pending10")).toHaveCount(1);
  await expect(p.locator(badge(31))).toHaveCount(1);
});
test("slot labels leave M accessible without taking over the center of a bee", async ({
  page: p,
}) => {
  await open(p, blend);
  await p.click(cell(20));
  await expect(p.locator("#selection")).toContainText("Fuzzy");
  const marker = p.locator(badge(20));
  const bounds = (await marker.boundingBox())!;
  const slot = (await p.locator(cell(20)).boundingBox())!;
  expect(bounds.x).toBeGreaterThan(slot.x + slot.width / 2);
  await marker.click();
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate \+1%/);
  await expect(p.locator("#saveState")).toHaveText("Saved locally");
  await p.reload();
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate \+1%/);
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(2);
});
test("locked slots stay unchanged and compatible flat rolls are preserved", async ({
  page: p,
}) => {
  await open(p, { 20: "W", 15: "J", 10: "e" }, [15], { 20: "Convert amount" });
  await expect(p.locator(badge(20))).toHaveCount(0);
  await expect(p.locator(badge(15))).toHaveAttribute("aria-disabled", "true");
  await p.locator(badge(15)).click({ force: true });
  await expect(p.locator("#notice8")).toContainText("Unlock first");
  await p.click(badge(10));
  await expect(p.locator(cell(15))).not.toHaveAccessibleName(/Convert amount/);
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Convert amount \+4/);
});
test.describe("phone", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("tap a combined star and M without changing gifted status", async ({
    page: p,
  }) => {
    await open(p, { 20: "N", 15: "F", 26: "K" }, [], {}, false);
    await expect(p.locator(badge(20))).toContainText("★M");
    await p.tap(badge(20));
    await expect(p.locator(cell(20))).toHaveAccessibleName(/Energy \+1%/);
    await expect(p.locator(cell(20))).not.toHaveAccessibleName(/Gifted/);
    await expect(p.locator('[data-requirement="20"] text')).toHaveText("★");
    await expect(p.locator("[data-mutation-slot]")).toHaveCount(2);
  });
});
