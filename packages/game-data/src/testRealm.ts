import raw from "../../../data/combinations/test-realm.json";
import { catalog as archive, validateCatalog } from "./index";

const source = {
  upstream: "https://bssmeta.org/guides/hive-combos",
  observed: "2026-12-25",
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
    return { ...v, source, sourceId, gift, mutation, level, reward };
  }),
};
