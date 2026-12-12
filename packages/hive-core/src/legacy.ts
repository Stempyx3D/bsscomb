import { catalog, type Species } from "@bsscomb/game-data";
import { library, readBuild, readJson, single } from "@bsscomb/shared";
import { slots, type Hive, type Instance } from "./board";

function object(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
const byCode = new Map<string, Species>(
  catalog.species.map((b) => [b.code, b]),
);
const byName = new Map(catalog.species.map((b) => [b.name.toLowerCase(), b]));
function bee(value: unknown) {
  if (object(value)) {
    const fields = value;
    const keys = ["bee", "type", "name"].filter((k) =>
      Object.hasOwn(fields, k),
    );
    if (keys.length !== 1) throw Error("Invalid bee object");
    value = value[keys[0]!];
  }
  if (value === null) return null;
  if (typeof value === "string") {
    const s = value.trim();
    if (/^(?:-|empty|none)?$/i.test(s)) return null;
    const species =
      s.length === 1
        ? byCode.get(s)
        : byName.get(s.toLowerCase().replace(/bee$/, "").trimEnd());
    if (species) return species;
  }
  throw Error("Unknown species");
}

function unpack(input: unknown) {
  let raw = input,
    title: unknown = "Imported hive";
  if (object(input)) {
    const keys = ["slots", "bees", "hive"].filter((k) =>
      Object.hasOwn(input, k),
    );
    if (keys.length > 1) throw Error("Ambiguous hive");
    if (keys.length) {
      raw = input[keys[0]!];
      title = input.title ?? input.name ?? title;
    }
  }
  if (Array.isArray(raw) && raw.length === 2 && Array.isArray(raw[1]))
    [title, raw] = raw;
  if (typeof title !== "string") throw Error("Invalid title");
  if (typeof raw === "string" && raw.length === 50) raw = Array.from(raw);
  if (object(raw)) {
    const map = new Map<string, unknown>();
    for (const [key, v] of Object.entries(raw)) {
      const id = key.toUpperCase();
      if (!/^[A-E](10|[1-9])$/.test(id) || map.has(id))
        throw Error("Invalid or duplicate slot " + key.slice(0, 12));
      map.set(id, v);
    }
    if (!map.size) throw Error("Empty map");
    raw = slots.map((s) => map.get(s.id) ?? null);
  }
  if (
    Array.isArray(raw) &&
    raw.length === 10 &&
    raw.every((r) => Array.isArray(r) && r.length === 5)
  )
    raw = raw.flat();
  if (!Array.isArray(raw) || raw.length !== 50)
    throw Error("Expected 50 cells");
  return { title, values: raw };
}

export interface Preview {
  hive: Hive;
  sourceId?: string;
  time?: number;
  label: string;
  action: "add" | "skip-duplicate" | "keep-both";
  warnings: string[];
}
export interface LegacyRecord {
  title: string;
  slots: string[];
}

// namespace is allocated locally per import, never derived from backup metadata.
export function previewImport(
  text: string,
  namespace: string,
  existing: readonly LegacyRecord[] = [],
  mode: Hive["mode"] = "standard",
): Preview[] {
  if (!namespace.trim()) throw Error("Missing local namespace");
  const data = readJson(text);
  const titles = new Set(existing.map((r) => r.title));
  const fingerprint = (r: LegacyRecord) => JSON.stringify([r.title, r.slots]);
  const seen = new Set(existing.map(fingerprint));
  let next = 0;
  function parse(
    input: unknown,
    label: string,
    metadata?: { id: string; time: number },
  ): Preview {
    try {
      if (object(input) && ("version" in input || "format" in input))
        throw Error("Unexpected nested version");
      const { title, values } = unpack(input);
      const roster: Instance[] = [],
        warnings: string[] = [],
        codes: string[] = [];
      const events = new Set<string>();
      const cells = values.map((value, i) => {
        try {
          const species = bee(value);
          codes.push(species?.code ?? "-");
          if (!species) return null;
          if (species.rarity === "Event") {
            if (events.has(species.code)) {
              const issue = "Duplicate event " + species.name;
              if (mode === "standard") throw Error(issue);
              warnings.push(slots[i]!.id + " " + issue);
            }
            events.add(species.code);
          }
          const id = `${namespace}/${++next}` as const;
          roster.push({
            id,
            speciesId: species.code,
            locks: { position: false, replacement: false, attributes: false },
          });
          return id;
        } catch (e) {
          throw Error(slots[i]!.id + " " + (e as Error).message, { cause: e });
        }
      });
      const key = fingerprint({ title, slots: codes });
      const action = seen.has(key)
        ? "skip-duplicate"
        : titles.has(title)
          ? "keep-both"
          : "add";
      seen.add(key);
      titles.add(title);
      return {
        hive: {
          title,
          mode,
          catalogRevision: catalog.manifest.revision,
          cells,
          roster,
        },
        label,
        action,
        warnings,
        sourceId: metadata?.id,
        time: metadata?.time,
      };
    } catch (e) {
      throw Error(label + " " + (e as Error).message, { cause: e });
    }
  }
  if (object(data)) {
    if (data.version === 1) {
      const { title, slots } = single.parse(data);
      return [parse({ title, slots }, "Hive")];
    }
    if ("version" in data || "format" in data || "builds" in data) {
      const legacy = !("version" in data) && !("format" in data);
      const batch = library.parse(
        legacy ? { ...data, format: "honeycomb-library", version: 2 } : data,
      );
      const rows: Preview[] = [];
      if (batch.draft) rows.push(parse(batch.draft, "Draft"));
      batch.builds.forEach((item, i) => {
        const label = "Build " + (i + 1);
        const record = legacy ? undefined : readBuild(item, label);
        rows.push(parse(item, label, record));
      });
      if (!rows.length) throw Error("Empty library");
      return rows;
    }
  }
  return [parse(data, "Hive")];
}

export function exportV1(hive: Hive) {
  if (
    hive.mode !== "standard" ||
    hive.catalogRevision !== catalog.manifest.revision ||
    hive.cells.length !== 50
  )
    throw Error("Incompatible legacy hive");
  const remaining = new Map(hive.roster.map((b) => [b.id, b]));
  if (remaining.size !== hive.roster.length) throw Error("Duplicate instance");
  const events = new Set<string>();
  const codes = Array.from(hive.cells, (id) => {
    if (id === null) return "-";
    const instance = remaining.get(id);
    const species = instance && byCode.get(instance.speciesId);
    if (!species || events.has(species.code))
      throw Error("Invalid roster or duplicate event");
    if (species.rarity === "Event") events.add(species.code);
    remaining.delete(id);
    return species.code;
  });
  if (remaining.size) throw Error("Unplaced instance");
  return {
    json: JSON.stringify({ version: 1, title: hive.title, slots: codes }),
    warning:
      "Legacy v1 loses identities, locks, attributes and catalog revision.",
  };
}
