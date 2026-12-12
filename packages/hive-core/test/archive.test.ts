import { expect, it } from "vitest";
import { catalog, validateCatalog, type Variant } from "@bsscomb/game-data";
import bees from "../../../data/bees/archive.json";
import combos from "../../../data/combinations/archive.json";
import { slots, slotAt, previewImport, exportV1 } from "../src";

// Frozen outputs of the archived preset assignments and stride-seven remainder fill.
const starters = [
  "HCDKBNMMKKENMMNFMNMNNMMOJNKGMILMMMMMSNMMNMMRMQATPU",
  "BPKNMMEKNMMNMDNMNMCMHISMKOGMJNMFMMMLNKNMMNMRMQATMU",
  "HCDKBNMMKKNMMNMFNMNMNMMOJMKMMIMNiMNEMNMMMLSRGQATPU",
  "HCDBlNMMKLMIMJXMNOFEGCNNKMMKNNMKMMimMhMNNMMRSQATPU",
  "-".repeat(50),
] as const;

// Test-only oracle for individual, oriented variants. No activation or scoring.
function deficit(board: string, v: Variant) {
  let missing = 0;
  for (const [code, count] of v.requirements) {
    missing += Math.max(
      0,
      count - Array.from(board).filter((b) => b === code).length,
    );
  }
  return missing;
}
function audit(board: string) {
  const { hive } = previewImport(JSON.stringify(board), "fixture")[0]!;
  expect(JSON.parse(exportV1(hive).json).slots.join("")).toBe(board);
  return catalog.variants.map((v) => {
    const placements = slots
      .map((anchor) =>
        v.offsets.map((p) => slotAt(anchor.x + p.dx, anchor.y + p.dy)),
      )
      .filter((cells) => cells.every(Boolean));
    expect(placements.length, v.name).toBeGreaterThan(0);
    const matched = placements.some((cells) =>
      cells.every((s, i) => board[s!.index] === v.offsets[i]!.speciesId),
    );
    return { name: v.name, matched, missing: deficit(board, v) };
  });
}
it("pins starter matches, inventory and deficits", () => {
  const results = starters.map(audit);
  const hits = results.map((rows) =>
    rows.filter((r) => r.matched).map((r) => r.name),
  );
  expect(hits.map((names) => names.length)).toEqual([4, 4, 5, 6, 0]);
  expect(hits[3]!.sort()).toEqual([
    "Battle Momentum",
    "Blue Team Go!",
    "Emboldening Song",
    "Hyper Pop",
    "The Infants",
    "Unexpected Surprise",
  ]);
  const blue = starters[0];
  for (const [name, count] of [
    ["Buoyant", 19],
    ["Tadpole", 9],
    ["Music", 4],
  ] as const) {
    const code = catalog.species.find((b) => b.name === name)!.code;
    expect(Array.from(blue).filter((c) => c === code)).toHaveLength(count);
  }
  const rest = results[0]!.filter((r) => !r.matched);
  expect(rest.filter((r) => r.missing === 0)).toHaveLength(6);
  expect(rest.filter((r) => r.missing === 1)).toHaveLength(15);
  expect(
    deficit(
      "PKD",
      catalog.variants.find((v) => v.name === "The Synthesizers")!,
    ),
  ).toBe(1);
});
it("inverts downward drawing coordinates once and clips edges", () => {
  expect(slots).toHaveLength(50);
  for (const [i, slot] of slots.entries()) {
    const legacy = 2 * Math.floor(i / 5) + 1 - ((i % 5) % 2);
    expect(slot.y).toBe(21 - legacy);
    expect(slotAt(slot.x, slot.y)).toBe(slot);
  }
  expect(slotAt(0, 20)?.id).toBe("A10");
  expect(slotAt(1, 21)?.id).toBe("B10");
  expect(slotAt(4, 2)?.id).toBe("E1");
  expect(slotAt(1, 5)?.id).toBe("B2");
  for (const [x, y] of [
    [-1, 3],
    [5, 3],
    [1, 2],
    [0, 22],
    [4, 0],
    [0.5, 2.5],
  ] as const)
    expect(slotAt(x, y)).toBeUndefined();
  expect(catalog.variants[0]!.offsets.map((o) => o.dy)).toEqual([0, 2, 4]);
});
it("retains family and variant identity independently of display order and title", () => {
  expect(catalog.species).toHaveLength(46);
  expect(catalog.variants).toHaveLength(125);
  expect(new Set(catalog.variants.map((v) => v.familyId)).size).toBe(123);
  const reversed = validateCatalog(
    bees,
    [...combos].reverse().map((v) => ({ ...v, name: "renamed" })),
  );
  expect(reversed.variants.reverse().map((v) => v.id)).toEqual(
    catalog.variants.map((v) => v.id),
  );
  for (const name of ["Timmy's Wish", "Wishful Wealth"]) {
    const pair = catalog.variants.filter((v) => v.name === name);
    expect(pair).toHaveLength(2);
    expect(pair[0]!.familyId).toBe(pair[1]!.familyId);
    expect(pair[0]!.offsets).not.toEqual(pair[1]!.offsets);
  }
  expect(
    catalog.variants.find((v) => v.name === "Floating Wish"),
  ).toMatchObject({ activation: "unverified", overlap: "unverified" });
});
it("rejects invalid catalog edits", () => {
  expect(() => validateCatalog([bees[1], ...bees.slice(1)], combos)).toThrow();
  for (const edit of [
    { id: combos[1]!.id },
    { familyId: "family-missing" },
    {
      cells: [
        ["B", 0, 0],
        ["C", 0, 0],
      ],
    },
    {
      cells: [
        ["B", 0, 0],
        ["C", 0, 1],
      ],
    },
    { cells: [["?", 0, 0]] },
    { cells: [["B", 1, 1]] },
  ]) {
    expect(() =>
      validateCatalog(bees, [{ ...combos[0], ...edit }, ...combos.slice(1)]),
    ).toThrow();
  }
});
