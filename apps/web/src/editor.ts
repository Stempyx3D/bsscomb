import { catalog } from "../../../packages/game-data/src";
import { slots, slotAt } from "../../../packages/hive-core/src/board";
import { bonuses, catalog10, mut10 } from "./rules";
export { slots };
export const species = catalog.species.map((b, i) => ({
  ...b,
  bonus: bonuses[i]!,
  i,
}));
export const info = (code: string) => species.find((b) => b.code === code)!;
export type Traits = {
  gifted: boolean;
  level: number;
  mutation: string;
  amount: number;
};
export type Bee = Traits & { id: string; code: string; locked: boolean };
export type Board = (Bee | null)[];
export type Frame = {
  cells: Board;
  name: string;
  description: string;
  priority: string[];
};
export type Doc = Frame & {
  id: string;
  snapshots: Frame[];
  undo: Frame[];
  redo: Frame[];
};
export const id = () => crypto.randomUUID();
export const defaults: Traits = {
  gifted: false,
  level: 17,
  mutation: "",
  amount: 0,
};
export const bee = (code: string, t: Traits = defaults): Bee => ({
  ...t,
  code,
  id: id(),
  locked: false,
});
export function create(starter = false, name = "My hive"): Doc {
  return {
    id: id(),
    name,
    description: "",
    priority: [],
    cells: Array.from({ length: 50 }, (_, i) =>
      starter && i >= 45
        ? bee("B", {
            level: 17,
            mutation: "Ability rate %",
            amount: 1,
            gifted: true,
          })
        : null,
    ),
    undo: [],
    redo: [],
    snapshots: [],
  };
}
export const frame = ({
  cells,
  name,
  priority,
  description,
}: Frame): Frame => ({ cells, name, priority, description });
export function change(d: Doc, next: Partial<Frame>, limit = 50): Doc {
  const f = { ...frame(d), ...next };
  if (JSON.stringify(f) === JSON.stringify(frame(d))) return d;
  validate(f.cells);
  return { ...d, ...f, undo: [...d.undo.slice(1 - limit), frame(d)], redo: [] };
}
export function travel(d: Doc, key: "undo" | "redo") {
  const dest = key === "undo" ? "redo" : "undo",
    f = d[key].at(-1);
  return !f
    ? d
    : {
        ...d,
        ...f,
        [key]: d[key].slice(0, -1),
        [dest]: [...d[dest], frame(d)],
      };
}
export function validate(cells: Board) {
  const events = new Set(),
    ids = new Set();
  if (cells.length !== 50) throw Error("Invalid board");
  for (const b of cells)
    if (b) {
      const s = info(b.code);
      if (!s || ids.has(b.id)) throw Error("Invalid bee");
      ids.add(b.id);
      if (s.rarity === "Event") {
        if (events.has(b.code))
          throw Error(s.name + " · Only one event bee allowed");
        events.add(b.code);
      }
    }
  return cells;
}
export function translate(indices: number[], anchor: number, target: number) {
  const a = slots[anchor]!,
    t = slots[target]!;
  return indices.map(
    (i) =>
      slotAt(slots[i]!.x + t.x - a.x, slots[i]!.y + t.y - a.y)?.index ?? -1,
  );
}
// A chain A→B→C sends the displaced bee from C to A. Cycles need no extra writes.
export function move(c: Board, from: number[], to: number[]) {
  if (
    !from.length ||
    from.length !== to.length ||
    new Set(from).size !== from.length ||
    new Set(to).size !== to.length ||
    [...from, ...to].some((i) => !slots[i] || c[i]?.locked)
  )
    throw Error("Locked or outside hive");
  const out = c.slice();
  from.forEach((i, k) => {
    const j = to[k]!;
    out[j] = c[i]!;
    if (!from.includes(j)) {
      let head = i;
      while (to.includes(head)) head = from[to.indexOf(head)]!;
      out[head] = c[j]!;
    }
  });
  return validate(out);
}
export const patterns = catalog.variants.map((v, i) => {
  const [seq, gift, m] = catalog10[i]!;
  const codes = v.offsets.map((o) => o.speciesId);
  if (seq !== codes.join("")) throw Error("Catalog changed");
  const paths = slots
    .map((s) =>
      v.offsets.map((o) => slotAt(s.x + o.dx, s.y + o.dy)?.index ?? -1),
    )
    .filter((p) => !p.includes(-1));
  return { ...v, codes, gift: gift!, mutation: mut10[m!] ?? "", paths, i };
});
export type Pattern = (typeof patterns)[number];
export const keyOf = (r: Pattern, p: number[]) => r.id + "/" + p.join(".");
export function resolve({ cells: c, priority }: Frame) {
  const candidates = patterns
    .flatMap((r) =>
      r.paths
        .filter((p) => p.every((j, k) => c[j]?.code === r.codes[k]))
        .map((p) => {
          const gifts = p.filter(
            (j) => r.gift.includes(c[j]!.code) && !c[j]!.gifted,
          );
          const muts = p.filter(
            (j) => r.mutation && c[j]!.mutation !== r.mutation,
          );
          const key = keyOf(r, p);
          return {
            r,
            p,
            key,
            gifts,
            muts,
            rank: priority.includes(key) ? priority.indexOf(key) : Infinity,
          };
        }),
    )
    .sort((a, b) => a.rank - b.rank);
  const used = new Set<number>(),
    families = new Set<string>();
  const active = candidates.filter(({ r, p, gifts, muts }) => {
    if (
      gifts.length ||
      muts.length ||
      families.has(r.familyId) ||
      p.some((j) => used.has(j))
    )
      return false;
    families.add(r.familyId);
    p.forEach((j) => used.add(j));
    return true;
  });
  return { active, used, candidates };
}
export function placement(
  f: Frame,
  r: Pattern,
  p: number[],
  reuse: boolean,
  traits: Traits,
) {
  if (!r.paths.some((path) => path.join() === p.join()))
    throw Error("Outside hive");
  const c = f.cells,
    used = resolve(f).used;
  const src = p.map((j, k) => (c[j]?.code === r.codes[k] ? j : -1));
  let optional = false;
  p.forEach((_, k) => {
    if (src[k] !== -1) return;
    const code = r.codes[k]!,
      unique = info(code).rarity === "Event";
    const n = c.findIndex(
      (b, i) =>
        b?.code === code && !b.locked && !src.includes(i) && !used.has(i),
    );
    if (n >= 0) {
      if (!unique && !p.includes(n)) optional = true;
      if (reuse || unique || p.includes(n)) src[k] = n;
    }
  });
  if (p.some((i) => c[i]?.locked)) throw Error("Locked");
  // Each new bee consumes one donor slot. Prefer empty cells, then low-impact
  // occupants of the target shape. Never discard an unrelated off-shape bee.
  const vacant = p.filter((j) => !src.includes(j));
  const free = slots.map((s) => s.index).filter((j) => !p.includes(j) && !c[j]);
  const rank = (j: number) =>
    used.has(j)
      ? 3
      : c[j]?.gifted || c[j]?.mutation || info(c[j]!.code).rarity === "Event"
        ? 2
        : 1;
  const added = src.filter((j) => j === -1).length;
  const donors = [
    ...vacant.filter((j) => !c[j]),
    ...free,
    ...vacant.filter((j) => c[j]).sort((a, b) => rank(a) - rank(b)),
  ].slice(0, added);
  const replacements = donors.filter((j) => c[j] !== null);
  const spare = donors.filter(
    (j) => !p.some((n, k) => n === j && src[k] === -1),
  );
  const from = src.map((j, k) =>
    j !== -1 ? j : donors.includes(p[k]!) ? p[k]! : spare.shift()!,
  );
  const staged = c.slice();
  from.forEach((j, k) => {
    if (src[k] === -1) staged[j] = bee(r.codes[k]!, traits);
  });
  const out = move(staged, from, p);
  p.forEach((j, k) => {
    const code = r.codes[k]!,
      b = out[j]!;
    out[j] = {
      ...b,
      gifted: b.gifted || r.gift.includes(code),
      mutation: r.mutation || b.mutation,
      amount: r.mutation && b.mutation !== r.mutation ? 1 : b.amount,
    };
  });
  const key = keyOf(r, p);
  return {
    cells: validate(out),
    priority: [key, ...f.priority.filter((t) => t !== key)].slice(0, 125),
    optional,
    replacements,
  };
}
