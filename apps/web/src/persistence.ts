import { patterns, defaults, type Frame, type Doc } from "./editor";
import { decode, verify, type Workspace } from "./workspace";
import { readJson } from "../../../packages/shared/src";
import { shortcuts } from "./Tools";
export const workspaceKey = "bsscomb.workspace.06";
const studioKey = "studio13";
const recentKey = "bsscomb.changelog.read";
const configKey = "bsscomb.preferences.09";
function toSlots(f: Frame) {
  const kept = f.priority.map((key) => {
    const [id, coords] = key.split("/");
    const r = patterns.find((x) => x.id === id)!;
    return [r.i, r.paths.findIndex((p) => p.join(".") === coords)];
  });
  return {
    h: f.cells.map((b) => b?.code ?? "-"),
    traits: f.cells.map((b) =>
      b
        ? {
            id: b.id,
            gifted: b.gifted,
            level: b.level,
            mutation: b.mutation,
            amount: b.amount,
          }
        : defaults,
    ),
    l: f.cells.flatMap((b, i) => (b?.locked ? [i] : [])),
    kept,
    p: kept[0] ?? null,
  };
}
function snapshots(d: Doc) {
  return d.snapshots.map((f) => ({
    owner: d.id,
    name: f.name,
    state: toSlots(f),
    desc: f.description,
    folder: "Snapshots",
    tags: "",
    fav: false,
    time: new Date().toISOString(),
  }));
}
export function translateFile(text: string) {
  const value = readJson(text);
  if (
    value &&
    typeof value === "object" &&
    ("h" in value ||
      (!("format" in value) &&
        "version" in value &&
        value.version === 1 &&
        "state" in value) ||
      ("format" in value &&
        value.format === "bsscomb" &&
        "version" in value &&
        (value.version === 1 || value.version === 3)))
  )
    return [value];
  const { docs, favorites } = decode(text);
  return docs.map((d) => ({
    format: "bsscomb",
    version: 1,
    name: d.name,
    description: d.description,
    state: toSlots(d),
    favorites,
    snapshots: snapshots(d),
  }));
}
export function migrate(w: Workspace) {
  verify(w);
  const s = w.settings;
  const display = {
    coords: s.ids,
    overlays: s.outlines,
    gifts: s.gifts,
    levels: s.levels,
    mutations: s.colors,
  };
  const doc = (d: Doc) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    state: toSlots(d),
    display,
    combos: w.favorites,
    log: [
      {
        title: "Imported workspace",
        time: new Date().toISOString(),
        state: toSlots(d),
      },
    ],
    history: d.undo.map(toSlots),
    redo: d.redo.map(toSlots),
  });
  const ws = {
    active: w.active,
    docs: w.docs.map(doc),
    closed: w.trash.map(doc),
    snaps: [...w.docs, ...w.trash].flatMap(snapshots),
    favs: w.favorites.filter((k) => k.length === 1),
    saved: patterns.filter((r) => w.favorites.includes(r.id)).map((r) => r.i),
    ui: {},
    keys: {},
    prefs: display,
  };
  const cfg = {
    lang: s.uk ? "Українська" : "English",
    updates:
      s.updates === "off"
        ? "Disabled"
        : s.updates === "all"
          ? "All updates"
          : "Major updates only",
    theme: s.theme === "Graphite" ? "Midnight" : s.theme,
    level: s.level,
    gift: s.gift,
    mut: s.mut,
    amount: Math.max(0.01, s.amount),
    accent: s.accent,
    face: s.face,
    format: s.format.toUpperCase(),
    uiScale: "100%",
    font: s.font,
    newName: s.newName || "New hive",
    reuse:
      s.reuse === "ask" ? "Ask" : s.reuse === "new" ? "Add new" : "Use old",
    defaultTool: shortcuts[s.defaultTool],
    bottom: s.top,
    dense: s.compact,
    limit: s.limit,
    pan: s.pan,
    wheel: s.wheel,
    contrast: s.contrast,
    reduce: s.reduce,
    patterns: s.distinct,
    background: s.grid ? "Grid" : s.dots ? "Dots" : "Solid",
  };
  return { ws, cfg };
}
type Stored = { revision: number; raw: string };
export async function storage() {
  const cache = new Map<string, string>();
  let previous: Stored | undefined,
    recovering = false;
  let db: IDBDatabase | undefined,
    revision = 0,
    failed = false,
    dirty = false;
  try {
    db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("bsscomb-editor", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("workspace");
      req.onsuccess = () => resolve(req.result);
      req.onerror = req.onblocked = () => reject(Error("Storage unavailable"));
    });
    db.onversionchange = () => db?.close();
    const read = <T>(key: string) =>
      new Promise<T | undefined>((resolve, reject) => {
        const r = db!
          .transaction("workspace")
          .objectStore("workspace")
          .get(key);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
    const saved = await read<Stored>(studioKey);
    if (saved !== undefined) {
      previous = await read<Stored>("studio13.previous");
      if (!Number.isSafeInteger(saved.revision) || saved.revision < 0)
        throw Error("Invalid workspace");
      revision = saved.revision;
      // Invalid payloads must still reach the editor's recovery path.
      cache.set(workspaceKey, typeof saved.raw === "string" ? saved.raw : "");
    } else {
      // Leave the original IDB record untouched as a migration checkpoint.
      const old = await read<{ data: Workspace }>("active");
      if (old !== undefined) {
        const { ws, cfg } = migrate(old.data);
        cache.set(workspaceKey, JSON.stringify(ws));
        localStorage.setItem(configKey, JSON.stringify(cfg));
        dirty = true;
      } else {
        const raw = localStorage.getItem(workspaceKey);
        if (raw) {
          if (!JSON.parse(raw)?.docs?.length)
            throw Error("Invalid local workspace");
          cache.set(workspaceKey, raw);
          dirty = true;
        }
      }
    }
  } catch {
    failed = true;
  }
  let writing = false;
  const status = (message: string) => {
    const label = document.getElementById("saveState");
    if (label) {
      if (label.dataset.autosave === "off" && message === "Saved locally")
        return;
      label.dataset.failed = String(failed);
      label.dataset.saved = String(message === "Saved locally");
      label.textContent = message;
    }
  };
  function flush() {
    if (writing || failed || !db || !dirty) return;
    const raw = cache.get(workspaceKey)!;
    dirty = false;
    writing = true;
    function error() {
      failed = true;
      writing = false;
      dirty = true;
      status("Unsaved · Export JSON");
    }
    try {
      const tx = db.transaction("workspace", "readwrite"),
        table = tx.objectStore("workspace"),
        read = table.get(studioKey);
      tx.onabort = error;
      read.onsuccess = () => {
        if ((read.result?.revision ?? 0) !== revision) {
          tx.abort();
          return;
        }
        if (read.result) {
          if (recovering) table.put(read.result, "studio13.damaged");
          else if (read.result.raw !== raw)
            table.put(read.result, "studio13.previous");
        }
        table.put({ revision: revision + 1, raw }, studioKey);
      };
      tx.oncomplete = () => {
        revision++;
        recovering = false;
        writing = false;
        if (dirty) flush();
        else status("Saved locally");
      };
    } catch {
      error();
    }
  }
  window.addEventListener("beforeunload", (e) => {
    if (
      dirty ||
      writing ||
      document.querySelector(
        '#saveState[data-failed="true"][data-saved="false"]',
      )
    ) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  return {
    recover() {
      if (
        !previous ||
        failed ||
        typeof previous.raw !== "string" ||
        !Number.isSafeInteger(previous.revision) ||
        previous.revision < 0 ||
        previous.revision >= revision
      )
        return;
      return previous.raw;
    },
    acceptRecovery() {
      recovering = true;
      dirty = true;
    },
    getItem(k: string) {
      if (k === workspaceKey) {
        if (failed) throw Error("Storage unavailable");
        return cache.get(k) ?? null;
      }
      if (cache.has(k)) return cache.get(k)!;
      return localStorage.getItem(k);
    },
    setItem(k: string, v: string) {
      if (k !== workspaceKey) {
        localStorage.setItem(k, v);
        cache.set(k, v);
        return;
      }
      if (failed) throw Error("Storage unavailable");
      if (cache.get(k) !== v) {
        dirty = true;
        cache.set(k, v);
      }
      flush();
      if (failed) throw Error("Storage unavailable");
    },
    get saving() {
      return writing || dirty;
    },
    get unavailable() {
      return failed;
    },
    readKey: recentKey,
  };
}
