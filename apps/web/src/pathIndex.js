// Cache only eligibility, never slot ownership. A single newly eligible path
// can displace many unrelated matches, so priority is replayed on every edit.
export function pathIndex(recipes, requirements) {
  const bySlot = Array.from({ length: 50 }, () => new Map());
  const matches = recipes.map(() => new Map());
  for (const recipe of recipes)
    recipe.paths.forEach((path, order) => {
      const entry = { recipe, path, order, matched: 0 };
      path.forEach((slot, k) => {
        const index = bySlot[slot],
          code = recipe.cells[k][0];
        if (!index.has(code)) index.set(code, []);
        index.get(code).push(entry);
      });
    });
  const previous = [],
    gift = [],
    mutation = [];
  const ordered = recipes.map(() => []);
  return (values, traits) => {
    const changes = new Set();
    for (let j = 0; j < values.length; j++) {
      const code = values[j],
        t = traits[j],
        old = previous[j];
      if (code === old && gift[j] === t.gifted && mutation[j] === t.mutation)
        continue;
      // Only paths crossing the fully matched boundary, or fully matched
      // paths with a trait edit, need a new requirements check.
      if (old !== code) {
        for (const entry of bySlot[j].get(old) ?? []) {
          if (entry.matched === entry.path.length) changes.add(entry);
          entry.matched--;
        }
      }
      for (const entry of bySlot[j].get(code) ?? []) {
        if (old !== code) entry.matched++;
        if (entry.matched === entry.path.length) changes.add(entry);
      }
      previous[j] = code;
      gift[j] = t.gifted;
      mutation[j] = t.mutation;
    }
    const dirty = new Set();
    for (const { recipe: r, path: p, order, matched } of changes) {
      const set = matches[r.i];
      if (matched === p.length) {
        set.set(order, { order, p, req: requirements(r, p, traits) });
        dirty.add(r.i);
      } else if (set.delete(order)) dirty.add(r.i);
    }
    for (const i of dirty)
      ordered[i] = [...matches[i].values()].sort((a, b) => a.order - b.order);
    return ordered;
  };
}
