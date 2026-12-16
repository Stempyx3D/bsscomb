/* global innerWidth,innerHeight */
import { beequipIcons } from "./beequipIcons";
import { templateFor } from "./beequipTemplates";
import { gearTarget, unequip } from "./equipment";

export function equipmentView({
  $,
  esc,
  cell,
  describe,
  snapshot,
  stock,
  gearCatalog,
  openProfile,
  closeBee,
  closeStat,
  closePicker,
  commitInventory,
}) {
  const reason = $("gearReason");
  function badge(item, i) {
    if (!item) return "";
    const art =
      beequipIcons.get(templateFor(item)?.id)?.badge ??
      '<path d="M3 9l4-5h10l4 5-9 12z" fill="#89d8ff"/>';
    return `<g data-equipped="${i}" role="button" tabindex="0" aria-label="Edit ${esc(item.name)}" transform="translate(6 6)">
    <title>${esc(item.name)}</title><circle cx="12" cy="12" r="15" fill="#141c29" stroke="#899ab2" stroke-width="1.5"/>${art}</g>`;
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
      `<form id="gearEdit">
    ${stock.gearFields(item, true)}
    <div role="alert" hidden></div>
    ${locked ? "Unlock this bee to edit or remove its Beequip." : '<button type="button" id="unequip">Unequip to Inventory</button><button class="primary" type="submit">Apply</button>'}
   </form>`,
    );
    const form = $("gearEdit"),
      box = form.querySelector("[data-gear]");
    box.disabled = locked;
    box.elements.gearName.parentElement.hidden = true;
    box.querySelector("legend").textContent = "Individual stats";
    const current = () => {
      const now = snapshot();
      return !now.l.includes(i) && now.traits[i].beequip === item ? now : null;
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const now = current();
      if (!now) return;
      const next = stock.readGear(item, box);
      if (!next) {
        const warning = form.querySelector("[role=alert]");
        warning.hidden = false;
        warning.textContent =
          "Enter up to 64 stats as name = value, with up to 64 characters per field.";
        return;
      }
      now.traits[i] = {
        ...now.traits[i],
        beequip: { ...next, name: item.name },
      };
      commitInventory(now, "Edited " + item.name);
    };
    if (!locked)
      $("unequip").onclick = () => {
        const now = current();
        if (now)
          commitInventory(unequip(now, i), item.name + " moved to Inventory");
      };
    openProfile(cell(i));
  }
  return { badge, highlight, hover, reset, edit };
}
