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
  await expect(p.locator("#stBody")).toContainText("Attack %");
  await expect(p.locator("#stBody")).toContainText("Ability rate %");
  await p.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Attack %/);
  await p.click(badge(20));
  await p.click("#replaceMutation");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate %/);
  await p.click("#undo");
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Attack %/);
});
test("one M changes just one bee, activates the combo on completion and supports Undo and Redo", async ({
  page: p,
}) => {
  await open(p, blend);
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(3);
  await p.click(badge(20));
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate %/);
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
  const state = await exportState(p);
  for (const j of [20, 26, 31]) {
    expect(state.traits[j]).toMatchObject({
      id: "bee-" + j,
      level: 18,
      gifted: true,
      mutation: "Ability rate %",
    });
    expect(state.traits[j]).not.toHaveProperty("amount");
  }
});
async function exportState(p: Page) {
  await p.click("[data-menu8=File]");
  const download = p.waitForEvent("download");
  await p.click("#pop8 [data-op=export]");
  const { state } = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  return state;
}
test("both pending outlines share one round choice button", async ({
  page: p,
}) => {
  await open(p, { ...blend, 25: "K", 32: "E" });
  await expect(p.locator(".pending10")).toHaveCount(2);
  await expect(p.locator('[data-pending-name="Brilliant Blend"]')).toHaveCount(
    1,
  );
  await expect(p.locator('[data-pending-name="Flow State"]')).toHaveCount(1);
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(5);
  await expect(p.locator(badge(20) + " .mut16")).toHaveAttribute(
    "fill",
    "#b8a5ed",
  );
  await expect(p.locator(badge(31))).toHaveCount(1);
  const shared = p.locator(badge(31));
  await expect(shared.locator("text")).toHaveText("?");
  await expect(shared.locator("circle.markerFace")).toHaveCount(1);
  await expect(shared.locator(".mut16")).toHaveAttribute("fill", "#ffffff");
  await expect(shared).toHaveAccessibleName(
    /Choose a combo.*Flow State.*Brilliant Blend/,
  );
  await expect(p.locator(badge(25) + " .mut16")).toHaveCount(1);
  await expect(p.locator(badge(25) + " .mut16")).toHaveAttribute(
    "fill",
    "#ac8c58",
  );
  await p.click(badge(31));
  await expect(p.locator(".mutationChoice")).toHaveCount(2);
  await expect(
    p.locator(".mutationChoice span").filter({ hasText: "Ability rate %" }),
  ).toHaveCSS("color", "rgb(184, 165, 237)");
  await expect(p.locator("#stBody")).toContainText("Flow State · Energy %");
  await p
    .getByRole("button", {
      name: "Brilliant Blend · Ability rate %",
      exact: true,
    })
    .click();
  await expect(p.locator(cell(31))).toHaveAccessibleName(/Ability rate %/);
  await expect(p.locator(badge(25))).toHaveCount(0);
  await p.click(badge(20));
  await p.click(badge(26));
  await expect(p.locator('[data-pattern-name="Brilliant Blend"]')).toHaveCount(
    1,
  );
  await expect(p.locator(".pending10")).toHaveCount(0);
});
test("a bee on the second outline can be mutated directly and undone", async ({
  page: p,
}) => {
  await open(p, { ...blend, 25: "K", 32: "E" });
  await p.click(badge(20));
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate %/);
  await expect(p.locator(badge(31) + " text")).toHaveText("?");
  await expect(p.locator(".pending10")).toHaveCount(2);
  await p.click("#undo");
  await expect(p.locator(badge(20))).toHaveCount(1);
  await expect(p.locator("[data-mutation-slot]")).toHaveCount(5);
});
test("locked shared bees still show both requirements without allowing a change", async ({
  page: p,
}) => {
  await open(p, { ...blend, 25: "K", 32: "E" }, [31]);
  const shared = p.locator(badge(31));
  await expect(shared).toHaveAttribute("aria-disabled", "true");
  await expect(shared).toHaveAccessibleName(
    /Flow State.*Brilliant Blend.*Unlock first/,
  );
  await expect(shared.locator(".mut16")).toHaveAttribute("fill", "#ffffff");
  await expect(shared.locator("text")).toHaveText("?");
  await shared.click({ force: true });
  await expect(p.locator("#notice8")).toContainText("Unlock first");
  await expect(p.locator(".mutationChoice")).toHaveCount(0);
});
test("a completed Flow State suppresses the overlapping Brilliant Blend", async ({
  page: p,
}) => {
  await open(p, { ...blend, 25: "K", 32: "E" }, [], {
    25: "Energy %",
    31: "Energy %",
    32: "Energy %",
  });
  await expect(p.locator('[data-pattern-name="Flow State"]')).toHaveCount(1);
  await expect(p.locator(".pending10,[data-mutation-slot]")).toHaveCount(0);
});
test("Brilliant Blend and Epic Jugglers share a single colored requirement", async ({
  page: p,
}) => {
  await open(p, { ...blend, 46: "h", 41: "d", 36: "b" });
  const m = p.locator(badge(31) + " .mut16");
  await expect(m).toHaveCount(1);
  await expect(m).toHaveAttribute("fill", "#b8a5ed");
  await p.click(badge(31));
  await expect(p.locator(cell(31))).toHaveAccessibleName(/Ability rate %/);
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
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate %/);
  await expect(p.locator("#saveState")).toHaveText("Saved locally");
  await p.reload();
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Ability rate %/);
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
  await expect(p.locator(cell(20))).toHaveAccessibleName(/Convert amount/);
  expect((await exportState(p)).traits[20]).toMatchObject({
    mutation: "Convert amount",
    amount: 4,
  });
});
test.describe("phone", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("shared M waits for a choice and confirmation before replacing a type", async ({
    page: p,
  }) => {
    await open(p, { ...blend, 25: "K", 32: "E" }, [], { 31: "Attack" });
    await expect(p.locator(badge(31) + " text")).toHaveText("?");
    await expect(p.locator(".pending10")).toHaveCount(2);
    await p.tap(badge(31));
    await p
      .getByRole("button", { name: "Flow State · Energy %", exact: true })
      .tap();
    await p.getByRole("button", { name: "Cancel", exact: true }).tap();
    await expect(p.locator(cell(31))).toHaveAccessibleName(/Attack/);
    await p.tap(badge(31));
    await p
      .getByRole("button", { name: "Flow State · Energy %", exact: true })
      .tap();
    await p.tap("#replaceMutation");
    await expect(p.locator(cell(31))).toHaveAccessibleName(/Energy %/);
    await p.tap("#undo");
    await expect(p.locator(cell(31))).toHaveAccessibleName(/Attack/);
  });
  test("tap a combined star and M without changing gifted status", async ({
    page: p,
  }) => {
    await open(p, { 20: "N", 15: "F", 26: "K" }, [], {}, false);
    await expect(p.locator(badge(20))).toContainText("★");
    await p.tap(badge(20));
    await expect(p.locator(cell(20))).toHaveAccessibleName(/Energy %/);
    await expect(p.locator(cell(20))).not.toHaveAccessibleName(/Gifted/);
    await expect(p.locator('[data-requirement="20"] text')).toHaveText("★");
    await expect(p.locator("[data-mutation-slot]")).toHaveCount(2);
  });
});
