import { z } from "zod";

const title = z.string();
const slots = z.union([
  z.string().length(50),
  z.array(z.unknown()).refine((a) => a.length === 10 || a.length === 50),
  // Validate the original map without rebuilding it or stripping any own keys.
  z.custom<Record<string, unknown>>(
    (v) => typeof v === "object" && v !== null && !Array.isArray(v),
  ),
]);
export const single = z.strictObject({ version: z.literal(1), title, slots });
const build = z.strictObject({
  title,
  slots,
  id: z.string().regex(/^[a-z0-9-]{1,55}$/i),
  time: z.number().min(0).lt(8640000000000000),
});
export const library = z.strictObject({
  format: z.literal("honeycomb-library"),
  version: z.literal(2),
  draft: z.strictObject({ title, slots }).optional(),
  builds: z.array(z.unknown()).max(5000),
});
export function readBuild(value: unknown, label: string) {
  const parsed = build.safeParse(value);
  if (!parsed.success)
    throw Error(label + " invalid " + parsed.error.issues[0]!.path.join("."));
  return parsed.data;
}

// Count delimiters outside strings before parsing. JSON.parse alone loses repeated keys.
export function readJson(text: string): unknown {
  if (text.length > 8000000 || new TextEncoder().encode(text).length > 8000000)
    throw Error("Import exceeds 8 MB");
  const input = text.replace(/^\uFEFF/, "");
  const scopes: Set<string>[] = [];
  for (let i = 0; i < input.length; i++) {
    const token = input[i];
    if (token === "[" || token === "{") {
      if (scopes.length >= 16) throw Error("Import too deeply nested");
      scopes.push(new Set());
    } else if (token === "]" || token === "}") scopes.pop();
    else if (token === '"') {
      const start = i;
      while (++i < input.length && input[i] !== '"') {
        if (input[i] === "\\") i++;
      }
      let next = i + 1;
      while (next < input.length && /\s/.test(input[next]!)) next++;
      if (input[next] !== ":") continue;
      const key = JSON.parse(input.slice(start, i + 1));
      if (key === "__proto__") throw Error("Invalid key __proto__");
      const scope = scopes.at(-1);
      if (scope?.has(key)) throw Error("Duplicate JSON key");
      scope?.add(key);
    }
  }
  return JSON.parse(input);
}
