import raw from "../../../data/combinations/test-realm.json";
import { catalog as archive, validateCatalog } from "./index";

const source = {
  upstream: "https://bssmeta.org/guides/hive-combos",
  observed: "2026-12-25",
  confidence: "community",
};
const revisedEffects = {
  upstream: "https://bss-tools.com/hive-combos/changelog",
  observed: "2027-01-01",
  confidence: "community",
};
const { species, variants } = validateCatalog(
  archive.species,
  raw.map(({ id, familyId, name, effect, cells }) => ({
    id,
    familyId,
    name,
    effect,
    cells,
  })),
  204,
);
export const catalog = {
  species,
  variants: variants.map((v, i) => {
    const { sourceId, gift, mutation, level, reward } = raw[i]!;
    return {
      ...v,
      source:
        sourceId === "HC321" || sourceId === "HC391" ? revisedEffects : source,
      sourceId,
      gift,
      mutation,
      level,
      reward,
    };
  }),
};
