import { expect, test } from "vitest";
import { patterns, placement, resolve, defaults, create } from "./editor";
import { catalog as archive } from "../../../packages/game-data/src";
import { catalog } from "../../../packages/game-data/src/testRealm";
import { readRoster, workspaceFrame, retiredPriority } from "./inventory";

test("live effects distinguish Melody bonuses and the Inferno summon cap", () => {
  const effect = (id) => patterns.find((r) => r.sourceId === id).effect;
  expect(effect("HC391")).toMatch(
    /Melody grants \+20% bubble pollen and creates 2 bubbles/,
  );
  expect(effect("HC321")).toMatch(/Inferno.*10 Fire Bees/);
});

test("Beesmas mutation gates apply to every member", () => {
  for (const [id, mutation] of [
    ["HC366", "Critical Chance"],
    ["HC391", "Energy"],
    ["HC506", "Movespeed"],
  ]) {
    const r = patterns.find((x) => x.sourceId === id),
      path = r.paths[0];
    expect(catalog.variants.find((x) => x.sourceId === id).mutation).toBe(
      mutation,
    );
    const f = placement(create(), r, path, true, defaults);
    expect(resolve(f).active.some((x) => x.r === r)).toBe(true);
    f.cells[path.at(-1)].mutation = "";
    expect(resolve(f).active.some((x) => x.r === r)).toBe(false);
  }
});
test("legacy diamonds and Rock Star keep their bees when opening a project", () => {
  for (const [name, codes, slots] of [
    ["Rock Star", "KopKK", [15, 10, 5, 21, 16]],
    ["Buzzble Buddies", "aGGa", [0, 6, 1, 2]],
    ["Detonation Marks", "ajeV", [0, 6, 1, 2]],
    ["Hot Potato", "kcOk", [0, 6, 1, 2]],
    ["Bounce Brigade", "MVan", [0, 6, 1, 2]],
  ]) {
    const r = patterns.find((x) => x.name === name);
    const recipe = { ...r, cells: r.codes.map((c) => [c]) };
    const h = Array(50).fill("-"),
      traits = h.map((_, i) => ({ id: String(i) }));
    slots.forEach((j, k) => (h[j] = codes[k]));
    const combo = { recipe: r.id, members: slots.map(String) };
    if (name !== "Rock Star") expect(retiredPriority(recipe, 0, h)).toBe(true);
    expect(
      workspaceFrame(
        { h, traits, inventory: [], combos: [combo], preferred: combo },
        [recipe],
      ),
    ).toMatchObject({ h, traits, kept: [], p: null });
  }
});

test("Test Realm entries preserve saved indexes and express every required trait", () => {
  const rows = catalog.variants;
  expect(rows.slice(0, 125).map((v) => v.id)).toEqual(
    archive.variants.map((v) => v.id),
  );
  expect(new Set(rows.map((v) => v.sourceId)).size).toBe(204);
  expect(rows.filter((v) => v.gift)).toHaveLength(65);
  expect(rows.filter((v) => v.mutation)).toHaveLength(56);
  expect(rows.filter((v) => v.gift && v.mutation)).toHaveLength(20);
  for (const [i, v] of rows.entries()) {
    expect(v.sourceId).toMatch(/^HC[0-9]+$/);
    expect(v.level).toBe(1);
    expect(v.reward.amount).toBeGreaterThan(0);
    expect(Boolean(patterns[i].mutation)).toBe(Boolean(v.mutation));
    expect(patterns[i].codes.filter((c) => v.gift.includes(c)).join("")).toBe(
      v.gift,
    );
  }
});
test("a stat requirement accepts a matching flat roll and rejects a different stat", () => {
  const r = patterns.find((r) => r.mutation === "Attack %"),
    p = r.paths[0];
  const f = placement(create(), r, p, true, defaults);
  const b = f.cells[p[0]];
  b.mutation = "Attack";
  b.amount = 3;
  expect(placement(f, r, p, true, defaults).cells[p[0]]).toMatchObject({
    mutation: "Attack",
    amount: 3,
  });
  expect(resolve(f).active[0].r).toBe(r);
  b.mutation = "Energy %";
  expect(resolve(f).active.some((x) => x.r === r)).toBe(false);
});
test("legacy Flower Power keeps all bees and discards only obsolete membership", () => {
  const r = patterns.find((r) => r.sourceId === "HC356"),
    path = r.paths[0],
    recipes = [{ ...r, cells: r.codes.map((c) => [c]) }];
  expect(r.codes.join("")).toBe("mOiOm");
  const members = Array.from("mOmOm", (code, i) => ({
    kind: "bees",
    code,
    id: "bee" + i,
    level: 17,
    amount: 2,
    gifted: true,
    mutation: "Energy %",
  }));
  const item = { kind: "combos", id: "stored", recipe: r.id, members };
  const state = {
    h: Array(50).fill("-"),
    traits: Array.from({ length: 50 }, () => ({ ...defaults })),
    inventory: [item],
  };
  expect(readRoster(state, "mOi", recipes).inventory).toEqual(members);
  const combo = { recipe: r.id, members: members.map((b) => b.id) };
  path.forEach((j, k) => {
    state.h[j] = members[k].code;
    state.traits[j] = members[k];
  });
  const project = {
    ...state,
    inventory: [],
    combos: [combo],
    preferred: combo,
  };
  expect(workspaceFrame(project, recipes)).toMatchObject({
    kept: [],
    p: null,
    h: state.h,
    traits: state.traits,
  });
  project.h[path[2]] = "O";
  expect(() => workspaceFrame(project, recipes)).toThrow(
    "Invalid combo members",
  );
});

