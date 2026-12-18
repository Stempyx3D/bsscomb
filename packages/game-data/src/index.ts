import { z } from "zod";
import rawBees from "../../../data/bees/archive.json";
import rawCombos from "../../../data/combinations/archive.json";
import manifest from "../../../data/manifests/archive.json";

export { manifest };
const code = z
  .string()
  .regex(/^[A-Za-t]$/)
  .brand<"SpeciesId">();
export type SpeciesId = z.infer<typeof code>;
const species = z.strictObject({
  code,
  name: z.string().min(1),
  rarity: z.enum(["Event", "Mythic", "Legendary", "Epic", "Rare", "Common"]),
  color: z.enum(["Blue", "Red", "Colorless"]),
});
export type Species = z.infer<typeof species>;
const variant = z.strictObject({
  id: z.string().startsWith("variant-"),
  familyId: z.string().startsWith("family-"),
  name: z.string().min(1),
  effect: z.string().min(1),
  cells: z
    .array(z.tuple([code, z.int().min(-4).max(4), z.int().min(-19).max(19)]))
    .min(1),
});
export function validateCatalog(
  bees: unknown,
  combinations: unknown,
  expectedCount = 125,
) {
  const speciesList = z.array(species).length(46).parse(bees);
  const codes = new Set(speciesList.map((b) => b.code));
  if (
    codes.size !== 46 ||
    new Set(speciesList.map((b) => b.name.toLowerCase())).size !== 46
  )
    throw Error("Duplicate species");
  const ids = new Set<string>();
  const variants = z
    .array(variant)
    .length(expectedCount)
    .parse(combinations)
    .map((v) => {
      if (ids.has(v.id)) throw Error("Duplicate variant");
      ids.add(v.id);
      const occupied = new Set<string>();
      const requirements = new Map<SpeciesId, number>();
      const offsets = v.cells.map(([speciesId, dx, dy], i) => {
        const key = dx + "," + dy;
        if (
          !codes.has(speciesId) ||
          occupied.has(key) ||
          (i === 0 && key !== "0,0") ||
          (dx - dy) % 2 !== 0
        )
          throw Error("Invalid cell in " + v.id);
        occupied.add(key);
        requirements.set(speciesId, (requirements.get(speciesId) ?? 0) + 1);
        return { speciesId, dx, dy };
      });
      return {
        id: v.id,
        familyId: v.familyId,
        name: v.name,
        effect: v.effect,
        offsets,
        requirements: requirements as ReadonlyMap<SpeciesId, number>,
        activation: "unverified",
        overlap: "unverified",
        bonusUnits: null,
        cap: null,
        source: manifest.source,
      } as const;
    });
  for (const v of variants)
    if (!ids.has(v.familyId.replace("family-", "variant-")))
      throw Error("Unknown family");
  return { species: speciesList, variants, manifest };
}
export const catalog = validateCatalog(rawBees, rawCombos);
export type Variant = (typeof catalog.variants)[number];
