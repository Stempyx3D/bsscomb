import { mutations } from "./rules";

// HC356 kept its ID but changed its center from Shy to Baby.
// Preserve all five original bees without claiming the retired pattern.
function retiredMembers(recipe, members) {
  if (recipe === "variant-K04o02p00K15K13" && members.join("") === "KopKK")
    return true;
  return (
    recipe === "variant-m02O00m11O22m20" &&
    members.length === 5 &&
    members.every((code, i) => code === "mOmOm"[i])
  );
}

// HC372, HC395 and HC458 used a straight column before Dec 20.
// Keep the same member order for stored items, but retire the old placement.
const bentColumns = new Set([
  "variant-b04O02i00",
  "variant-h04a02m00",
  "variant-HC458",
]);
function formerColumn(r, slots, h) {
  return (
    bentColumns.has(r.id) &&
    slots.length === 3 &&
    slots.every((j, k) => j === slots[0] - 5 * k && h[j] === r.cells[k][0])
  );
}
// Dec 25 replaced these diamonds with two-column layouts. Old paths
// were enumerated by left vertex, from top to bottom in slot order.
const diamonds = new Set([
  "variant-k01c12O10k21",
  "variant-a01G12G10a21",
  "variant-a01j12e10V21",
  "variant-HC432",
]);
function formerDiamond(r, slots, h) {
  if (!diamonds.has(r.id)) return false;
  const j = slots[0];
  if (!Number.isInteger(j) || j % 5 > 2) return false;
  const upper = j + 1 - ((j % 5) % 2 ? 5 : 0);
  return [j, upper + 5, upper, j + 2].every(
    (slot, k) => slot === slots[k] && h[slot] === r.cells[k][0],
  );
}
export function retiredPriority(r, index, h) {
  if (
    diamonds.has(r.id) &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < 27
  ) {
    const left = Array.from({ length: 50 }, (_, i) => i).filter(
      (j) => j % 5 <= 2 && (j % 5 === 1 ? j >= 5 : j < 45),
    )[index];
    const upper = left + 1 - ((left % 5) % 2 ? 5 : 0);
    if (
      formerDiamond(r, [left, upper + 5, upper, left + 2], h) &&
      !r.paths[index]?.every((j, k) => h[j] === r.cells[k][0])
    )
      return true;
  }
  // The former path list ran from anchor 10 to 49 in slot order.
  return (
    bentColumns.has(r.id) &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < 40 &&
    formerColumn(r, [index + 10, index + 5, index], h) &&
    !r.paths[index]?.every((j, k) => h[j] === r.cells[k][0])
  );
}

// One identity namespace per frame, including nested and equipped items.
export function readRoster(state, codes, recipes, newId) {
  const ids = new Set();
  function identity(id) {
    if (typeof id !== "string" || !id.trim() || id.length > 128 || ids.has(id))
      throw Error("Invalid or duplicate item identity.");
    ids.add(id);
    return id;
  }
  function field(value, max = 64, required = false) {
    if (
      typeof value !== "string" ||
      value.length > max ||
      (required && !value.trim())
    )
      throw Error("Invalid Beequip properties.");
    return value;
  }
  function gear(item) {
    if (
      item.kind !== "beequips" ||
      !Number.isInteger(item.potential) ||
      item.potential < 0 ||
      item.potential > 5 ||
      !Array.isArray(item.stats) ||
      item.stats.length > 64
    )
      throw Error("Invalid Beequip.");
    return {
      kind: "beequips",
      id: identity(item.id),
      name: field(item.name, 64, true),
      potential: item.potential,
      wax: field(item.wax, 256),
      stats: item.stats.map((s) => ({
        name: field(s.name, 64, true),
        value: field(s.value, 64, true),
      })),
    };
  }
  function traits(t, empty = false, legacy = false) {
    if (
      !t ||
      !Number.isInteger(t.level) ||
      t.level < 1 ||
      t.level > 25 ||
      typeof t.gifted !== "boolean" ||
      !mutations.includes(t.mutation) ||
      (t.amount !== undefined && (!Number.isFinite(t.amount) || t.amount < 0))
    )
      throw Error("Invalid level, mutation or gifted data.");
    if (empty && t.beequip != null) throw Error("Equipment needs a bee.");
    return {
      id: empty ? undefined : identity(legacy && t.id == null ? newId() : t.id),
      level: t.level,
      gifted: t.gifted,
      mutation: t.mutation,
      ...(t.amount !== undefined && { amount: t.amount }),
      ...(t.beequip != null && { beequip: gear(t.beequip) }),
    };
  }
  function bee(t) {
    if (
      t.kind !== "bees" ||
      typeof t.code !== "string" ||
      t.code.length !== 1 ||
      !codes.includes(t.code)
    )
      throw Error("Invalid stored bee.");
    return { kind: "bees", code: t.code, ...traits(t) };
  }
  if (!Array.isArray(state.traits) || state.traits.length !== 50)
    throw Error("Invalid traits.");
  const slots = state.traits.map((t, i) => traits(t, state.h[i] === "-", true));
  const items = state.inventory === undefined ? [] : state.inventory;
  if (!Array.isArray(items)) throw Error("Invalid inventory.");
  const inventory = items.flatMap((item) => {
    if (item?.kind === "bees") return bee(item);
    if (item?.kind === "beequips") return gear(item);
    const r = recipes.find((r) => r.id === item?.recipe);
    if (
      r &&
      item.kind === "combos" &&
      Array.isArray(item.members) &&
      retiredMembers(
        r.id,
        item.members.map((b) => b.code),
      )
    ) {
      identity(item.id);
      return item.members.map(bee);
    }
    if (
      item?.kind !== "combos" ||
      !r ||
      !Array.isArray(item.members) ||
      item.members.length !== r.cells.length ||
      item.members.some((b, i) => b.code !== r.cells[i][0])
    )
      throw Error("Invalid stored combo.");
    return {
      kind: "combos",
      id: identity(item.id),
      recipe: r.id,
      members: item.members.map(bee),
    };
  });
  return { traits: slots, inventory };
}

