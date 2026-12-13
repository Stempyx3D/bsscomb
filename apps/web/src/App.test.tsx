import { migrate, translateFile } from "./persistence";
import { prefs, importPrefs } from "./workspace";
import { describe, expect, test } from "vitest";
import {
  bee,
  change,
  create,
  move,
  patterns,
  resolve,
  placement,
  defaults,
  travel,
  translate,
} from "./editor";
import { decode, encode, fresh, verify } from "./workspace";
describe("local editor", () => {
  test("starter and undo preserve five unique instances", () => {
    const d = create(true);
    expect(d.cells.filter(Boolean)).toHaveLength(5);
    expect(d.cells[45]).toMatchObject({
      gifted: true,
      level: 17,
      mutation: "Ability rate %",
    });
    expect(resolve(d).active.map((a) => a.r.name)).toEqual(["Basic Squad"]);
    const moved = change(d, { cells: move(d.cells, [45], [46]) });
    expect(moved.cells[46]).toBe(d.cells[45]);
    expect(travel(moved, "undo").cells).toEqual(d.cells);
    expect(travel(travel(moved, "undo"), "redo").cells).toEqual(moved.cells);
  });
  test("overlap chains return displaced identities and respect locks", () => {
    const c = create(true).cells;
    expect(move(c, [45, 46], [46, 47]).slice(45, 48)).toEqual([
      c[47],
      c[45],
      c[46],
    ]);
    c[47]!.locked = true;
    expect(() => move(c, [45, 46], [46, 47])).toThrow();
    expect(translate([45, 46], 45, 0)).toEqual([0, 1]);
  });
  test("Courage only counts once", () => {
    const d = create();
    d.cells = d.cells.map(() => bee("W"));
    const m = resolve(d);
    expect(
      m.candidates.filter((a) => a.r.name === "Courage").length,
    ).toBeGreaterThan(1);
    expect(m.active.filter((a) => a.r.name === "Courage")).toHaveLength(1);
  });
  test("every pattern can be placed with prerequisites and no extra picks", () => {
    for (const r of patterns) {
      const d = create(),
        p = r.paths[0]!;
      const result = placement(d, r, p, true, defaults);
      expect(resolve({ ...d, ...result }).active[0]?.r.id).toBe(r.id);
      expect(result.optional).toBe(false);
      expect(d.cells.every((x) => !x)).toBe(true);
    }
  });
  test("reuses only eligible bees and leaves a locked source intact", () => {
    const r = patterns[0]!,
      p = r.paths[0]!,
      d = create();
    d.cells[49] = bee(r.codes[0]!);
    const a = placement(d, r, p, true, defaults);
    expect(a.optional).toBe(true);
    expect(a.cells[p[0]!]!.id).toBe(d.cells[49].id);
    expect(placement(d, r, p, false, defaults).cells[49]).toBe(d.cells[49]);
    d.cells[49].locked = true;
    expect(placement(d, r, p, true, defaults).optional).toBe(false);
  });
  test("round trips projects with distinct tabs and rejects malformed input", () => {
    const w = fresh(),
      d = w.docs[0]!;
    const file = encode(d, ["B"]);
    expect(decode(file).docs[0]!.cells).toEqual(d.cells);
    expect(decode(file).docs[0]!.id).not.toBe(d.id);
    expect(() => decode(file.replace('"version":2', '"version":3'))).toThrow();
    expect(() => decode(file.replace('"level":17', '"level":900'))).toThrow();
    expect(() => decode('{"format":"bsscomb","format":"other"}')).toThrow();
    expect(() => verify({ ...w, docs: [] })).toThrow();
  });
  test("restores the previous editor's tabs, locks and project files", () => {
    const w = fresh(),
      d = w.docs[0]!;
    d.cells[45]!.locked = true;
    const { ws } = migrate(w);
    expect(ws.active).toBe(d.id);
    expect(ws.docs[0]!.state.l).toContain(45);
    expect(translateFile(encode(d, []))[0]).toMatchObject({
      name: d.name,
      state: ws.docs[0]!.state,
    });
    expect(() => translateFile('{"format":"bad"}')).toThrow();
  });
});
test("placing over the starter relocates gifted bees before consuming any target", () => {
  const d = create(true),
    r = patterns[0]!,
    p = r.paths.find((p) => p.includes(45))!;
  const plan = placement(d, r, p, true, defaults);
  expect(plan.replacements).toEqual([]);
  expect(plan.cells.filter(Boolean)).toHaveLength(8);
  for (const b of d.cells.slice(45)) expect(plan.cells).toContainEqual(b);
  const full = { ...d, cells: d.cells.map((x) => x ?? bee("B")) };
  const taken = placement(full, r, p, false, defaults);
  expect(taken.replacements.sort()).toEqual(p.slice().sort());
  expect(taken.cells.filter(Boolean)).toHaveLength(50);
});
test("legacy Alpha projects never silently discard empty locks", () => {
  const state = {
    h: Array(50).fill("-"),
    traits: Array(50).fill(defaults),
    l: [0],
  };
  const load = () =>
    decode(
      JSON.stringify({ format: "bsscomb", version: 1, name: "sample", state }),
    );
  expect(load).toThrow("empty-slot");
  state.h[0] = "B";
  expect(load().docs[0]!.cells[0]?.locked).toBe(true);
});

test("settings imports check ranges and bindings before use", () => {
  const file = (patch: object) =>
    JSON.stringify({
      version: 1,
      format: "bsscomb-settings",
      settings: { ...prefs, ...patch },
    });
  expect(importPrefs(file({ level: 5 })).level).toEqual(5);
  expect(() => importPrefs(file({ level: 500 }))).toThrow();
  expect(() => importPrefs(file({ keys: '{"erase":"v"}' }))).toThrow();
});
