import {
  frameWriter,
  inflate,
  prefix,
  type LocalSave,
  type PackedSave,
} from "./localFrames";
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
type Stored = LocalSave & { revision: number };
type Issue = "conflict" | "quota" | "write" | "blocked" | "damaged" | "invalid";
type Status = Issue | "saving" | "saved" | "off";
const delays = [1000, 3000, 9000];

async function openDatabase() {
  const connection = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("bsscomb-editor", 1);
    let blocked = false;
    request.onupgradeneeded = () =>
      request.result.createObjectStore("workspace");
    request.onsuccess = () =>
      blocked ? request.result.close() : resolve(request.result);
    request.onerror = request.onblocked = () => {
      blocked = true;
      reject(Error("Storage unavailable"));
    };
  });
  connection.onversionchange = () => connection.close();
  return connection;
}

async function load() {
  let pack = frameWriter();
  let previousKeys: string[] = [],
    damagedKeys: string[] = [];
  const cache = new Map<string, string>();
  let previous: Stored | undefined;
  let db: IDBDatabase | undefined,
    revision = 0,
    failed = false,
    dirty = false;
  try {
    db = await openDatabase();
    const read = <T>(key: string) =>
      new Promise<T | undefined>((resolve, reject) => {
        const r = db!
          .transaction("workspace")
          .objectStore("workspace")
          .get(key);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
    const [saved, backup, damaged] = await Promise.all([
      read<Stored>(studioKey),
      read<Stored>("studio13.previous"),
      read<Stored>("studio13.damaged"),
    ]);
    if (saved !== undefined) {
      previousKeys = Array.isArray(backup?.parts) ? backup.parts : [];
      damagedKeys = Array.isArray(damaged?.parts) ? damaged.parts : [];
      const parts = new Map<string, string>();
      const keys = new Set([
        ...(Array.isArray(saved.parts) ? saved.parts : []),
        ...previousKeys,
      ]);
      await Promise.all(
        [...keys]
          .filter((key) => typeof key === "string" && key.startsWith(prefix))
          .map(async (key) => {
            const value = await read<string>(key);
            if (typeof value === "string") parts.set(key, value);
          }),
      );
      if (Array.isArray(saved.parts))
        pack = frameWriter({ ...saved, records: parts });
      if (backup) previous = { ...backup, raw: inflate(backup, parts) };
      if (!Number.isSafeInteger(saved.revision) || saved.revision < 0)
        throw Error("Invalid workspace");
      revision = saved.revision;
      // Invalid payloads must still reach the editor's recovery path.
      cache.set(
        workspaceKey,
        typeof saved.raw === "string" ? inflate(saved, parts) : "",
      );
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
  return {
    db,
    pack,
    cache,
    revision,
    previous,
    previousKeys,
    damagedKeys,
    failed,
    dirty,
  };
}
export async function storage() {
  const initial = await load();
  let { db, pack, revision, previousKeys, damagedKeys, dirty } = initial;
  const { cache, previous } = initial;
  let pending: PackedSave | undefined,
    recovering = false,
    writing = false,
    paused = false;
  let issue: Issue | undefined = initial.failed ? "blocked" : undefined;
  let attempts = 0,
    timer: number | undefined;
  let notify: (state: Status, retrying: boolean) => void = () => {};
  function report() {
    notify(
      paused ? "off" : (issue ?? (writing || dirty ? "saving" : "saved")),
      timer !== undefined,
    );
  }
  function cancel() {
    window.clearTimeout(timer);
    timer = undefined;
  }
  function stop(reason: Issue) {
    cancel();
    issue = reason;
    dirty = true;
    report();
  }
  function failure(reason: unknown) {
    writing = false;
    dirty = true;
    if (issue === "invalid") return report();
    const name = reason instanceof DOMException ? reason.name : "";
    issue = name === "QuotaExceededError" ? "quota" : "write";
    if (name === "InvalidStateError") {
      db?.close();
      db = undefined;
    }
    if (!paused && issue === "write" && attempts < delays.length) {
      timer = window.setTimeout(retry, delays[attempts++]);
    }
    report();
  }
  function retry() {
    cancel();
    if (
      paused ||
      writing ||
      !pending ||
      issue === "blocked" ||
      issue === "damaged" ||
      issue === "invalid"
    )
      return;
    issue = undefined;
    dirty = true;
    flush();
  }
  function flush() {
    if (writing || issue || paused || !dirty || !pending) return;
    if (!db) {
      writing = true;
      openDatabase().then((connection) => {
        db = connection;
        writing = false;
        flush();
      }, failure);
      return;
    }
    const next = pending;
    const { raw, parts, records } = next;
    const recover = recovering;
    let advanced = false,
      rotated = previousKeys;
    dirty = false;
    writing = true;
    let conflict = false;
    let cause: unknown;
    try {
      const tx = db.transaction("workspace", "readwrite"),
        table = tx.objectStore("workspace"),
        read = table.get(studioKey);
      tx.onabort = () => {
        writing = false;
        if (conflict) stop("conflict");
        else failure(cause ?? tx.error);
      };
      read.onsuccess = () => {
        try {
          const current = read.result;
          if ((current === undefined ? 0 : current?.revision) !== revision) {
            conflict = true;
            tx.abort();
            return;
          }
          const old: Stored | undefined = read.result;
          const oldKeys = Array.isArray(old?.parts) ? old.parts : [];
          if (
            old &&
            !recover &&
            old.raw === raw &&
            JSON.stringify(parts) === JSON.stringify(oldKeys)
          )
            return;
          if (old) {
            if (recover) {
              table.put(old, "studio13.damaged");
              damagedKeys = oldKeys;
            } else {
              if (!old.parts) table.put(old, "studio13.before-parts");
              table.put(old, "studio13.previous");
              rotated = oldKeys;
            }
          }
          const keep = new Set([...records.keys(), ...rotated, ...damagedKeys]);
          for (const key of previousKeys)
            if (
              typeof key === "string" &&
              key.startsWith(prefix) &&
              !keep.has(key)
            )
              table.delete(key);
          const persisted = new Set(oldKeys);
          for (const [key, value] of records)
            if (!persisted.has(key)) table.put(value, key);
          table.put({ revision: revision + 1, raw, parts }, studioKey);
          advanced = true;
        } catch (err) {
          cause = err;
          tx.abort();
        }
      };
      tx.oncomplete = () => {
        if (advanced) revision++;
        previousKeys = rotated;
        recovering = false;
        writing = false;
        attempts = 0;
        if (dirty && !paused && !issue) flush();
        else report();
      };
    } catch (err) {
      failure(err);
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
        issue ||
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
        if (issue) throw Error("Storage unavailable");
        return cache.get(k) ?? null;
      }
      if (cache.has(k)) return cache.get(k)!;
      return localStorage.getItem(k);
    },
    setItem(k: string, v: string) {
      if (k === workspaceKey) throw Error("Use saveWorkspace");
      localStorage.setItem(k, v);
      cache.set(k, v);
    },
    subscribe(listener: typeof notify) {
      notify = listener;
    },
    pause() {
      paused = true;
      cancel();
      report();
    },
    damaged() {
      if (!issue) stop("damaged");
    },
    retry() {
      attempts = 0;
      retry();
    },
    // A user-initiated recovery reads a fresh snapshot. Its revision is
    // adopted only after validation. The write transaction still checks it.
    async reconcile(merge: (raw: string | null) => void) {
      const reason = issue;
      if (!reason || writing || paused) throw Error("Unavailable");
      const latest = await load();
      if (latest.failed || issue !== reason || writing || paused) {
        latest.db?.close();
        throw Error("Unavailable");
      }
      try {
        const raw = latest.cache.get(workspaceKey) ?? null;
        if (
          !raw &&
          (latest.revision || reason === "damaged" || reason === "conflict")
        )
          throw Error("Invalid workspace");
        merge(raw);
      } catch (error) {
        latest.db?.close();
        throw error;
      }
      db?.close();
      ({ db, pack, revision, previousKeys, damagedKeys } = latest);
      cancel();
      recovering = false;
      issue = undefined;
      attempts = 0;
      pending = undefined;
      dirty = true;
    },
    saveWorkspace(ws: Parameters<typeof pack>[0]) {
      const resume = paused;
      paused = false;
      try {
        const next = pack(ws);
        if (
          pending?.raw !== next.raw ||
          JSON.stringify(pending?.parts) !== JSON.stringify(next.parts)
        ) {
          pending = next;
          dirty = true;
        }
        if (issue === "invalid") issue = undefined;
      } catch {
        if (!issue || issue === "write" || issue === "quota") stop("invalid");
        else report();
        return;
      }
      if (resume && issue === "write") retry();
      if (dirty && !writing && !issue) queueMicrotask(flush);
      report();
    },
    get saving() {
      return writing || dirty;
    },
    get unavailable() {
      return !!issue;
    },
    readKey: recentKey,
  };
}
