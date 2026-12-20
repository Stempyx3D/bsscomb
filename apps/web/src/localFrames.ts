// One small workspace envelope and separately versioned hive and undo records.
// A new envelope and all referenced records commit in the same IDB transaction.
type Hive = {
  state: object;
  log: object[];
  history?: object[];
  redo?: object[];
};
type Project = { docs: Hive[]; closed: Hive[] };
export type LocalSave = { raw: string; parts?: string[] };
export type PackedSave = LocalSave & { records: Map<string, string> };
export const prefix = "studio13.part.";
export function frameWriter(seed?: PackedSave) {
  const cache = new WeakMap<object, string>();
  const keys = new WeakMap<Hive, Map<string, [string, string]>>();
  function encode(frame: object) {
    const hit = cache.get(frame);
    if (hit !== undefined) return hit;
    const raw = JSON.stringify(frame);
    cache.set(frame, raw);
    return raw;
  }
  // The inactive hives retain their arrays. Logs may be prepended in place.
  const arrays = new WeakMap<object[], { items: object[]; raw: string }>();
  function array(items: object[]) {
    const prev = arrays.get(items);
    if (
      prev &&
      prev.items.length === items.length &&
      items.every((v, i) => v === prev.items[i])
    )
      return prev.raw;
    const raw = "[" + items.map(encode).join(",") + "]";
    arrays.set(items, { items: items.slice(), raw });
    return raw;
  }
  return function pack(workspace: Project): PackedSave {
    const records = new Map<string, string>(),
      parts: string[] = [];
    const split = workspace.docs.length + workspace.closed.length > 1;
    function hive(d: Hive) {
      const { history, redo, state, log, ...meta } = d;
      const versions = keys.get(d) ?? new Map<string, [string, string]>();
      keys.set(d, versions);
      function part(kind: string, raw: string) {
        let entry = versions.get(kind);
        if (!entry || entry[1] !== raw) {
          const id = seed?.parts?.[parts.length];
          entry = [
            id && seed?.records.get(id) === raw
              ? id
              : prefix + crypto.randomUUID(),
            raw,
          ];
          versions.set(kind, entry);
        }
        parts.push(entry[0]);
        records.set(entry[0], entry[1]);
      }
      part(
        "undo",
        `[${!!history},${!!redo},${array(history ?? [])},${array(redo ?? [])}]`,
      );
      if (!split) return { ...meta, state, log };
      part("hive", "[" + encode(state) + "," + array(log) + "]");
      return meta;
    }
    const raw = JSON.stringify({
      ...workspace,
      docs: workspace.docs.map(hive),
      closed: workspace.closed.map(hive),
    });
    seed = undefined;
    return { raw, parts, records };
  };
}
export function inflate(save: LocalSave, records: Map<string, string>) {
  if (save.parts === undefined) return save.raw;
  if (
    !Array.isArray(save.parts) ||
    save.parts.some((id) => typeof id !== "string" || !id.startsWith(prefix))
  )
    return "";
  try {
    const ws = JSON.parse(save.raw);
    const hives = [...ws.docs, ...ws.closed];
    const stride = hives.length > 1 ? 2 : 1;
    if (save.parts.length !== stride * hives.length) throw Error();
    const read = (i: number) => JSON.parse(records.get(save.parts![i]!)!);
    hives.forEach((d, i) => {
      const [hasUndo, hasRedo, undo, redo] = read(i * stride);
      if (!Array.isArray(undo) || !Array.isArray(redo)) throw Error();
      if (hasUndo) d.history = undo;
      if (hasRedo) d.redo = redo;
      if (stride === 2) [d.state, d.log] = read(i * stride + 1);
    });
    return JSON.stringify(ws);
  } catch {
    return "";
  } // Let the existing recovery flow validate the previous save.
}
