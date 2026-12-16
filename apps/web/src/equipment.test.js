import { expect, test } from "vitest";
import { templates, templateFor } from "./beequipTemplates";
import { equip, gearTarget, restriction } from "./equipment";
import { beeProfiles } from "./rules";
const basic = { name: "Basic", rarity: "Common", color: "Colorless" };
const traits = { level: 17, mutation: "", gifted: false };
function why(name, bee = {}, patch = {}) {
  const t = templateFor({ name });
  expect(t).toBeDefined();
  return restriction(t, { ...basic, ...bee }, { ...traits, ...patch });
}
test("every named requirement resolves and level gates apply across the catalog", () => {
  for (const t of templates) {
    for (const bee of t.requirements.bees)
      expect(beeProfiles[bee.slice(0, -4)]).toBeDefined();
    expect(restriction(t, basic, { ...traits, level: t.minLevel - 1 })).toMatch(
      /level/,
    );
  }
  expect(why("Pinecone")).toMatch(/Only for/);
  expect(why("Pinecone", { name: "Bear" })).toBe("");
  expect(why("Thumbtack")).toMatch(/Red/);
  expect(why("Charm Bracelet")).toMatch(/Legendary/);
  expect(why("Smiley Sticker")).toMatch(/gifted/);
  expect(why("Pink Eraser", {}, { mutation: "Convert amount %" })).toBe("");
  expect(why("Pink Eraser", {}, { mutation: "Energy %" })).toMatch(
    /Convert Amount/,
  );
  expect(why("Bubble Light", {}, { mutation: "Energy %" })).toBe("");
  expect(why("Beesmas Tree Hat")).toMatch(/mutation/);
  expect(
    why(
      "Demon Talisman",
      { name: "Demon", color: "Red" },
      { mutation: "Attack" },
    ),
  ).toBe("");
});
test("abilities accept upgraded bombs and exclude sync tokens", () => {
  expect(why("Icicles", { name: "Frosty", color: "Blue" })).toBe("");
  expect(why("Icicles", { name: "Cobalt", color: "Blue" })).toMatch(
    /Blue Bomb/,
  );
  expect(why("Poinsettia", { name: "Cool" })).toBe("");
  expect(why("Camo Bandana", { name: "Bomber" })).toBe("");
});
test("only equipped copies count, same-type swaps at limit are atomic", () => {
  const item = { name: "Bandage", id: "next" };
  const frame = {
    h: ["B", "B", "B", "B", "-"],
    traits: [0, 1, 2, 3, 4].map((i) => ({
      ...traits,
      beequip: i < 3 ? { ...item, id: String(i) } : undefined,
    })),
    l: [2],
    inventory: [item],
  };
  const target = (i) => gearTarget(frame, item, i, () => basic);
  expect(target(3).reason).toMatch(/limit/);
  expect(target(2).reason).toMatch(/locked/);
  expect(target(4).state).toBe("empty");
  expect(target(1).state).toBe("swap");
  expect(equip(frame, item, 3, () => basic)).toBeNull();
  const next = equip(frame, item, 1, () => basic);
  expect(next.inventory).toEqual([frame.traits[1].beequip]);
  expect(next.traits[1].beequip).toBe(item);
  expect(frame.inventory).toEqual([item]);
});
