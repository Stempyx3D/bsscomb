import raw from "../../../data/combinations/test-realm.json";
import { catalog as archive, validateCatalog } from "./index";

const source = {
  upstream: "https://hive-combos.mixante.workers.dev/",
  observed: "2026-12-18",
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
  200,
);
export const catalog = {
  species,
  variants: variants.map((v, i) => {
    const { sourceId, gift, mutation, level, reward } = raw[i]!;
    return { ...v, source, sourceId, gift, mutation, level, reward };
  }),
};