import { pathIndex, planRequirements } from "./pathIndex";
test("every catalog path respects active ownership in every member position", () => {
  for (const r of patterns) {
    for (const p of r.paths) {
      const need = { p, n: 1 };
      for (const j of p) {
        if (planRequirements([[], [[j]]], [[need], []], p).size)
          throw Error(r.name + " overlaps slot " + j);
      }
    }
  }
});
test("choose an available alternative before giving up, without double booking slots", () => {
  const blocked = { p: [1, 2, 3], n: 1 },
    alternative = { p: [4, 5, 6], n: 2 },
    rival = { p: [4, 7, 8], n: 1 };
  const hits = [[], [], [[1, 10, 11]]],
    pending = [[blocked, alternative], [rival], []];
  expect(planRequirements(hits, pending)).toEqual(new Map([[1, rival]]));
  expect(planRequirements(hits, pending, alternative.p)).toEqual(
    new Map([[0, alternative]]),
  );
  expect(planRequirements(hits, pending, undefined, new Set([0]))).toEqual(
    new Map([[0, alternative]]),
  );
  expect(
    planRequirements(hits, [[blocked, alternative], [], []], blocked.p),
  ).toEqual(new Map([[0, alternative]]));
  expect(planRequirements([[[9, 10, 11]]], [[alternative]]).size).toBe(0);
});
test("Indexed matches agree with exhaustive paths through species and trait changes", () => {
  const rs = patterns.map((r, i) => ({
    ...r,
    i,
    cells: r.codes.map((c) => [c]),
  }));
  const values = Array(50).fill("-"),
    traits = values.map(() => ({ gifted: false, mutation: "" }));
  const requirements = (_, p, data) =>
    p.map((i) => [data[i].gifted, data[i].mutation]);
  const index = pathIndex(rs, requirements);
  for (let i = 0; i < 40; i++) {
    const r = rs[(i * 17) % rs.length],
      path = r.paths[i % r.paths.length];
    path.forEach((j, k) => (values[j] = r.codes[k]));
    index(values, traits);
    traits[path[0]].gifted = !traits[path[0]].gifted;
    traits[path.at(-1)].mutation = "Attack %";
    if (i % 3 === 0) values[i] = "-";
    const expected = rs.map((r) =>
      r.paths.flatMap((p, order) =>
        p.every((j, k) => values[j] === r.codes[k])
          ? [{ order, p, req: requirements(r, p, traits) }]
          : [],
      ),
    );
    expect(index(values, traits)).toEqual(expected);
  }
});

test("December additions place in the source orientation and enforce gifted Diamonds", () => {
  const entries = patterns.slice(200);
  expect(entries.map((r) => r.sourceId)).toEqual([
    "HC503",
    "HC504",
    "HC505",
    "HC506",
  ]);
  expect(entries.map((r) => r.codes.join(""))).toEqual([
    "MeM",
    "SDd",
    "MJpJ",
    "jnXp",
  ]);
  expect(entries.map((r) => r.offsets.map(({ dx, dy }) => [dx, dy]))).toEqual([
    [
      [0, 0],
      [0, 2],
      [1, 3],
    ],
    [
      [0, 0],
      [1, 1],
      [1, 3],
    ],
    [
      [0, 0],
      [1, -1],
      [2, -2],
      [3, -3],
    ],
    [
      [0, 0],
      [1, -1],
      [2, 0],
      [2, 2],
    ],
  ]);
  for (const r of entries) {
    const p = r.paths[0],
      f = placement(create(), r, p, true, defaults);
    expect(resolve(f).active.some((x) => x.r === r)).toBe(true);
    if (r.sourceId === "HC505") {
      expect(p.every((j) => f.cells[j].gifted)).toBe(true);
      f.cells[p[3]].gifted = false;
      expect(resolve(f).active.some((x) => x.r === r)).toBe(false);
    }
  }
});

test("Retired vertical placements keep bees and reject unrelated malformed memberships", () => {
  for (const id of ["HC372", "HC395", "HC458"]) {
    const r = patterns.find((r) => r.sourceId === id);
    const recipe = { ...r, cells: r.codes.map((c) => [c]) };
    expect(r.offsets.map(({ dx, dy }) => [dx, dy])).toEqual([
      [0, 0],
      [0, 2],
      [-1, 3],
    ]);
    const h = Array(50).fill("-"),
      traits = Array.from({ length: 50 }, (_, i) => ({ id: String(i) }));
    const old = [49, 44, 39];
    old.forEach((j, i) => (h[j] = r.codes[i]));
    const combo = { recipe: r.id, members: old.map(String) };
    const ws = { h, traits, inventory: [], combos: [combo], preferred: combo };
    expect(retiredPriority(recipe, 39, h)).toBe(true);
    expect(workspaceFrame(ws, [recipe])).toMatchObject({
      kept: [],
      p: null,
      h,
      traits,
    });
    combo.members[2] = "38";
    expect(() => workspaceFrame(ws, [recipe])).toThrow("Invalid combo members");
  }
});
