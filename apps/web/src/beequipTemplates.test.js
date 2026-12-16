import { expect, test } from "vitest";
import { templates, templateFor } from "./beequipTemplates";
import { beequipIcons } from "./beequipIcons";
import { readRoster } from "./inventory";

test("every Beequip has a unique sprite path, requirements and roll data", () => {
  expect(templates).toHaveLength(41);
  expect(beequipIcons.size).toBe(templates.length);
  expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
  expect(templates.flatMap((t) => t.stats)).toHaveLength(288);
  for (const t of templates) {
    expect(templateFor(t)).toBe(t);
    expect(beequipIcons.get(t.id).file).toBe(`./assets/beequips/${t.id}.png`);
    expect(t.minLevel).toBeGreaterThan(0);
    expect([1, 2, 3]).toContain(t.hiveLimit);
    expect(t.stats.some((s) => s.scope === "hive")).toBe(true);
    for (const s of t.stats) {
      expect(s.chance || s.wax).toBeTruthy();
      if (s.scope !== "ability") expect(s.range).toBeTruthy();
      expect(Object.isFrozen(s)).toBe(true);
    }
  }
  expect(templateFor({ name: "Icicles" })).toMatchObject({
    minLevel: 10,
    hiveLimit: 2,
    color: "Blue",
    requirements: { ability: "Blue Bomb" },
  });
  expect(templateFor({ name: "Snow Tiara" }).requirements.gifted).toBe(true);
  expect(templateFor({ name: "Pink Eraser" }).requirements.mutation).toBe(
    "Convert Amount",
  );
});
test("stored and equipped v3 gear share only their template", () => {
  const stored = {
    kind: "beequips",
    id: "one",
    name: "Pinecone",
    wax: "Hard",
    potential: 2,
    stats: [{ name: "Gather", value: "+3" }],
  };
  const equipped = {
    ...stored,
    id: "two",
    wax: "Soft",
    potential: 5,
    stats: [{ name: "Gather", value: "+4" }],
  };
  const state = {
    h: "B" + "-".repeat(49),
    inventory: [stored],
    traits: Array.from({ length: 50 }, (_, i) => ({
      level: 12,
      mutation: "",
      amount: 0,
      gifted: false,
      ...(i === 0 && { id: "bee", beequip: equipped }),
    })),
  };
  const roster = readRoster(JSON.parse(JSON.stringify(state)), "B", [], () => {
    throw Error();
  });
  const a = roster.inventory[0],
    b = roster.traits[0].beequip;
  expect(a).toEqual(stored);
  expect(b).toEqual(equipped);
  expect(templateFor(a)).toBe(templateFor(b));
  expect(templateFor(a).id).toBe("pinecone");
  expect(templateFor({ name: "Custom charm" })).toBeUndefined();
  a.stats[0].value = "+7";
  expect(b.stats[0].value).toBe("+4");
});
