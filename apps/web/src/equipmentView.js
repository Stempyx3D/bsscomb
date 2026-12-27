/* global innerWidth,innerHeight,fetch,FileReader */
import { beequipIcons } from "./beequipIcons";
import { templateFor } from "./beequipTemplates";
import { gearTarget, unequip } from "./equipment";

export function equipmentView({
  $,
  esc,
  cell,
  describe,
  snapshot,
  gearCatalog,
  openProfile,
  closeBee,
  closeStat,
  closePicker,
  commitInventory,
}) {
  const reason = $("gearReason");
  const iconFor = (item) => beequipIcons.get(templateFor(item)?.id);
  function artwork(item, src = iconFor(item)?.src) {
    const art = src
      ? `<image href="${src}" width="24" height="24"/>`
      : (iconFor(item)?.vector ??
        '<path d="M3 9l4-5h10l4 5-9 12z" fill="#89d8ff"/>');
    return `<g transform="translate(-12 24)"><title>${esc(item.name)}</title>${art}</g>`;
  }
  function badge(item, i) {
    return `<g data-equipped="${i}" role="button" tabindex="0" aria-label="View ${esc(item.name)}"><rect x="-13" y="23" width="26" height="26" fill="transparent"/>${artwork(item)}</g>`;
  }
  // SVG images loaded via a Blob cannot depend on external sprite URLs.
  async function embed(src) {
    const response = await fetch(src);
    if (!response.ok) throw Error("Missing Beequip sprite");
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  function exportBadges(traits = snapshot().traits) {
    const images = new Map();
    return Promise.all(
      traits.map(async ({ beequip: item }) => {
        if (!item) return "";
        const src = iconFor(item)?.src;
        if (!src || src.startsWith("data:")) return artwork(item);
        if (!images.has(src)) images.set(src, embed(src));
        return artwork(item, await images.get(src));
      }),
    );
  }
  function store(i, item) {
    const now = snapshot();
    if (!item || now.l.includes(i) || now.traits[i]?.beequip !== item) return;
    commitInventory(unequip(now, i), item.name + " moved to Inventory");
  }
  function highlight(drag) {
    const frame = snapshot();
    drag.targets = frame.h.map((_, i) => {
      const target = gearTarget(frame, drag.item, i, describe);
      cell(i).dataset.gearState = target.state;
      return target;
    });
  }
  function hover(drag, p, i) {
    const why = drag.targets[i]?.reason;
    reason.hidden = !why;
    if (!why) return;
    reason.textContent = why;
    const rect = $("canvas").getBoundingClientRect();
    const x = drag.touch
      ? rect.left + (rect.width - reason.offsetWidth) / 2
      : p.clientX + 26;
    const y = drag.touch ? rect.top + 6 : p.clientY - reason.offsetHeight - 22;
    reason.style.left =
      Math.max(6, Math.min(x, innerWidth - reason.offsetWidth - 6)) + "px";
    reason.style.top =
      Math.max(6, Math.min(y, innerHeight - reason.offsetHeight - 6)) + "px";
  }
  function reset() {
    reason.hidden = true;
    $("board")
      .querySelectorAll("[data-gear-state]")
      .forEach((el) => delete el.dataset.gearState);
  }
  function edit(i) {
    const frame = snapshot(),
      item = frame.traits[i]?.beequip;
    if (!item) return;
    $("notice8").hidden = true;
    closeBee();
    closeStat();
    closePicker();
    const t = templateFor(item),
      locked = frame.l.includes(i);
    const profile = $("beeProfile");
    profile.innerHTML = t
      ? gearCatalog.profile(t)
      : `<h2 id="beeHeading">${esc(item.name)}</h2>`;
    const anchor = profile.querySelector(".profileRate") || $("beeHeading");
    anchor.insertAdjacentHTML(
      "afterend",
      `<div id="gearEdit">${locked ? "Unlock this bee to remove its Beequip." : '<button type="button" id="unequip">Unequip to Inventory</button>'}</div>`,
    );
    if (!locked) $("unequip").onclick = () => store(i, item);
    openProfile(cell(i));
  }
  return { badge, exportBadges, store, highlight, hover, reset, edit };
}
