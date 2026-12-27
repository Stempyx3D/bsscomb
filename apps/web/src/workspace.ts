import {
  create,
  defaults,
  frame,
  id,
  patterns,
  validate,
  bee,
  type Doc,
  type Frame,
  type Bee,
} from "./editor";
import { shortcuts } from "./Tools";
import { mutations } from "./rules";
import { readJson } from "../../../packages/shared/src";
import { previewImport } from "../../../packages/hive-core/src";
export const prefs = {
  uk: false,
  ids: false,
  levels: true,
  outlines: true,
  gifts: true,
  colors: true,
  dots: true,
  compact: false,
  reuse: "ask",
  updates: "major",
  accent: "#ffcf67",
  level: 17,
  theme: "Midnight",
  scale: 100,
  face: 90,
  pan: 100,
  wheel: 100,
  contrast: false,
  reduce: false,
  distinct: false,
  top: false,
  dashes: true,
  grid: false,
  newName: "New hive",
  gift: false,
  mut: "",
  limit: 50,
  format: "bssc",
  image: "PNG",
  width: 1080,
  bg: "Dark",
  info: true,
  title: true,
  startBlank: false,
  defaultTool: "select",
  font: 14,
  left: 0,
  right: 0,
  autosave: true,
  planning: false,
  keys: "{}",
};
export type Prefs = typeof prefs;
export function validatePrefs(value: unknown): Prefs {
  record(value);
  const out = { ...prefs };
  for (const key of Object.keys(prefs) as (keyof Prefs)[]) {
    const v = value[key];
    check(typeof v === typeof prefs[key]);
    Object.assign(out, { [key]: v });
  }
  const limits: Partial<Record<keyof Prefs, [number, number]>> = {
    level: [1, 25],
    font: [12, 18],
    scale: [85, 115],
    face: [60, 110],
    pan: [25, 200],
    wheel: [25, 200],
    limit: [5, 100],
    width: [360, 4096],
    left: [0, 480],
    right: [0, 560],
  };
  for (const [k, [low, high]] of Object.entries(limits)) {
    const n = Number(out[k as keyof Prefs]);
    check(n >= low && n <= high && Number.isInteger(n));
  }
  check(
    ["ask", "old", "new"].includes(out.reuse) &&
      ["major", "all", "off"].includes(out.updates) &&
      ["PNG", "SVG"].includes(out.image) &&
      ["Dark", "Light", "Transparent"].includes(out.bg) &&
      ["bssc", "json"].includes(out.format) &&
      ["Midnight", "Light", "System", "Forest", "Plum", "Graphite"].includes(
        out.theme,
      ),
  );
  check(
    mutations.includes(out.mut) &&
      /^#[0-9a-f]{6}$/i.test(out.accent) &&
      Object.hasOwn(shortcuts, out.defaultTool) &&
      out.newName.length <= 80,
  );
  const map = readJson(out.keys);
  record(map);
  for (const [k, v] of Object.entries(map))
    check(
      Object.hasOwn(shortcuts, k) && typeof v === "string" && /^[a-z]$/.test(v),
    );
  const bindings = Object.values({ ...shortcuts, ...map });
  check(new Set(bindings).size === bindings.length);
  return out;
}
export function importPrefs(text: string) {
  const raw = readJson(text);
  record(raw);
  check(raw.format === "bsscomb-settings" && raw.version === 1);
  return validatePrefs(raw.settings);
}
export type Workspace = {
  docs: Doc[];
  active: string;
  favorites: string[];
  recent: string[];
  settings: Prefs;
  read: string;
  trash: Doc[];
  version: 1;
  presets: Record<string, string>;
};
export function fresh(starter = true): Workspace {
  const d = create(starter);
  return {
    docs: [d],
    active: d.id,
    favorites: [],
    recent: [],
    settings: prefs,
    trash: [],
    read: "",
    version: 1,
    presets: {},
  };
}
function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Invalid project");
}
function record(a: unknown): asserts a is Record<string, unknown> {
  check(a && typeof a === "object" && !Array.isArray(a));
}
function title(a: unknown) {
  check(typeof a === "string" && a.trim() && a.length <= 120);
  return a;
}
function readBee(x: unknown): Bee {
  record(x);
  const { gifted, level, mutation, amount, locked, code, id } = x;
  check(
    typeof gifted === "boolean" &&
      typeof locked === "boolean" &&
      typeof code === "string" &&
      typeof level === "number" &&
      Number.isInteger(level) &&
      level >= 1 &&
      level <= 25 &&
      (amount === undefined ||
        (typeof amount === "number" &&
          Number.isFinite(amount) &&
          amount >= 0 &&
          amount <= 10000)) &&
      typeof mutation === "string" &&
      mutations.includes(mutation),
  );
  return {
    gifted,
    level,
    mutation,
    ...(amount !== undefined && { amount }),
    locked,
    code,
    id: title(id),
  };
}
const keys = new Set(
  patterns.flatMap((r) => r.paths.map((p) => r.id + "/" + p.join("."))),
);
function parseFrame(x: unknown): Frame {
  record(x);
  const { cells, name, priority } = x;
  check(
    Array.isArray(cells) &&
      cells.length === 50 &&
      Array.isArray(priority) &&
      priority.length <= patterns.length &&
      priority.every((p) => keys.has(p)),
  );
  const description = x.description ?? "";
  check(typeof description === "string" && description.length <= 2000);
  return {
    name: title(name),
    description,
    priority,
    cells: validate(cells.map((b) => (b === null ? null : readBee(b)))),
  };
}
function alpha(x: unknown, name: string): Frame {
  record(x);
  const { h, traits, l = [], p, kept = [] } = x;
  check(
    Array.isArray(h) &&
      h.length === 50 &&
      Array.isArray(traits) &&
      traits.length === 50 &&
      Array.isArray(l) &&
      l.every((i) => Number.isInteger(i) && i >= 0 && i < 50) &&
      Array.isArray(kept),
  );
  if (l.some((i) => h[i] === "-")) throw Error("Unsupported empty-slot lock");
  const priority = [...(p ? [p] : []), ...kept].map((pair) => {
    check(
      Array.isArray(pair) && pair.length === 2 && pair.every(Number.isInteger),
    );
    const r = patterns[pair[0]],
      path = r?.paths[pair[1]];
    check(r && path);
    return r.id + "/" + path.join(".");
  });
  return parseFrame({
    name,
    priority: [...new Set(priority)],
    cells: h.map((code, i) =>
      code === "-"
        ? null
        : { ...traits[i], code, id: id(), locked: l.includes(i) },
    ),
  });
}
export function encode(d: Doc, favorites: string[]) {
  return JSON.stringify({
    format: "bsscomb",
    version: 2,
    state: frame(d),
    snapshots: d.snapshots,
    favorites,
  });
}
export function decode(text: string) {
  const raw = readJson(text);
  if (
    raw &&
    typeof raw === "object" &&
    "format" in raw &&
    raw.format === "bsscomb"
  ) {
    const v: unknown = raw;
    record(v);
    check(v.format === "bsscomb" && (v.version === 1 || v.version === 2));
    const old = v.version === 1,
      main = old ? alpha(v.state, title(v.name)) : parseFrame(v.state);
    if (old && typeof v.description === "string")
      main.description = v.description.slice(0, 2000);
    const { snapshots = [], favorites = [] } = v;
    check(
      Array.isArray(snapshots) &&
        snapshots.length <= 100 &&
        Array.isArray(favorites) &&
        favorites.every((f) => typeof f === "string" && f.length < 150),
    );
    const list = snapshots.map((s) => {
      if (!old) return parseFrame(s);
      record(s);
      return alpha(s.state, title(s.name || s.label || main.name));
    });
    return {
      docs: [{ ...create(), ...main, snapshots: list }],
      favorites: favorites as string[],
    };
  }
  const entries = previewImport(text, id());
  check(entries.length && entries.length <= 100);
  return {
    docs: entries.map(({ hive }) => ({
      ...create(false, title(hive.title)),
      cells: validate(
        hive.cells.map((k) =>
          k
            ? bee(hive.roster.find((b) => b.id === k)!.speciesId, defaults)
            : null,
        ),
      ),
    })),
    favorites: [] as string[],
  };
}
export function verify(w: Workspace) {
  check(
    w.version === 1 &&
      w.docs.length &&
      w.docs.some((d) => d.id === w.active) &&
      typeof w.read === "string" &&
      Array.isArray(w.favorites) &&
      Array.isArray(w.recent) &&
      w.presets,
  );
  validatePrefs(w.settings);
  for (const d of [...w.docs, ...w.trash]) {
    title(d.id);
    parseFrame(d);
    [...d.undo, ...d.redo, ...d.snapshots].forEach(parseFrame);
  }
  return w;
}
// Serialize writes. The revision comparison runs inside the same transaction as put.
export async function connect() {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("bsscomb-editor", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("workspace");
    open.onsuccess = () => resolve(open.result);
    open.onerror = open.onblocked = () => reject(Error("Storage unavailable"));
  });
  db.onversionchange = () => db.close();
  type Entry = { revision: number; data: Workspace };
  const current = await new Promise<Entry | undefined>((resolve, reject) => {
    const read = db
      .transaction("workspace")
      .objectStore("workspace")
      .get("active");
    read.onsuccess = () => resolve(read.result);
    read.onerror = () => reject(read.error);
  });
  let revision = current?.revision ?? 0;
  const initial =
    current === undefined
      ? fresh()
      : verify({
          ...current.data,
          settings: { ...prefs, ...current.data.settings },
        });
  let pending = Promise.resolve();
  function save(data: Workspace) {
    pending = pending
      .catch(() => {})
      .then(
        () =>
          new Promise<void>((resolve, reject) => {
            verify(data);
            const tx = db.transaction("workspace", "readwrite"),
              store = tx.objectStore("workspace"),
              r = store.get("active");
            tx.oncomplete = () => {
              revision++;
              resolve();
            };
            tx.onabort = () =>
              reject(tx.error ?? Error("Newer workspace in another tab"));
            r.onsuccess = () => {
              if ((r.result?.revision ?? 0) !== revision) {
                tx.abort();
                return;
              }
              if (r.result && r.result.data.version !== data.version)
                store.put(r.result, "backup");
              store.put({ revision: revision + 1, data }, "active");
            };
          }),
      );
    return pending;
  }
  return { initial, save };
}
export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
