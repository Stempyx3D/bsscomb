/* global matchMedia */
import { templates } from "./beequipTemplates";
import { beequipIcons } from "./beequipIcons";

function applies({ requirements: r, color }) {
  return (
    [
      r.bees.join(", "),
      r.rarities.join(" / "),
      color === "Any" ? "" : color + " bees",
      r.gifted ? "Gifted" : "",
      r.mutation &&
        (r.mutation === "Any" ? "Any mutation" : r.mutation + " mutation"),
      r.ability && r.ability + " ability",
    ]
      .filter(Boolean)
      .join(" · ") || "All bees"
  );
}
const stats = (t, scope) => t.stats.filter((s) => s.scope === scope);
const label = (s) => s.name.replace(/^[+x-]|%$/g, "");
const metric = (s) =>
  s.name.startsWith("x")
    ? label(s) + " ×"
    : s.name.replace(/^\+/, "").replace(/%$/, " %");
const names = (t, scope) => stats(t, scope).map(metric).join(", ");
const art = (t) => beequipIcons.get(t.id).html;
const byId = new Map(templates.map((t) => [t.id, t]));

export function beequipCatalog({
  favoriteIcon,
  colors,
  faceFor,
  $,
  esc,
  hint,
  beeDetail,
  dock,
  openProfile,
  closeBee,
  closePicker,
  closeStat,
  storeAll,
}) {
  const list = $("equipList"),
    search = $("gearQuery"),
    category = $("gearCategory"),
    color = $("gearColor");
  const favorites = new Set();
  let folded = false,
    previous = "";
  function render() {
    hint.hidden = true;
    const q = search.value.trim().toLowerCase();
    const matches = templates.filter(
      (t) =>
        (!category.value ||
          (category.value === "Favorites"
            ? favorites.has(t.id)
            : category.value === t.category)) &&
        (!color.value || color.value === t.color) &&
        [t.name, t.category, applies(t), ...t.stats.map((s) => s.name)].some(
          (x) => x.toLowerCase().includes(q),
        ),
    );
    $("gearCount").textContent =
      `${matches.length} of ${templates.length} Beequips`;
    if (!matches.length) {
      previous = "";
      list.innerHTML = '<p class="empty">No matching Beequips</p>';
      return;
    }
    const heading = `<button class="group fold" data-gear-fold data-count="${matches.length}" aria-expanded="${!folded}">Beequips</button>`;
    const html =
      heading +
      (folded
        ? ""
        : matches
            .map((t) => {
              const on = favorites.has(t.id);
              return `<div class="card species">
     <button class="arm" data-template="${t.id}" aria-label="${esc(t.name)}" aria-haspopup="dialog">${art(t)}<div>${esc(t.name)}<span>Lv ${t.minLevel}+ · ${t.color} color · Limit ${t.hiveLimit}</span><span>${esc(names(t, "hive"))}</span></div></button>
     <button class="star" data-gear-star="${t.id}" aria-pressed="${on}" aria-label="Favorite ${esc(t.name)}">${favoriteIcon}</button></div>`;
            })
            .join(""));
    if (html !== previous) {
      previous = html;
      list.innerHTML = html;
    }
  }
  function refresh() {
    folded = false;
    closeBee();
    render();
    list.scrollTop = 0;
  }
  search.oninput = category.onchange = color.onchange = refresh;
  $("gearReset").onclick = () => {
    search.value = category.value = color.value = "";
    refresh();
  };
  list.onpointerover = (e) => {
    const button = e.target.closest("[data-template]");
    if (
      !button ||
      e.pointerType !== "mouse" ||
      !matchMedia("(hover: hover) and (pointer: fine)").matches ||
      !beeDetail.hidden
    )
      return;
    const t = byId.get(button.dataset.template);
    hint.innerHTML = `<b>${esc(t.name)}</b><div>Level ${t.minLevel}+ · Limit ${t.hiveLimit} · ${t.color} color</div>
    <div>Bees: ${esc(applies(t))}</div><div>Hive bonus: ${esc(names(t, "hive"))}</div>
    <div>Stats: ${esc([...stats(t, "bee"), ...stats(t, "ability")].map(metric).join(", "))}</div>`;
    hint.hidden = false;
    dock(hint, button.getBoundingClientRect());
  };
  list.onpointerout = list.onscroll = () => {
    hint.hidden = true;
  };
  function group(t, scope, title) {
    const rows = stats(t, scope);
    if (!rows.length) return "";
    return `<div class="gearStats"><b>${title}</b>${rows
      .map((s) => {
        return `<div><span>${esc(label(s))}</span> ${esc(s.range?.replace(/^(.+) – \1$/, "$1") || "")}</div>`;
      })
      .join("")}</div>`;
  }
  list.onclick = (e) => {
    if (e.target.closest("[data-gear-fold]")) {
      folded = !folded;
      render();
      return;
    }
    const star = e.target.closest("[data-gear-star]");
    if (star) {
      const id = star.dataset.gearStar;
      if (favorites.has(id)) favorites.delete(id);
      else favorites.add(id);
      storeAll();
      render();
      list
        .querySelector(`[data-gear-star="${id}"]`)
        ?.focus({ preventScroll: true });
      return;
    }
    const button = e.target.closest("[data-template]");
    if (!button) return;
    closeBee();
    closeStat();
    closePicker();
    const t = byId.get(button.dataset.template);
    $("beeProfile").innerHTML = profile(t);
    openProfile(button);
  };
  function profile(t) {
    const { bees, rarities } = t.requirements;
    const faces = bees
      .map(
        (name) =>
          `<span class="requiredFace" title="${esc(name)}" role="img" aria-label="${esc(name)}">${faceFor(name)}</span>`,
      )
      .join("");
    const types = rarities
      .map((r) => `<b style="color:${colors[r]}">${esc(r)}</b>`)
      .join(" / ");
    const rest = applies({
      ...t,
      requirements: { ...t.requirements, bees: [], rarities: [] },
    });
    const conditions = [
      types,
      rest === "All bees" && (faces || types) ? "" : esc(rest),
    ]
      .filter(Boolean)
      .join(" · ");
    return `<h2 id="beeHeading">${esc(t.name)}</h2>
     <div class="profileHead">${art(t)}<div><b>${t.category}</b><span>${t.color} color</span>
      <dl><div><dt>Level</dt><dd>${t.minLevel}+</dd></div><div><dt>Hive limit</dt><dd>${t.hiveLimit}</dd></div></dl></div></div>
     <div class="profileRate gearRequirements">Bees: ${faces}${conditions}</div>
     ${group(t, "bee", "Bee stats")}${group(t, "ability", "Abilities")}${group(t, "hive", "Hive bonuses")}`;
  }
  return {
    profile,
    byId,
    render,
    favorites,
    restore(ids) {
      for (const id of ids) if (byId.has(id)) favorites.add(id);
    },
  };
}
