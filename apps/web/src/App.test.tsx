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
import { picture } from "./Export";
import { contour } from "./Art";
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
    expect(contour([45, 46]).match(/M/g)).toHaveLength(1);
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
  test("exports escaped labels and separate bonuses", () => {
    const w = fresh(),
      d = w.docs[0]!;
    d.name = "<script>test</script>";
    const { svg } = picture(
      d,
      {
        format: "SVG",
        width: 1080,
        ratio: "Auto",
        bg: "Dark",
        title: true,
        stats: true,
        counts: true,
        combos: true,
        hiveBonus: true,
        comboBonus: true,
        levels: true,
        gifts: true,
        colors: true,
        ids: false,
        outlines: true,
      },
      w,
      (a) => a,
    );
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("Basic Squad");
    expect(svg).toContain("1.2 pollen");
  });
});
