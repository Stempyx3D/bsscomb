import data from "./beequips.json";

// Shared by all types. Potential influences rolls, it isn't an instance's roll.
const potential = Object.freeze({
  min: 0,
  max: 5,
  shopStep: 0.5,
  displayStep: 1,
});
const wax = Object.freeze({
  attempts: 5,
  points: Object.freeze({ Soft: 1, Hard: 2, Caustic: 4, Swirled: 0 }),
  reroll: "Swirled",
});

export const templates = Object.freeze(
  data.map((item) => {
    Object.freeze(item.requirements.bees);
    Object.freeze(item.requirements.rarities);
    Object.freeze(item.requirements);
    for (const stat of item.stats) {
      if (stat.wax) Object.freeze(stat.wax);
      Object.freeze(stat);
    }
    Object.freeze(item.stats);
    return Object.freeze({ ...item, potential, wax });
  }),
);

const names = new Map(templates.map((t) => [t.name.toLowerCase(), t]));
// v3 gear uses a free-form name. Keep custom names and all configured values
// intact. Stored and attached gear resolve through the same derived link.
export function templateFor(instance) {
  return names.get(instance.name.trim().toLowerCase());
}