// Moves return a new frame so the hive and its inventory share one Undo step.
export function storeChoices({ h, traits, l, kept }, recipes, label, nameOf) {
  const choices = [];
  const member = (i) => ({ kind: "bees", code: h[i], ...traits[i] });
  h.forEach((code, i) => {
    if (code === "-" || l.includes(i)) return;
    const title =
      label(i) + " · " + nameOf(code) + " Bee · Lv " + traits[i].level;
    choices.push({ title, slots: [i], item: member(i) });
    const gear = traits[i].beequip;
    if (gear)
      choices.push({
        title: gear.name + " · " + title,
        slots: [i],
        item: gear,
      });
  });
  for (const [a, b] of kept) {
    const r = recipes[a],
      slots = r.paths[b];
    if (!slots.some((i) => l.includes(i)))
      choices.push({
        title: r.title + " · " + slots.map(label).join(", "),
        slots,
        item: { kind: "combos", recipe: r.id, members: slots.map(member) },
      });
  }
  return choices;
}
export function deposit(frame, choice, fresh, newId) {
  const { item, slots } = choice;
  const h = frame.h.slice(),
    traits = frame.traits.slice();
  if (slots.some((i) => frame.l.includes(i))) throw Error("Locked slot.");
  const inventory = frame.inventory.slice();
  function detach(bee) {
    const { beequip, ...rest } = bee;
    if (beequip) inventory.push(beequip);
    return rest;
  }
  const stored =
    item.kind === "combos"
      ? { ...item, id: newId(), members: item.members.map(detach) }
      : item.kind === "bees"
        ? detach(item)
        : item;
  for (const i of slots) {
    if (item.kind === "beequips")
      traits[i] = { ...traits[i], beequip: undefined };
    else {
      h[i] = "-";
      traits[i] = fresh();
    }
  }
  return {
    ...frame,
    h,
    traits,
    inventory: [...inventory, stored],
  };
}

export function placement(frame, item, i, recipes, events) {
  const { h, l } = frame;
  if (!Number.isInteger(i) || l.includes(i)) return null;
  if (item.kind === "beequips") return null; // Handled by equip().
  const members = item.members ?? [item];
  if (members.some((b) => events.includes(b.code) && h.includes(b.code)))
    return null;
  const r = item.members && recipes.find((r) => r.id === item.recipe);
  const slots = r
    ? r.paths.find(
        (p) => p.includes(i) && p.every((j) => h[j] === "-" && !l.includes(j)),
      )
    : h[i] === "-"
      ? [i]
      : null;
  return slots ? { slots, members, r } : null;
}

export function withdraw(frame, item, { slots, members, r }) {
  const h = frame.h.slice(),
    traits = frame.traits.slice();
  slots.forEach((j, k) => {
    const { code, kind, ...data } = members[k];
    if (kind !== "bees") throw Error("Invalid member.");
    h[j] = code;
    traits[j] = data;
  });
  return {
    ...frame,
    h,
    traits,
    preferred: r ? { r, p: slots } : frame.preferred,
    inventory: frame.inventory.filter((x) => x.id !== item.id),
  };
}

// Workspace priority uses indexes. Project files refer to stable recipe and
// member identities so catalog ordering cannot change a saved combination.
export function projectFrame(frame, recipes) {
  const { kept, p, ...state } = frame;
  function membership([a, b]) {
    const r = recipes[a],
      path = r.paths[b];
    if (!path.every((j, k) => state.h[j] === r.cells[k][0])) return null;
    return { recipe: r.id, members: path.map((j) => state.traits[j].id) };
  }
  return {
    ...state,
    combos: kept.map(membership).filter(Boolean),
    preferred: p ? membership(p) : null,
  };
}

export function workspaceFrame(state, recipes) {
  if (
    !Array.isArray(state?.inventory) ||
    !Array.isArray(state.traits) ||
    !Array.isArray(state.h) ||
    state.h.some((v, i) => v !== "-" && !state.traits[i]?.id) ||
    !Array.isArray(state.combos) ||
    state.combos.length > recipes.length
  )
    throw Error("Incomplete project.");
  const positions = new Map(state.traits.map((t, i) => [t.id, i]));
  function path(combo) {
    const r = recipes.find((r) => r.id === combo.recipe);
    if (
      !r ||
      !Array.isArray(combo.members) ||
      combo.members.length !== r.cells.length
    )
      throw Error("Invalid combo.");
    const slots = combo.members.map((id) => positions.get(id));
    const index = r.paths.findIndex((p) =>
      p.every((j, k) => slots[k] === j && state.h[j] === r.cells[k][0]),
    );
    if (
      index < 0 &&
      retiredMembers(
        r.id,
        slots.map((j) => state.h[j]),
      ) &&
      r.paths.some((p) => p.every((j, k) => slots[k] === j))
    )
      return null;
    if (index < 0 && formerDiamond(r, slots, state.h)) return null;
    if (index < 0 && formerColumn(r, slots, state.h)) return null;
    if (index < 0) throw Error("Invalid combo members.");
    return [r.i, index];
  }
  return {
    ...state,
    kept: state.combos.map(path).filter(Boolean),
    p: state.preferred ? path(state.preferred) : null,
  };
}
