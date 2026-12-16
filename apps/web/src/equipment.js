import { templateFor } from "./beequipTemplates";
import { beeProfiles } from "./rules";

function hasAbility(name, ability, gifted) {
  return beeProfiles[name][7].split(" · ").some((token) => {
    if (!gifted && token.includes("(Gifted)")) return false;
    const base = token.replace(/ \(Gifted\)$/, "").replace(/\+$/, "");
    return base === ability || base.endsWith(" " + ability);
  });
}

// Unknown custom v3 items have no game requirements. They still respect locks.
export function restriction(t, bee, traits) {
  if (!t) return "";
  const r = t.requirements;
  if (traits.level < t.minLevel)
    return `Requires level ${t.minLevel}+ (current level ${traits.level}).`;
  if (t.color !== "Any" && t.color !== bee.color)
    return `Requires a ${t.color} bee.`;
  if (r.bees.length && !r.bees.includes(bee.name + " Bee"))
    return "Only for " + r.bees.join(", ") + ".";
  if (r.rarities.length && !r.rarities.includes(bee.rarity))
    return "Requires " + r.rarities.join(" or ") + " rarity.";
  if (r.gifted && !traits.gifted) return "Requires a gifted bee.";
  if (r.mutation) {
    if (!traits.mutation)
      return r.mutation === "Any"
        ? "Requires a mutation."
        : `Requires the ${r.mutation} mutation.`;
    if (
      r.mutation !== "Any" &&
      traits.mutation.replace(/ %$/, "").toLowerCase() !==
        r.mutation.toLowerCase()
    )
      return `Requires the ${r.mutation} mutation.`;
  }
  if (r.ability && !hasAbility(bee.name, r.ability, traits.gifted))
    return `Requires the ${r.ability} ability.`;
  return "";
}

export function gearTarget(frame, item, i, describe) {
  const { h, traits, l } = frame;
  if (!h[i] || h[i] === "-")
    return { state: "empty", reason: "Choose an occupied slot." };
  const t = templateFor(item);
  const reason = l.includes(i)
    ? "This bee is locked."
    : restriction(t, describe(h[i]), traits[i]);
  if (reason) return { state: "blocked", reason };
  // Exclude the item being replaced, including another roll of this type.
  if (
    t &&
    traits.filter(
      (v, j) => j !== i && v.beequip && templateFor(v.beequip) === t,
    ).length >= t.hiveLimit
  )
    return {
      state: "blocked",
      reason: `${t.name} hive limit reached (${t.hiveLimit}).`,
    };
  return { state: traits[i].beequip ? "swap" : "ready" };
}

export function equip(frame, item, i, describe) {
  if (gearTarget(frame, item, i, describe).reason) return null;
  const inventory = frame.inventory.filter((x) => x.id !== item.id);
  const traits = frame.traits.slice();
  if (traits[i].beequip) inventory.push(traits[i].beequip);
  traits[i] = { ...traits[i], beequip: item };
  return { ...frame, traits, inventory };
}
export function unequip(frame, i) {
  const traits = frame.traits.slice();
  const { beequip, ...bee } = traits[i];
  traits[i] = bee;
  return { ...frame, traits, inventory: [...frame.inventory, beequip] };
}
