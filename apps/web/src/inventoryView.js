import { windowedList } from "./windowedList";
import { templateFor } from "./beequipTemplates";
import { beequipIcons } from "./beequipIcons";
import { storeChoices, deposit } from "./inventory";
import { mutations } from "./rules";

const groups = { bees: "Bees", beequips: "Beequips", combos: "Combos" };
const bin = "M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7";
const gear = "M3 9l4-5h10l4 5-9 12zM3 9h18M8 9l4-5 4 5-4 12z";

export function inventoryView({
  $,
  esc,
  icon,
  tr,
  nameOf,
  svgFace,
  recipes,
  label,
  snapshot,
  fresh,
  newId,
  commit,
}) {
  const list = $("stored"),
    dialog = $("inventoryDialog"),
    select = $("selectStored"),
    remove = $("deleteStored");
  const windowed = windowedList(list);
  const folded = new Set(),
    selected = new Set();
  let confirming = null,
    selecting = false;
  const recipe = (item) => recipes.find((r) => r.id === item.recipe);
  const title = (item) =>
    item.kind === "bees"
      ? nameOf(item.code) + " Bee"
      : (item.name ?? recipe(item).title);
  const art = (item) =>
    item.kind === "bees"
      ? svgFace(item.code)
      : item.members
        ? recipe(item).icon
        : (beequipIcons.get(templateFor(item)?.id)?.html ?? icon(gear));
  const summary = (item) =>
    item.kind === "bees"
      ? [
          "Lv " + item.level,
          item.gifted ? "★ " + tr("Gifted") : "",
          item.mutation ? item.amount + " " + item.mutation : "",
          item.beequip?.name,
        ]
          .filter(Boolean)
          .join(" · ")
      : item.members
        ? recipe(item).names
        : "★ " + item.potential + " · " + item.stats.length + " " + tr("stats");
  const find = (id) => snapshot().inventory.find((x) => x.id === id);
  function card(item) {
    const id = esc(item.id),
      name = esc(title(item)),
      checked = selected.has(item.id);
    if (confirming === item.id)
      return `<div class="card species confirmItem" role="group" aria-label="${name}">
     <b>${tr("Are you sure")}</b><button data-cancel>${tr("Cancel")}</button><button class="removeItem" data-remove="${id}">${tr("Delete")}</button></div>`;
    const caption = esc(summary(item));
    return `<div class="card species ${item.kind} ${checked ? "picked" : ""}">
   <button class="arm" data-stored="${id}" aria-label="${name} · ${caption}" ${selecting ? 'aria-pressed="' + checked + '"' : 'aria-haspopup="dialog"'}>
    ${art(item)}<div>${name}<span>${caption}</span></div>
    ${item.kind === "beequips" ? "<small>" + name + "</small>" : item.kind === "bees" ? "<small>" + (item.gifted ? "★ " : "") + item.level + "</small>" : ""}
   </button>${selecting ? '<span class="tick" aria-hidden="true">' + (checked ? "✓" : "") + "</span>" : '<button class="star bin" aria-label="' + tr("Delete") + " " + name + '" data-bin="' + id + '">' + icon(bin) + "</button>"}
   </div>`;
  }
  function render() {
    select.setAttribute("aria-pressed", selecting);
    select.textContent = tr(selecting ? "Cancel" : "Select");
    remove.hidden = !selecting;
    remove.disabled = !selected.size;
    remove.textContent = tr("Delete") + " (" + selected.size + ")";
    $("storeFrom").hidden = $("newGear").hidden = selecting;
    const items = snapshot().inventory;
    const total = items.length;
    $("stockCount").textContent = total + (total === 1 ? " item" : " items");
    $("stockCount").hidden = selecting;
    const rows = [];
    for (const [kind, name] of Object.entries(groups)) {
      const entries = items.filter((i) => i.kind === kind),
        open = !folded.has(kind);
      rows.push({
        key: "heading:" + kind,
        full: true,
        html: () =>
          `<button class="group fold" data-section="${kind}" aria-expanded="${open}">${tr(name)} <b>${entries.length}</b></button>`,
      });
      if (!open) continue;
      if (entries.length)
        for (const item of entries)
          rows.push({ key: "item:" + item.id, html: () => card(item) });
      else
        rows.push({
          key: "empty:" + kind,
          full: true,
          html: () =>
            `<p class="stockEmpty">${tr("No stored " + name.toLowerCase())}</p>`,
        });
    }
    windowed.set(rows);
  }
  function mode(enabled = false, id = null) {
    confirming = null;
    selecting = enabled;
    selected.clear();
    if (id != null) selected.add(id);
    render();
  }
  function modal(heading, html, action, submit, danger = false) {
    dialog.innerHTML = `<form><h2 id="inventoryTitle">${esc(heading)}</h2>${html}
   <div role="alert"></div><div class="invButtons"><button type="button" data-cancel>${tr("Cancel")}</button>
   <button type="submit" class="${danger ? "removeItem" : "primary"}">${tr(action)}</button></div></form>`;
    dialog.querySelector("[data-cancel]").onclick = () => dialog.close();
    const form = dialog.querySelector("form");
    form.onsubmit = (e) => {
      e.preventDefault();
      const error = submit(form);
      if (error) form.querySelector('[role="alert"]').textContent = tr(error);
      else dialog.close();
    };
    dialog.showModal();
  }
  function discard(ids) {
    const frame = snapshot();
    commit(
      { ...frame, inventory: frame.inventory.filter((i) => !ids.has(i.id)) },
      "Delete stored items",
    );
  }
  remove.onclick = () => {
    if (!selected.size) return;
    const items = snapshot().inventory.filter((x) => selected.has(x.id));
    modal(
      tr("Delete selected items?"),
      `<dl>${Object.entries(groups)
        .map(
          ([k, n]) =>
            `<div><dt>${tr(n)}</dt><dd>${items.filter((i) => i.kind === k).length}</dd></div>`,
        )
        .join("")}</dl>`,
      "Delete",
      () => discard(selected),
      true,
    );
  };
  select.onclick = () => mode(!selecting);
  list.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.section) {
      if (folded.has(d.section)) folded.delete(d.section);
      else folded.add(d.section);
    } else if (d.bin) confirming = d.bin;
    else if (d.cancel !== undefined) confirming = null;
    else if (d.remove) return discard(new Set([d.remove]));
    else if (d.stored) {
      if (!selecting) return edit(find(d.stored));
      if (selected.has(d.stored)) selected.delete(d.stored);
      else selected.add(d.stored);
    }
    render();
    if (d.section)
      windowed.reveal("heading:" + d.section)?.focus({ preventScroll: true });
  };
  $("storeFrom").onclick = () => {
    const frame = snapshot(),
      choices = storeChoices(frame, recipes, label, nameOf);
    const options = Object.entries(groups)
      .map(([k, n]) => {
        const rows = choices
          .map(({ item, title }, i) =>
            item.kind === k
              ? `<option value="${i}">${esc(title)}</option>`
              : "",
          )
          .join("");
        return rows ? `<optgroup label="${tr(n)}">${rows}</optgroup>` : "";
      })
      .join("");
    modal(
      tr("Store from hive"),
      choices.length
        ? `<label>${tr("Item")}<select name="source">${options}</select></label>`
        : `<p>${tr("No unlocked bees to store.")}</p>`,
      "Store",
      (form) => {
        const choice = choices[form.elements.source.value];
        folded.delete(choice.item.kind);
        commit(deposit(frame, choice, fresh, newId), "Store from hive");
      },
    );
    dialog.querySelector('[type="submit"]').disabled = !choices.length;
  };

  function gearFields(g) {
    return `<fieldset data-gear><legend>Beequip</legend>
   <label>${tr("Name")}<input name="gearName" maxlength="64" required value="${esc(g.name)}"></label>
   <label>${tr("Potential")}<input name="potential" type="number" min="0" max="5" required value="${g.potential}"></label>
   <label>${tr("Wax")}<input name="wax" maxlength="256" value="${esc(g.wax)}"></label>
   <label>${tr("Stats (one per line, e.g. Pollen = +5%)")}<textarea rows="3" name="stats">${esc(g.stats.map((s) => s.name + " = " + s.value).join("\n"))}</textarea></label></fieldset>`;
  }
  function beeFields(b) {
    return `<fieldset data-member><legend>${esc(title(b))}</legend>
  <div class="invPair"><label>${tr("Level")}<input name="level" type="number" min="1" max="25" required value="${b.level}"></label>
  <label><input name="gifted" type="checkbox" ${b.gifted ? "checked" : ""}> ${tr("Gifted")}</label></div>
  <div class="invPair"><label>${tr("Mutation")}<select name="mutation">${mutations.map((m) => `<option value="${esc(m)}" ${m === b.mutation ? "selected" : ""}>${tr(m || "None")}</option>`).join("")}</select></label>
  <label>${tr("Boost")}<input name="amount" type="number" required min="0" step="any" value="${b.amount}" ${b.mutation ? "" : "disabled"}></label></div>
  ${b.beequip ? gearFields(b.beequip) : ""}</fieldset>`;
  }
  function readGear(g, box) {
    const f = box.elements;
    const stats = f.stats.value
      .split("\n")
      .filter((l) => l.trim())
      .map((line) => {
        const split = line.indexOf("=");
        return {
          name: split < 0 ? "" : line.slice(0, split).trim(),
          value: line.slice(split + 1).trim(),
        };
      });
    if (
      !f.gearName.value.trim() ||
      stats.length > 64 ||
      stats.some(
        (s) => !s.name || !s.value || s.name.length > 64 || s.value.length > 64,
      )
    )
      return null;
    return {
      ...g,
      name: f.gearName.value.trim(),
      potential: f.potential.valueAsNumber,
      wax: f.wax.value,
      stats,
    };
  }
  function edit(item, isNew = false) {
    confirming = null;
    render();
    const bees = item.members ?? (item.kind === "bees" ? [item] : null);
    modal(
      isNew ? tr("New Beequip") : title(item),
      bees ? bees.map(beeFields).join("") : gearFields(item),
      "Apply",
      (form) => {
        let next;
        if (bees) {
          const members = Array.from(
            form.querySelectorAll("[data-member]"),
            (box, i) => {
              const b = bees[i],
                f = box.elements;
              return {
                ...b,
                gifted: f.gifted.checked,
                level: f.level.valueAsNumber,
                mutation: f.mutation.value,
                amount: f.mutation.value ? f.amount.valueAsNumber : 0,
                ...(b.beequip && {
                  beequip: readGear(
                    b.beequip,
                    box.querySelector("[data-gear]"),
                  ),
                }),
              };
            },
          );
          if (!members.some((b) => b.beequip === null))
            next = item.members ? { ...item, members } : members[0];
        } else next = readGear(item, form.querySelector("[data-gear]"));
        if (!next)
          return "Enter a name and up to 64 stats using name = value (64 characters each).";
        const frame = snapshot();
        if (isNew) folded.delete(item.kind);
        if (isNew || JSON.stringify(next) !== JSON.stringify(item))
          commit(
            {
              ...frame,
              inventory: isNew
                ? [...frame.inventory, next]
                : frame.inventory.map((x) => (x.id === item.id ? next : x)),
            },
            isNew ? "New Beequip" : "Edit stored item",
          );
      },
    );
    dialog.onchange = (e) => {
      if (e.target.name === "mutation")
        e.target.closest("fieldset").elements.amount.disabled = !e.target.value;
    };
  }
  $("newGear").onclick = () =>
    edit(
      {
        id: newId(),
        kind: "beequips",
        name: "",
        potential: 0,
        wax: "",
        stats: [],
      },
      true,
    );
  return {
    refresh: windowed.refresh,
    reset: () => mode(),
    art,
    hold: (id) => mode(true, id),
    pickup: (id) => (selecting ? null : find(id)),
    cancel() {
      if (!selecting && !confirming) return false;
      mode();
      return true;
    },
  };
}
