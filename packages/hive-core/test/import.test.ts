import { expect, it } from "vitest";
import { previewImport, exportV1 } from "../src";

const read = (v: unknown) => previewImport(JSON.stringify(v), "local");
const blank = "-".repeat(50);
const record = {
  title: "Hive",
  slots: Array.from(blank),
  id: "external-1",
  time: 0,
};
const backup = { format: "honeycomb-library", version: 2, builds: [record] };
it("round trips the entire case-sensitive alphabet and empty slots", () => {
  const slots = Array.from(
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrst----",
  );
  const v1 = { version: 1, title: '[{"test"}] Caf\u00e9 \u{1F41D}', slots };
  const { hive } = previewImport("\uFEFF" + JSON.stringify(v1), "local")[0]!;
  expect(JSON.parse(exportV1(hive).json)).toEqual(v1);
  expect(hive.roster).toHaveLength(46);
  expect(hive.roster[0]).not.toHaveProperty("gifted");
});
it("normalizes legacy wrappers, grids, aliases and maps in A10 to E1 order", () => {
  const flat = [
    { bee: "Basic Bee" },
    { name: "musicbee" },
    { type: "K" },
    "k",
    null,
    "",
    "none",
    "eMpTy",
    ...Array(41).fill("-"),
    "T",
  ];
  const grid = Array.from({ length: 10 }, (_, i) =>
    flat.slice(i * 5, i * 5 + 5),
  );
  for (const input of [
    flat,
    grid,
    { slots: flat },
    { bees: grid },
    { hive: ["Title", flat] },
    ["Title", flat],
    { a10: "B", B10: "Music", C10: "K", D10: "k", e1: "Tabby" },
  ]) {
    const hive = read(input)[0]!.hive;
    expect(JSON.parse(exportV1(hive).json).slots.join("")).toBe(
      "BKKk" + "-".repeat(45) + "T",
    );
  }
  expect(read({ name: "Alias", hive: blank })[0]!.hive.title).toBe("Alias");
  expect(read(["Pair", flat])[0]!.hive.title).toBe("Pair");
});
it("keeps identities, rolls and independent locks together through a same-species permutation", () => {
  const original = read({ A10: "K", E1: "K" })[0]!.hive;
  const roster = original.roster.map((b, i) => ({
    ...b,
    mutation: { type: "example", roll: i },
    gifted: false,
    locks: { ...b.locks, attributes: i === 1 },
  }));
  const swapped = { ...original, roster, cells: [...original.cells].reverse() };
  expect(swapped.cells[0]).not.toBe(original.cells[0]);
  expect(roster.find((b) => b.id === swapped.cells[0])).toMatchObject({
    gifted: false,
    mutation: { roll: 1 },
    locks: { attributes: true, position: false, replacement: false },
  });
  expect(roster.find((b) => b.id === swapped.cells[49])?.mutation.roll).toBe(0);
  expect(exportV1(swapped).warning).toContain("locks");
  for (const invalid of [
    { cells: [] },
    { cells: Array(50).fill(null) },
    { cells: Array(50).fill(roster[0]!.id) },
    { roster: [roster[0]!, roster[0]!] },
  ]) {
    expect(() => exportV1({ ...swapped, ...invalid })).toThrow();
  }
});
it("previews drafts and builds without trusting remote IDs or overwriting conflicts", () => {
  const draft = { title: "Hive", slots: record.slots };
  const other = { ...record, slots: { B1: "B" } };
  const input = JSON.stringify({
    ...backup,
    draft,
    builds: [record, other, other],
  });
  const rows = previewImport(input, "fresh");
  expect(rows.map((r) => r.action)).toEqual([
    "add",
    "skip-duplicate",
    "keep-both",
    "skip-duplicate",
  ]);
  expect(rows[1]).toMatchObject({
    label: "Build 1",
    sourceId: record.id,
    time: 0,
  });
  const ids = rows.flatMap((r) => r.hive.roster.map((b) => b.id));
  expect(new Set(ids).size).toBe(2);
  expect(ids).not.toContain(record.id);
  expect(previewImport(input, "fresh")).toEqual(rows);
  expect(previewImport(input, "again", [draft])[0]!.action).toBe(
    "skip-duplicate",
  );
  expect(read({ ...backup, builds: [], draft })).toHaveLength(1);
  expect(read({ builds: [blank] })).toHaveLength(1);
});
it("accepts 5000 builds and rejects 5001", () => {
  const builds = Array(5000).fill(record);
  expect(read({ ...backup, builds })).toHaveLength(5000);
  expect(() => read({ ...backup, builds: [...builds, record] })).toThrow();
});
it("rejects a whole invalid batch with context and leaves originals untouched", () => {
  const before = structuredClone(record);
  const input = {
    ...backup,
    builds: [record, { ...record, slots: { e1: "Unknown Bee" } }],
  };
  expect(() => previewImport(JSON.stringify(input), "local", [record])).toThrow(
    /Build 2 E1 Unknown species/,
  );
  expect(record).toEqual(before);
  expect(() => read({ ...backup, builds: [{ ...record, time: -1 }] })).toThrow(
    /Build 1 invalid time/,
  );
  expect(() =>
    read({ ...backup, draft: { title: "X", slots: { B2: "?" } } }),
  ).toThrow(/Draft B2/);
});
it("reports event exceptions only in explicit sandbox previews", () => {
  const text = JSON.stringify({ A10: "Bear", B10: "A" });
  expect(() => previewImport(text, "local")).toThrow(/B10 Duplicate event/);
  const row = previewImport(text, "local", [], "sandbox")[0]!;
  expect(row.hive.mode).toBe("sandbox");
  expect(row.warnings).toEqual(["B10 Duplicate event Bear"]);
  expect(() => exportV1(row.hive)).toThrow();
});
it("rejects raw prototype keys before schema parsing in every versioned map", () => {
  for (const text of [
    '{"version":1,"title":"x","slots":{"A1":"M","__proto__":"Q"}}',
    '{"format":"honeycomb-library","version":2,"draft":{"title":"x","slots":{"A1":"M","__proto__":"Q"}},"builds":[]}',
    '{"format":"honeycomb-library","version":2,"builds":[{"id":"ok","time":0,"title":"first","slots":{"A1":"M"}},{"id":"bad","time":0,"title":"x","slots":{"A1":"M","__pr\\u006fto__":"Q"}}]}',
  ])
    expect(() => previewImport(text, "local")).toThrow(/__proto__/);
  expect(
    read({ version: 1, title: "__proto__", slots: { A1: "M" } })[0]!.hive
      .cells[45],
  ).toBeTruthy();
});
it("bounds UTF-8 bytes independently of character count and JSON syntax", () => {
  const text = JSON.stringify("\u00e9".repeat(4000001));
  expect(text.length).toBeLessThan(8000000);
  expect(() => previewImport(text, "local")).toThrow(/8 MB/);
});
it("rejects ambiguous keys and excessive depth before import", () => {
  for (const text of [
    "{",
    '{"A1":"B","\\u00411":"C"}',
    "[".repeat(17) + "]".repeat(17),
  ])
    expect(() => previewImport(text, "local")).toThrow();
  expect(() => previewImport(JSON.stringify(blank), "")).toThrow();
});
it("fails closed on bad versions, shapes and values", () => {
  for (const input of [
    null,
    {},
    [],
    blank.slice(1),
    blank + "-",
    Array(10).fill(Array(4).fill(null)),
    { A11: null },
    { a1: "K", A1: "K" },
    { A1: 3 },
    { A1: "u" },
    { A1: {} },
    { A1: { bee: "K", type: "C" } },
    { slots: blank, hive: blank },
    { title: 1, slots: blank },
    { version: 3, slots: blank },
    { version: 1, title: "X", bees: blank },
    { ...backup, version: 1 },
    { ...backup, version: 3 },
    { ...backup, format: "other" },
    { ...backup, builds: [] },
    { builds: [{ version: 99, slots: blank }] },
  ])
    expect(() => read(input)).toThrow();
});
