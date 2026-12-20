import { equipmentView } from "./equipmentView";
import { equip as equipItem, gearTarget, restriction } from "./equipment";
import { templateFor } from "./beequipTemplates";
import { beequipCatalog } from "./beequipCatalog";
import {
  deposit,
  storeChoices,
  projectFrame,
  workspaceFrame,
  readRoster,
  placement,
  withdraw,
} from "./inventory";
import { inventoryView } from "./inventoryView";
import {
  alphaVersion,
  releaseLabel,
  releaseEntry,
  release022,
  release021,
  release020,
  release010,
} from "./version";
/* global Event,queueMicrotask,structuredClone,document,matchMedia,window,innerWidth,innerHeight,requestAnimationFrame,DOMPoint,clearTimeout,setTimeout,performance,MouseEvent,ResizeObserver,MutationObserver,crypto,FormData,Blob,URL,navigator,File,confirm,Image,ClipboardItem */
import ukExtra from "./uk.json";
import {
  bonuses,
  matchesMutation,
  mutations,
  mut10,
  mutationColors,
} from "./rules";
import { catalog } from "../../../packages/game-data/src/testRealm";
import { translateFile } from "./persistence";
const favoriteIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 3.1 6.5 7.1 1-5.1 5 .98 7.1L12 18.2l-6.08 3.4 1-7.1-5.12-5 7.1-1Z"/></svg>';
const species = catalog.species;
export function mount(store, png) {
  const recipes = catalog.variants.map(
    ({
      id,
      familyId,
      name,
      effect,
      offsets,
      sourceId,
      gift,
      mutation,
      level,
      reward,
    }) => ({
      sourceId,
      gift,
      mutation,
      level,
      reward,
      id,
      familyId,
      name,
      effect,
      cells: offsets.map(({ speciesId, dx, dy }) => [speciesId, dx, dy]),
    }),
  );
  const base10 = {
    updates: "Major updates only",
    lang: "English",
    start: "Resume",
    newName: "New hive",
    theme: "Midnight",
    accent: "#ffcf66",
    uiScale: "100%",
    font: 14,
    dense: false,
    animate: true,
    left: 0,
    right: 0,
    level: 17,
    gift: false,
    mut: "",
    amount: 1,
    background: "Dots",
    wheel: 100,
    pan: 100,
    face: 90,
    mode: "Strict",
    reuse: "Ask",
    dashes: true,
    bottom: false,
    defaultTool: "v",
    hidden: [],
    autosave: true,
    limit: 50,
    format: "BSSC",
    image: "PNG",
    width: "1080",
    bg: "Dark",
    info: false,
    title: true,
    contrast: false,
    reduce: false,
    patterns: false,
    keys: {},
  };
  const configKey = "bsscomb.preferences.09";
  let cfg = structuredClone(base10),
    cfgPast = [],
    cfgFuture = [],
    cat10 = 0;

  const $ = (id) => document.getElementById(id),
    abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrst",
    bees =
      "Bear Basic Bumble Cool Looker Stubborn Bubble Bucko Commander Diamond Music Ninja Buoyant Tadpole Fuzzy Digital Festive Gummy Puppy Tabby Vicious Bomber Brave Hasty Rad Rascal Demo Exhausted Fire Frosty Honey Rage Riley Shocked Baby Carpenter Demon Lion Shy Precise Spicy Vector Cobalt Crimson Photon Windy".split(
        " ",
      ),
    nameOf = (b) => bees[abc.indexOf(b)] || "Empty",
    groups = {
      Mythic: "MONnop",
      Event: "APQRSTUqrst",
      Legendary: "JKLijklm",
      Epic: "GHIabcdefgh",
      Rare: "CDEFWVXZY",
      Common: "B",
    },
    blue = "CDGHJLMNdqU",
    red = "QYZcfgkmnor",
    tone = (b) =>
      blue.includes(b) ? "Blue" : red.includes(b) ? "Red" : "Colorless",
    esc = (s) =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
  const colors = {
      Mythic: "#cfadff",
      Event: "#acf279",
      Legendary: "#60f2f1",
      Epic: "#ffcf51",
      Rare: "#f3f5ff",
      Common: "#ce8e51",
    },
    rarity = (b) => Object.keys(groups).find((g) => groups[g].includes(b));

  const filterDefs = ["#141417", "#f3492d", "#3b8ed1"]
    .map(
      (color, i) =>
        '<filter id="tint' +
        i +
        '" color-interpolation-filters="sRGB"><feFlood flood-color="' +
        color +
        '"/><feComposite in2="SourceAlpha" operator="in"/></filter>',
    )
    .join("");
  const faceDefs =
    '<defs><clipPath id="combClip"><polygon points="45,0 22.5,38 -22.5,38 -45,0 -22.5,-38 22.5,-38"/></clipPath></defs><defs>' +
    filterDefs +
    [...abc]
      .map(
        (b, i) =>
          '<image id="face' +
          b +
          '" width="40" height="40" href="data:image/png;base64,' +
          png[i] +
          '" ' +
          ("Ej".includes(b)
            ? ""
            : 'filter="url(#tint' +
              (b === "Q" || red.includes(b) ? 1 : blue.includes(b) ? 2 : 0) +
              ')"') +
          "/>",
      )
      .join("") +
    "</defs>";
  let faceScale = cfg.face;
  const faceCache = new Map();
  function face(b) {
    if (faceScale !== cfg.face) {
      faceScale = cfg.face;
      faceCache.clear();
    }
    if (faceCache.has(b)) return faceCache.get(b);
    const markup =
      '<polygon points="46,0 23,39 -23,39 -46,0 -23,-39 23,-39" stroke="#293950" stroke-width="2.5" fill="' +
      colors[rarity(b)] +
      '"/>' +
      decal(b);
    faceCache.set(b, markup);
    return markup;
  }
  const icons = Object.fromEntries([...abc].map((b) => [b, face(b)])),
    svgFace = (b) => '<svg viewBox="-49 -43 98 86">' + icons[b] + "</svg>";
  function decal(b, label = false) {
    const scale = ((label ? 1.42 : 1.87) * cfg.face) / 100;
    return (
      '<g clip-path="url(#combClip)" pointer-events="none"><use href="#face' +
      b +
      '" transform="translate(0 ' +
      (label ? -9 : 0) +
      ") scale(" +
      scale +
      ') translate(-20 -20)"/></g>'
    );
  }

  $("defs").innerHTML = faceDefs;
  const initial = Array(45).fill("-").concat(Array(5).fill("B"));
  function starterHive() {
    return {
      h: initial.slice(),
      traits: initial.map((v) => ({
        level: 17,
        gifted: v === "B",
        mutation: v === "B" ? "Ability rate %" : "",
        amount: v === "B" ? 1 : 0,
      })),
    };
  }

  function run() {
    const mobile = matchMedia("(max-width:960px)");
    const uiFactor = () =>
      ((mobile.matches ? 1 : 1.25) * parseInt(cfg.uiScale, 10)) / 100;
    const uiPx = (value) => Math.round(value * uiFactor());
    function applyScale() {
      const root = document.documentElement;
      root.style.setProperty("--ui-factor", String(uiFactor()));
      for (const [key, n] of Object.entries({
        "min-bees": 278,
        "max-bees": 370,
        "min-combos": 338,
        "max-combos": 460,
      })) {
        root.style.setProperty("--" + key, uiPx(n) + "px");
      }
      document.body.style.setProperty("--fs10", uiPx(cfg.font) + "px");
      root.classList.toggle(
        "scaled-desktop",
        !mobile.matches && uiFactor() > 1,
      );
      root.classList.toggle(
        "narrow-ui",
        !mobile.matches && innerWidth < uiPx(1220),
      );
      root.classList.toggle(
        "compact-ui",
        !mobile.matches && innerWidth < uiPx(890),
      );
    }
    window.addEventListener("resize", applyScale);
    const label = (i) => "ABCDE"[i % 5] + (10 - Math.floor(i / 5)),
      point = (i) => [
        (i % 5) * 75,
        Math.floor(i / 5) * 86 + ((i % 5) % 2 === 0 ? 43 : 0),
      ];
    const frequencies = (arr) =>
      arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
    const byXY = new Map(initial.map((v, i) => [point(i).join(), i]));
    const palette = [
      "#60eaff",
      "#ffb14a",
      "#ff83ce",
      "#ab98ff",
      "#99f983",
      "#fa8071",
      "#93acff",
    ];
    const special = [
      "Blue Team Go!",
      "Emboldening Song",
      "Hyper Pop",
      "Battle Momentum",
      "The Infants",
      "Unexpected Surprise",
    ];
    const effects = {
      Attack: /attack|damage|critical|sting|impale/i,
      Pollen: /pollen|gather|collect/i,
      Conversion: /conver|honey|capacity|balloon/i,
      Tokens: /token|gift|mark|bomb|haste|melody|focus|boost|inspire/i,
    };
    const states = [
      "Matched",
      "Have bees",
      "Missing",
      "Needs gifting",
      "Needs mutation",
      "Needs both",
    ];
    const nameCounts = frequencies(recipes.map((r) => r.name));
    recipes.forEach((r, i) => {
      r.i = i;
      r.tags = Object.keys(effects).filter((k) => effects[k].test(r.effect));
      if (!r.tags.length) r.tags.push("Other");
      r.title = nameCounts[r.name] > 1 ? r.name + " · " + r.sourceId : r.name;
      r.req = frequencies(r.cells.map((c) => c[0]));
      r.names = Object.entries(r.req)
        .map(([b, n]) => nameOf(b) + (n > 1 ? " ×" + n : ""))
        .join(" · ");
      r.search = [
        r.title,
        r.effect,
        ukExtra[r.effect.split(" · ")[0]] || "",
        r.names,
      ]
        .join(" ")
        .toLowerCase();
      r.paths = initial
        .map((v, j) => {
          const [x, y] = point(j);
          return r.cells.map(([, u, w]) =>
            byXY.get([x + 75 * u, y - 43 * w].join()),
          );
        })
        .filter((p) => p.every((j) => j != null));
      const xs = r.cells.map((c) => 75 * c[1]),
        ys = r.cells.map((c) => -43 * c[2]);
      const box = (a) => [
        Math.min(...a) - 50,
        Math.max(...a) - Math.min(...a) + 100,
      ];
      const [x, w] = box(xs),
        [y, h] = box(ys);
      r.icon = `<svg aria-hidden="true" viewBox="${x} ${y} ${w} ${h}">${r.cells.map(([b], j) => `<g transform="translate(${xs[j]} ${ys[j]})">${face(b)}</g>`).join("")}</svg>`;
    });
    let hive = initial.slice(),
      hist = [],
      lit = -1,
      first = -1,
      bee = "",
      pane = mobile.matches ? "" : "links",
      bt = "All",
      ct = "All",
      opened = -1,
      overlays = true,
      counts,
      focus = mobile.matches,
      wide = false;
    const fav = new Set(),
      saved = new Set(),
      recent = [];
    const rarities = ["Common", "Rare", "Epic", "Legendary", "Mythic", "Event"];
    function options(id, all, arr) {
      $(id).innerHTML =
        `<option value="">${all}</option>` +
        arr.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
    }
    options(
      "rar",
      "All rarities",
      rarities.map((t) => [t, t]),
    );
    options(
      "col",
      "All colors",
      ["Blue", "Red", "Colorless"].map((t) => [t, t]),
    );
    options(
      "need",
      "Any bee",
      [...abc]
        .sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
        .map((v) => [v, nameOf(v)]),
    );
    options(
      "size",
      "Any size",
      [3, 4, 5, 6].map((n) => [n, n + " bees"]),
    );
    options(
      "kind",
      "All effects",
      [...Object.keys(effects), "Other"].map((t) => [t, t]),
    );
    const later = [],
      locked = new Set(),
      fold = new Set();
    // A slot holds a species and a corresponding immutable set of editable traits.
    const newBeeId = () =>
      crypto.randomUUID?.() ??
      Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("");
    const fresh = () => ({
      id: newBeeId(),
      level: cfg.level,
      gifted: cfg.gift,
      mutation: cfg.mut,
      amount: cfg.mut ? cfg.amount : 0,
    });
    let inventory = [],
      traits = hive.map(fresh),
      preferred = null,
      kept = [];
    function commitRoster(next, data, priority = preferred) {
      if (
        next.some((v, j) => v !== hive[j] || data[j] !== traits[j]) ||
        priority !== preferred
      ) {
        remember();
        // A removed bee can leave its equipment behind (keyboard delete).
        const retained = new Set(data.map((v) => v.beequip?.id));
        for (const { beequip } of traits)
          if (beequip && !retained.has(beequip.id)) returnGear(beequip);
        traits = checkRoster(next, data, returnGear);
        hive = next;
        preferred = priority;
      }
    }
    // One owner per slot. Explicit placement wins, then stable catalog and path order.

    recipes.forEach((r) => {
      const { gift: g, mutation: m } = r;
      r.mut = mut10[m] || "";
      r.search +=
        " " +
        r.sourceId.toLowerCase() +
        " " +
        m.toLowerCase() +
        " " +
        (g ? "gifted " : "") +
        (m ? "mutation " + r.mut.toLowerCase() : "");
    });
    function req10(r, p, data) {
      const g = [],
        m = [];
      p.forEach((j, k) => {
        if (r.gift.includes(r.cells[k][0]) && !data[j].gifted) g.push(j);
        if (r.mut && !matchesMutation(data[j].mutation, r.mut)) m.push(j);
      });
      return {
        g,
        m,
        p,
        n: g.length + m.length,
        type: g.length && m.length ? 5 : g.length ? 3 : 4,
      };
    }
    // Skip recipes with absent species, without changing priority or path order.
    const requiredSpecies = recipes.map((r) => Object.keys(r.req));
    function resolvePatterns(
      values,
      priority = preferred,
      data = traits,
      prior = kept,
    ) {
      const hits = recipes.map(() => []),
        blocked = recipes.map(() => []),
        pending = recipes.map(() => []),
        owner = new Map();
      function test(r, p) {
        if (hits[r.i].length) return;
        if (!p.every((j, k) => values[j] === r.cells[k][0])) return;
        if (r.gift || r.mut) {
          const req = req10(r, p, data);
          if (req.n) {
            pending[r.i].push(req);
            return;
          }
        }
        if (p.some((j) => owner.has(j)))
          blocked[r.i].push(...p.map((j) => owner.get(j)).filter(Boolean));
        else {
          hits[r.i].push(p);
          for (const j of p) owner.set(j, r);
        }
      }
      if (priority) test(priority.r, priority.p);
      for (const [i, j] of prior) {
        const r = recipes[i],
          p = r.paths[j];
        if (
          p !== priority?.p &&
          p.every((v, k) => values[v] === r.cells[k][0] && !owner.has(v)) &&
          !req10(r, p, data).n
        )
          test(r, p);
      }
      const present = new Set(values);
      for (const r of recipes) {
        if (
          hits[r.i].length ||
          !requiredSpecies[r.i].every((v) => present.has(v))
        )
          continue;
        for (const p of r.paths) {
          if (priority?.p !== p) test(r, p);
          if (hits[r.i].length) break;
        }
      }
      return { hits, blocked, pending };
    }
    function pending10(r) {
      const d = r.need;
      if (
        !d ||
        r.hits.length ||
        !cfg.dashes ||
        adding ||
        candidate ||
        lit >= 0 ||
        !overlays ||
        (prefs.favOnly && !saved.has(r.i))
      )
        return "";
      const color = ["", "", "", "#ffda62", "#cd9aff", "#ff995a"][d.type];
      return (
        '<g class="pending10" pointer-events="none"><path fill="none" stroke="#121b2e" stroke-width="8" d="' +
        contour(d.p) +
        '"/><path fill="none" stroke="' +
        color +
        '" stroke-width="4.5" stroke-dasharray="' +
        (cfg.patterns
          ? { 3: "3 4", 4: "13 5", 5: "12 4 3 4" }[d.type]
          : "8 5") +
        '" d="' +
        contour(d.p) +
        '"/>' +
        [...new Set([...d.g, ...d.m])]
          .map(
            (j) =>
              '<g transform="translate(' +
              point(j) +
              ')"><rect x="5" y="-27" width="27" height="19" rx="6" fill="#141927"/><text x="18" y="-13" fill="' +
              color +
              '" text-anchor="middle" font-size="13" font-weight="bold">' +
              (d.g.includes(j) ? '<tspan fill="#ffda62">★</tspan>' : "") +
              (d.m.includes(j)
                ? '<tspan class="mut16" fill="' +
                  mutationColors[r.mut] +
                  '">M</tspan>'
                : "") +
              "</text></g>",
          )
          .join("") +
        "</g>"
      );
    }
    const slotNames10 = (a) => a.map(label).join(", ");
    function mutationRequirement(r) {
      if (!r.mut) return tr10("None");
      const flat = r.mut.replace(/ %$/, "");
      return mutations.includes(flat)
        ? tr10(flat) + " / " + tr10(r.mut)
        : tr10(r.mut);
    }
    function reqCard10(r) {
      if (!r.gift && !r.mut) return "";
      const d = !r.hits.length && r.need;
      const names = [...new Set(r.gift)].map(nameOf).join(", ");
      const need = [
        r.gift
          ? "★ " +
            (d
              ? d.g.length
                ? slotNames10(d.g)
                : "✓"
              : r.gift.length === r.cells.length
                ? tr10("All gifted")
                : names)
          : "",
        r.mut
          ? "M · " +
            mutationRequirement(r) +
            " · " +
            (d ? (d.m.length ? slotNames10(d.m) : "✓") : tr10("All bees"))
          : "",
      ].filter(Boolean);
      return (
        '<div class="need10">' +
        need
          .map((v) =>
            v.startsWith("M · ")
              ? '<span class="mark16" style="color:' +
                mutationColors[r.mut] +
                '" title="' +
                esc(mutationRequirement(r)) +
                '">M</span>' +
                esc(v.slice(1))
              : esc(v),
          )
          .join("  /  ") +
        (d ? btn("fix10:" + r.i, tr10("Fix requirements")) : "") +
        "</div>"
      );
    }
    function fix10(r) {
      const d = r.need;
      if (!d || r.hits.length) return;
      const changed = [...new Set([...d.g, ...d.m])],
        locks = changed.filter((j) => locked.has(j));
      const data = traits.slice();
      for (const i of changed)
        data[i] = {
          ...traits[i],
          ...(d.g.includes(i) ? { gifted: true } : {}),
          ...(d.m.includes(i) ? { mutation: r.mut, amount: 1 } : {}),
        };
      const priority = { r, p: d.p },
        next = resolvePatterns(hive, priority, data);
      const lose = recipes.filter(
        (q) => q.hits.length && !next.hits[q.i].length,
      );
      modal(
        tr10("Fix requirements") + " · " + r.title,
        "<p>" +
          tr10("Changes apply to this placement only.") +
          "</p>" +
          changed
            .map((j) =>
              line(
                label(j) + " · " + nameOf(hive[j]),
                [
                  d.g.includes(j) ? tr10("Gifted") : "",
                  d.m.includes(j)
                    ? (traits[j].mutation
                        ? tr10(mutationName(traits[j])) + " → "
                        : "") + tr10(r.mut)
                    : "",
                ]
                  .filter(Boolean)
                  .join(" + "),
              ),
            )
            .join("") +
          (locks.length
            ? "<p>" + tr10("Unlock first") + " · " + slotNames10(locks) + "</p>"
            : (lose.length
                ? line(tr10("Would lose"), lose.map((q) => q.title).join(", "))
                : "") +
              '<form id="fixForm">' +
              (d.m.length
                ? "<label>" +
                  tr10("Mutation value (%)") +
                  '<input required id="amount10" min="0.01" step="any" type="number" placeholder="' +
                  tr10("Enter a value") +
                  '"></label><small>' +
                  tr10(
                    "Only the mutation type is checked. Minimum values are unverified.",
                  ) +
                  "</small>"
                : "") +
              '<button class="gold6">' +
              tr10("Confirm changes") +
              "</button></form>"),
      );
      if (locks.length) return;
      $("fixForm").onsubmit = (e) => {
        e.preventDefault();
        for (const j of d.m) data[j].amount = $("amount10").valueAsNumber;
        dlg.close();
        finishEdit(
          hive.slice(),
          d.p[0],
          tr10("Requirements updated"),
          data,
          priority,
        );
      };
    }
    // Remove common edges and offset the closed boundary inwards.
    function contour(path, inset = 10.8) {
      const edges = new Map();
      for (const i of path) {
        const [x, y] = point(i);
        const corners = [
          [50, 0],
          [25, 43],
          [-25, 43],
          [-50, 0],
          [-25, -43],
          [25, -43],
        ].map(([u, v]) => [x + u, y + v]);
        corners.forEach((p, k) => {
          const q = corners[(k + 1) % 6];
          if (!edges.delete(q + "|" + p)) edges.set(p + "|" + q, [p, q]);
        });
      }
      const links = new Map([...edges.values()].map(([p, q]) => [p.join(), q]));
      let d = "";
      while (links.size) {
        const pts = [];
        let p = links.values().next().value;
        while (p && links.has(p.join())) {
          pts.push(p);
          const key = p.join();
          p = links.get(key);
          links.delete(key);
        }
        const n = pts.length;
        const inner = pts.map(([x, y], k) => {
          const a = pts[(k + n - 1) % n],
            b = pts[(k + 1) % n];
          const u = b[0] - a[0],
            v = b[1] - a[1],
            f = inset / Math.hypot(u, v);
          return [(x - v * f).toFixed(2), (y + u * f).toFixed(2)].join(",");
        });
        d += "M" + inner.join("L") + "Z";
      }
      return d;
    }
    function outline(r, p) {
      const d = contour(p);
      return (
        '<g class="comboContour" data-active-combo="' +
        r.i +
        '" data-pattern-name="' +
        esc(r.title) +
        '" pointer-events="none" fill="none" stroke-linejoin="round"><path fill-rule="evenodd" fill="#293950" d="' +
        contour(p, 5.0) +
        d +
        '"/><path d="' +
        d +
        '" stroke="#182030" stroke-width="7.2"/><path d="' +
        d +
        '" stroke="' +
        r.tint +
        '" stroke-width="4.4"/><path stroke="transparent" stroke-width="13" d="' +
        d +
        '"/></g>'
      );
    }

    const mutationName = (t) =>
      t.mutation
        ? t.mutation.replace(" %", "") +
          " +" +
          t.amount +
          (t.mutation.endsWith("%") ? "%" : "")
        : "None";
    const prefs = {
      levels: true,
      gifts: true,
      mutations: true,
      locks: true,
      grid: true,
      dim: false,
      favOnly: false,
    };
    function statText(t) {
      return (
        " · Level " +
        t.level +
        (t.gifted ? " · Gifted" : "") +
        (t.mutation ? " · " + mutationName(t) : "")
      );
    }
    function statArt(t) {
      let a = "";
      if (prefs.gifts && t.gifted)
        a +=
          '<polygon class="giftStroke" points="46,0 23,39 -23,39 -46,0 -23,-39 23,-39" fill="none" stroke="#ffed30" stroke-width="5" stroke-linejoin="round"/>';

      return '<g class="traits" pointer-events="none">' + a + "</g>";
    }

    function numberArt(t, enabled = prefs.mutations) {
      return (
        '<text class="levelTag" x="-35" y="23" font-size="18" font-family="Segoe UI, sans-serif" font-weight="900" stroke="#231e1a" stroke-width="3.3" stroke-linejoin="round" paint-order="stroke" fill="' +
        ((enabled && mutationColors[t.mutation]) || "#ffffff") +
        '">' +
        esc(t.level) +
        "</text>"
      );
    }
    function levelLayer(values = hive, data = traits) {
      $("levelLayer")?.remove();
      if (!prefs.levels) return;
      const tags = values
        .map((v, i) =>
          v === "-"
            ? ""
            : '<g data-level-slot="' +
              i +
              '" transform="translate(' +
              point(i) +
              ')" opacity="' +
              (values === hive ? cell(i).getAttribute("opacity") : 1) +
              '">' +
              numberArt(data[i]) +
              "</g>",
        )
        .join("");
      svg.insertAdjacentHTML(
        "beforeend",
        '<g id="levelLayer" pointer-events="none" aria-hidden="true">' +
          tags +
          "</g>",
      );
    }
    function renderPrefs() {
      const rowNames = {
        levels: "Bee levels",
        gifts: "Gifted outlines",
        mutations: "Mutation colors",
        locks: "Lock markers",
        grid: "Canvas grid",
        dim: "Dim unmatched bees",
        favOnly: "Favorite outlines only",
      };
      for (const [k, name] of Object.entries(rowNames)) {
        const b = document.createElement("button");
        b.textContent = name;
        b.dataset.pref = k;
        b.setAttribute("aria-pressed", prefs[k]);
        b.onclick = () => {
          prefs[k] = !prefs[k];
          b.setAttribute("aria-pressed", prefs[k]);
          board();
        };
        $("viewOptions").append(b);
      }
    }

    function positionActions() {
      if (first < 0 || !cell(first)) return;
      const canvas = $("canvas"),
        b = canvas.getBoundingClientRect(),
        s = cell(first).getBoundingClientRect();
      const x = s.left + s.width / 2,
        y = s.top + s.height / 2;
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      for (const side of [-1, 1]) {
        const el = $(side < 0 ? "lockSlot" : "bin");
        const size = mobile.matches
          ? 42
          : Math.max(uiPx(30), Math.min(uiPx(42), s.height * 0.75));
        el.style.width = el.style.height = size + "px";
        const w = Math.round(size);
        const a = b.left + 4,
          z = b.left + width - w - 4;
        el.style.visibility =
          !b.width ||
          (!mobile.matches &&
            (y < b.top || y > b.bottom || x < b.left || x > b.right))
            ? "hidden"
            : "visible";
        const left = mobile.matches
          ? side < 0
            ? a
            : z
          : Math.max(
              a,
              Math.min(z, x + side * (s.width / 2 + 6 + w / 2) - w / 2),
            );
        el.style.left = left + "px";
        el.style.top =
          (mobile.matches
            ? b.top + (height - w) / 2
            : Math.max(b.top + 2, Math.min(b.bottom - w - 2, y - w / 2))) +
          "px";
      }
      const edit = $("editStats"),
        w = Math.max(uiPx(24), Math.min(uiPx(34), Math.floor(s.height * 0.78)));
      edit.style.width = edit.style.height = w + "px";
      edit.style.visibility =
        !b.width || y < b.top || y > b.bottom || x < b.left || x > b.right
          ? "hidden"
          : "visible";
      edit.style.left =
        Math.max(b.left, Math.min(b.right - w, x - w / 2)) + "px";
      edit.style.top =
        Math.max(
          b.top - 12,
          Math.min(
            b.bottom - w,
            s.top - w / 2 - Math.max(0, (w - s.height) / 2 + 3),
          ),
        ) + "px";
    }
    $("canvas").addEventListener("scroll", positionActions);
    window.addEventListener("resize", positionActions);
    function relocate(values, src, to) {
      const next = values.slice();
      // Follow each chain of overlapping slots back to its vacated end.
      to.forEach((dest, k) => {
        next[dest] = values[src[k]];
        if (src.includes(dest)) return;
        let vacant = src[k];
        while (to.includes(vacant)) vacant = src[to.indexOf(vacant)];
        next[vacant] = values[dest];
      });
      return next;
    }
    const svg = $("board");
    const targetAt = (e) =>
      Number(
        document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-cell]")
          ?.dataset.cell,
      );
    let tool = "v",
      target = -1,
      group = new Set(),
      pan = null,
      space = false;
    let brush = {
        advanced: false,
        preserve: false,
        config: { level: 17, gifted: false, mutation: "", amount: 0 },
        code: "B",
        level: 17,
        mutation: "Attack",
        amount: 1,
        paired: false,
      },
      editor = null;
    const panelEl = $("statPanel"),
      strip = $("brushStrip");
    const isBrush = (k) => ["g", "b", "u"].includes(k);
    const gear =
      "M10 2h4l.6 2.5 1.7.8 2.3-1.2 2.8 3-1.3 2.2.7 1.6 2.2.5v3.6l-2.6.6-.8 1.5 1.1 2.1-2.9 2.6-2.2-1.3-1.6.5-.6 2h-3.5l-.6-2-1.6-.8-2.2 1.1-2.7-2.8 1.3-2.2-.7-1.6L1 14v-4l2.5-.6.7-1.6L3 5.6 6 3l2.2 1.3 1.3-.5zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0";
    const statTools = [
      [
        "g",
        "Gifted",
        "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
        "Drag from an ungifted bee to gift or a gifted bee to ungift.",
      ],
      [
        "b",
        "Levels",
        "M4 19h16M5 14l7-6 7 6M5 9l7-6 7 6",
        "Choose a level above, then tap bees to set it.",
      ],
      [
        "u",
        "Mutation",
        "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M10 7 8 3a10 10 0 0 1 8 0l-2 4zM7 12H2a10 10 0 0 0 5 9l3-5zM17 12h5a10 10 0 0 1-5 9l-3-5z",
        "Set a mutation above or choose None to remove it.",
      ],
    ];
    function levelInput(t) {
      return (
        '<label>Level<input aria-label="Bee level" data-field="level" type="number" min="1" max="25" step="1" value="' +
        esc(t.level) +
        '"></label>'
      );
    }
    function mutInput(t) {
      return (
        '<label class="mutationField">Mutation<select aria-label="Mutation type" data-field="mutation" style="color:' +
        (mutationColors[t.mutation] || "#ffffff") +
        '">' +
        mutations
          .map(
            (v) =>
              '<option style="color:' +
              (mutationColors[v] || "#ffffff") +
              ';background:#202a39" value="' +
              v +
              '" ' +
              (v === t.mutation ? "selected" : "") +
              ">" +
              (v || "None") +
              "</option>",
          )
          .join("") +
        '</select></label><label class="amountField" ' +
        (!t.mutation ? "hidden" : "") +
        ">" +
        (t.mutation.endsWith("%") ? "Boost %" : "Boost") +
        '<input aria-label="Mutation value" data-field="amount" type="number" min="0" step="any" value="' +
        esc(t.amount) +
        '"></label>'
      );
    }

    let override = false,
      selectMode = "";
    const statsOnly = ({ level, gifted, mutation, amount }) => ({
      level,
      gifted,
      mutation,
      amount: mutation ? amount : 0,
    });
    function sample(code, t) {
      brush.code = code;
      brush.config = statsOnly(t);
      brush.advanced = true;
      brush.preserve = false;
      rememberPick(code);
      back();
      equip("q");
      storeAll();
    }
    function paintBee(i) {
      const prior = traits[i],
        next = fresh();
      if (brush.advanced)
        Object.assign(
          next,
          statsOnly(brush.preserve && hive[i] !== "-" ? prior : brush.config),
        );
      return next;
    }
    function statFields(t) {
      return (
        '<label class="pair"><input type="checkbox" data-field="gifted" ' +
        (t.gifted ? "checked" : "") +
        ">" +
        tr10("Gifted") +
        "</label>" +
        levelInput(t) +
        mutInput(t)
      );
    }
    function selectChips() {
      $("selectChips").hidden = tool !== "v" || !!adding;
      for (const b of $("selectChips").querySelectorAll("[data-select]"))
        b.setAttribute("aria-pressed", selectMode === b.dataset.select);
    }
    $("selectChips").onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      closeBee();
      clearGesture();
      if (b.dataset.select)
        selectMode = selectMode === b.dataset.select ? "" : b.dataset.select;
      else {
        selectMode = "";
        clear();
      }
      board();
    };

    function renderStrip() {
      strip.hidden = !["b", "u", "q"].includes(tool);
      if (strip.hidden) {
        strip.innerHTML = "";
        return;
      }
      strip.innerHTML =
        (tool === "q"
          ? '<button id="bee11">' +
            svgFace(brush.code) +
            nameOf(brush.code) +
            "</button>"
          : tool === "b"
            ? levelInput(brush) +
              '<label class="pair"><input data-field="paired" type="checkbox" ' +
              (brush.paired ? "checked" : "") +
              ">Mutation</label>"
            : mutInput(brush)) +
        '<button id="tune" title="Tool settings" aria-label="Tool settings">' +
        icon(gear) +
        "</button>" +
        (tool === "q"
          ? '<button id="overrideBrush" title="Override unlocked bees" aria-label="Override unlocked bees" aria-pressed="' +
            override +
            '">' +
            icon("M4 8h16l-5-5M20 16H4l5 5") +
            "</button>"
          : "");
      if (tool === "q")
        $("overrideBrush").onclick = () => {
          override = !override;
          pressed("overrideBrush", override);
        };
      $("tune").onclick = () => openStat($("tune"));
      if (tool === "q") $("bee11").onclick = () => openStat($("bee11"));
      if (tool === "b" && brush.paired)
        strip.querySelector(".pair").title = mutationName(brush);
    }
    function positionPanel() {
      if (!editor) return;
      const el = editor.anchor;
      const a = el?.isConnected
        ? el.getBoundingClientRect()
        : strip.getBoundingClientRect();
      const w = panelEl.offsetWidth,
        h = panelEl.offsetHeight;
      const x = editor.x ?? a.left + a.width / 2 - w / 2,
        y = editor.y ?? a.bottom + 6;
      panelEl.style.left = Math.max(6, Math.min(innerWidth - w - 6, x)) + "px";
      panelEl.style.top =
        Math.max(
          6,
          Math.min(
            innerHeight - h - 6,
            y + h + 6 <= innerHeight ? y : (editor.y ?? a.top) - h - 6,
          ),
        ) + "px";
    }
    function closeStat() {
      editor = null;
      panelEl.hidden = true;
    }
    function openStat(anchor, e) {
      view(false);
      closePicker();
      $("tip").hidden = true;
      editor = { anchor, x: e?.clientX, y: e?.clientY };
      panelEl.hidden = false;
      renderEditor();
    }
    function renderEditor() {
      if (!editor) return;
      if (tool === "q") {
        $("statTitle").textContent = tr10("Brush settings");
        $("statForm").innerHTML =
          '<input type="search" id="filter11" placeholder="' +
          tr10("Search bees") +
          '" aria-label="' +
          tr10("Search bees") +
          '"><div id="choices11"></div><label class="pair"><input type="checkbox" id="advancedBrush" ' +
          (brush.advanced ? "checked" : "") +
          ">" +
          tr10("Advanced") +
          '</label><div id="advancedFields" ' +
          (brush.advanced ? "" : "hidden") +
          ">" +
          statFields(brush.config) +
          '<label class="pair"><input type="checkbox" id="keepStats" ' +
          (brush.preserve ? "checked" : "") +
          ">" +
          tr10("Preserve existing stats") +
          "</label></div>";
        $("advancedBrush").onchange = (e) => {
          brush.advanced = e.target.checked;
          $("advancedFields").hidden = !brush.advanced;
          positionPanel();
          storeAll();
        };
        $("keepStats").onchange = (e) => {
          brush.preserve = e.target.checked;
          storeAll();
        };
        const field = $("filter11"),
          list = $("choices11");
        field.oninput = () => {
          list.innerHTML =
            species
              .filter((s) =>
                query(s.name + " Bee").includes(query(field.value)),
              )
              .sort(
                (a, b) =>
                  Number(b.code === brush.code) -
                    Number(a.code === brush.code) ||
                  a.name.localeCompare(b.name),
              )
              .map(
                (s) =>
                  '<button data-paint="' +
                  s.code +
                  '" aria-pressed="' +
                  (s.code === brush.code) +
                  '">' +
                  svgFace(s.code) +
                  s.name +
                  "</button>",
              )
              .join("") || tr10("No results");
          list.scrollTop = 0;
        };
        field.oninput();
        list.onclick = (e) => {
          const v = e.target.closest("[data-paint]")?.dataset.paint;
          if (!v) return;
          brush.code = v;
          renderStrip();
          closeStat();
          storeAll();
        };
        field.onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            list.querySelector("button")?.click();
          }
        };
        positionPanel();
        if (!mobile.matches) field.focus({ preventScroll: true });
        return;
      }
      $("statTitle").textContent = tr10(
        tool === "b" ? "Level settings" : "Mutation settings",
      );
      $("statForm").innerHTML =
        tool === "b"
          ? levelInput(brush) +
            '<label class="pair"><input type="checkbox" data-field="paired" ' +
            (brush.paired ? "checked" : "") +
            ">Also set mutation</label>" +
            (brush.paired ? mutInput(brush) : "")
          : mutInput(brush);
      positionPanel();
    }
    const describeBee = (code) => ({
      name: nameOf(code),
      color: tone(code),
      rarity: rarity(code),
    });
    function returnGear(gear) {
      if (!gear) return;
      inventory = [...inventory, gear];
      stock.reset();
    }
    // Only detach on a newly invalidating edit. Opening an older project or
    // moving an existing bee must never silently rewrite its attachment.
    function checkedTraits(code, old, value, storeGear) {
      const gear = value.beequip;
      if (!gear || gear !== old?.beequip || old === value) return value;
      const t = templateFor(gear),
        bee = describeBee(code);
      const why = restriction(t, bee, value);
      if (!why || (value.level >= old.level && restriction(t, bee, old)))
        return value;
      storeGear(gear);
      notice8(gear.name + " moved to Inventory. " + why);
      const next = { ...value };
      delete next.beequip;
      return next;
    }
    function applyTraits(i, value) {
      traits[i] = checkedTraits(hive[i], traits[i], value, returnGear);
    }
    // Combo repair/placement can change a reused bee's mutation. Match on
    // identity because its old slot may now hold a different bee.
    function checkRoster(codes, data, storeGear) {
      const previous = new Map(
        traits.filter((v) => v.beequip).map((v) => [v.id, v]),
      );
      if (!previous.size) return data;
      return data.map((v, i) =>
        checkedTraits(codes[i], previous.get(v.id), v, storeGear),
      );
    }
    function updateBee(i, patch) {
      if (hive[i] === "-" || locked.has(i)) return;
      const old = traits[i],
        v = { ...old, ...patch };
      if (!v.mutation) v.amount = 0;
      if (Object.keys(v).every((k) => v[k] === old[k])) return;
      remember();
      applyTraits(i, v);
      // Only species, gifted status and mutation type affect combo membership.
      const message = label(i) + " · " + nameOf(hive[i]) + statText(v);
      if (old.gifted !== v.gifted || old.mutation !== v.mutation) draw(message);
      else if (
        first === i &&
        !adding &&
        !old.beequip &&
        !advanced() &&
        $("map6").value === "Off" &&
        !$("highlight6").checked
      ) {
        // A numeric edit leaves the face, combo outlines and selection in place.
        updateSlotLabel(i);
        updateSlotTitle(i);
        const level = $("levelLayer")?.querySelector(
          '[data-level-slot="' + i + '"] .levelTag',
        );
        if (level) level.textContent = String(traits[i].level);
        $("status").textContent = message;
        $("undo").disabled = !hist.length;
        $("redo").disabled = !later.length;
        record();
        analysis();
      } else {
        board(message);
        if (advanced()) catalog();
      }
    }
    function statInput(e) {
      const el = e.target,
        key = el.dataset.field;
      if (!key) return;
      const val =
        el.type === "checkbox"
          ? el.checked
          : el.type === "number"
            ? el.valueAsNumber
            : el.value;
      if (el.type === "number" && (!Number.isFinite(val) || !el.validity.valid))
        return;
      if (tool === "q" && panelEl.contains(el)) {
        brush.config[key] = val;
        if (key === "mutation") {
          brush.config.amount = val ? brush.config.amount || 1 : 0;
          const input = $("advancedFields").querySelector(
            "[data-field=amount]",
          );
          input.value = brush.config.amount;
          input.parentElement.hidden = !val;
          input.parentElement.firstChild.textContent = tr10(
            val.endsWith("%") ? "Boost %" : "Boost",
          );
          el.style.color = mutationColors[val] || "";
          positionPanel();
        }
        storeAll();
        return;
      }
      if (key === "mutation" && val && !brush.amount) brush.amount = 1;
      brush[key] = val;
      if (key === "mutation" || key === "paired") {
        renderStrip();
        renderEditor();
        if (key === "paired" && val && !editor) openStat($("tune"));
      } else if (panelEl.contains(el)) renderStrip();
    }
    for (const root of [strip, panelEl]) {
      root.addEventListener("input", statInput);
      root.addEventListener("change", (e) => {
        if (
          e.target.type === "number" &&
          (!e.target.validity.valid || !e.target.value)
        )
          e.target.value = (tool === "q" ? brush.config : brush)[
            e.target.dataset.field
          ];
      });
    }
    $("editStats").onclick = () => showBee(hive[first], cell(first), first);
    $("closeStat").onclick = closeStat;
    $("canvas").addEventListener("scroll", positionPanel);
    window.addEventListener("resize", positionPanel);
    document.addEventListener("contextmenu", (e) => {
      if (adding) return;
      const k = e.target.closest("[data-tool]")?.dataset.tool;
      if (
        !["b", "u", "q"].includes(k) &&
        !(
          e.target.closest("#canvas,#brushStrip") &&
          ["b", "u", "q"].includes(tool)
        )
      )
        return;
      e.preventDefault();
      if (k && k !== tool) equip(k);
      openStat(null, e);
    });
    let dismissClick = false;
    document.addEventListener(
      "pointerdown",
      (e) => {
        dismissClick = false;
        if (!editor || panelEl.contains(e.target)) return;
        closeStat();
        if (e.target.closest("#canvas") && !e.target.closest("[data-cell]")) {
          dismissClick = true;
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true,
    );
    document.addEventListener(
      "click",
      (e) => {
        if (!e.detail) return;
        if (ignoreGroupClick && e.target.closest("#editStats,#bin,#lockSlot")) {
          e.stopImmediatePropagation();
          return;
        }
        if (dismissClick && e.target.closest("#canvas")) {
          dismissClick = false;
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    function applyBrush(i) {
      if (hive[i] === "-" || locked.has(i)) {
        board(label(i) + (locked.has(i) ? " is locked." : " is empty."));
        return;
      }
      const mutation = { mutation: brush.mutation, amount: brush.amount };
      updateBee(
        i,
        tool === "g"
          ? { gifted: !traits[i].gifted }
          : tool === "b"
            ? { level: brush.level, ...(brush.paired ? mutation : {}) }
            : mutation,
      );
    }

    const tools = [
      [
        "v",
        "Select",
        "M5 3l15 10-8 1-4 7z",
        "Drag to swap. Shift adds bees. Hold a combo member to move the combo.",
      ],
      [
        "i",
        "Eyedropper",
        "M14 6l4 4-10 10-5 1 1-5zM12 4l8 8M16 6l3-3a2 2 0 0 1 3 3l-3 3",
        "Copy a bee and its stats to Brush.",
      ],
      [
        "q",
        "Brush",
        "M10 14l8-11a2 2 0 0 1 3 3L10 17zM10 14c-6-2-4 6-8 6 7 3 11-1 8-6z",
        "Drag to fill empty slots. Right-click or tap the bee to change it.",
      ],
      [
        "l",
        "Lock",
        "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
        "Tap slots to lock or unlock them.",
      ],
      [
        "e",
        "Eraser",
        "M3 14l11-11 7 7-11 11H8zM7 10l7 7M10 21h11",
        "Drag to erase unlocked bees. Undo restores the stroke.",
      ],
      [
        "h",
        "Pan",
        "M6 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 6-6 6h-1q-3 0-5-3l-4-6q0-3 4-1z",
        "Drag to pan or hold the middle mouse button with any tool.",
      ],
    ];
    const icon = (d) =>
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
    tools.push(...statTools);
    tools.sort((a, b) => "viqbguleh".indexOf(a[0]) - "viqbguleh".indexOf(b[0]));
    $("belt").innerHTML =
      tools
        .map(
          ([k, n, d]) =>
            '<button title="' +
            n +
            " (" +
            k.toUpperCase() +
            ')" aria-label="' +
            n +
            '" data-tool="' +
            k +
            '">' +
            icon(d) +
            "</button>",
        )
        .join("") +
      '<button id="foldBelt" title="Collapse toolbar" aria-label="Collapse toolbar">' +
      icon("M15 6l-6 6 6 6") +
      "</button>";
    $("belt").onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.id === "foldBelt") {
        const f = $("belt").classList.toggle("folded");
        b.title = f ? "Expand toolbar" : "Collapse toolbar";
        b.setAttribute("aria-label", b.title);
        b.innerHTML = icon(f ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6");
        return;
      }
      equip(b.dataset.tool);
    };
    function equip(k) {
      const idle =
        ready &&
        !adding &&
        !gesture &&
        !painting &&
        !bee &&
        showing() < 0 &&
        first < 0 &&
        !group.size &&
        target < 0 &&
        !pickup;
      closeBee();
      const focused =
        document.activeElement?.closest("[data-cell]")?.dataset.cell;
      clear();
      selectMode = "";
      tool = k;
      space = false;
      closeStat();
      renderStrip();
      if (idle) {
        paintTools();
        hive.forEach((v, i) => {
          if (v !== "-") updateSlotTitle(i);
        });
      } else board();
      sizeBoard();
      $("belt")
        .querySelector("[aria-pressed=true]")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (focused !== undefined) goCell(+focused);
    }
    function paintTools(msg) {
      for (const b of $("belt").querySelectorAll("[data-tool]"))
        setAttr(b, "aria-pressed", String(b.dataset.tool === tool));
      $("canvas").classList.toggle("pan", tool === "h" || space);
      selectChips();
      $("canvas").classList.toggle("hasGroup", group.size > 0);
      group.forEach((i) => cell(i).classList.add("multi"));
      if (!msg && first < 0 && !bee && showing() < 0)
        $("status").textContent = group.size
          ? group.size + " selected · Drag to move"
          : mobile.matches && tool === "q"
            ? tr10("Drag to paint. Tap the bee to change species.")
            : tools.find((t) => t[0] === tool)[3];
      if (boxEl.dataset.mode !== tool) boxEl.dataset.mode = tool;
      const title = tools.find((t) => t[0] === tool)[1];
      if ($("modeName").textContent !== title)
        $("modeName").textContent = title;
    }
    function view(on) {
      $("viewOptions").hidden = !on;
      $("viewMenu").setAttribute("aria-expanded", on);
      $("viewMenu").innerHTML = icon(
        on ? "M5 9l7 7 7-7" : "M3 4h18M3 12h18M3 20h18",
      );
      const r = $("viewMenu").getBoundingClientRect();
      Object.assign($("viewOptions").style, {
        left: Math.max(4, r.right - $("viewOptions").offsetWidth) + "px",
        top: r.bottom + 5 + "px",
      });
    }
    view(false);
    $("openLocal").onclick = () => $("localFile").click();
    $("localFile").onchange = (e) => {
      read8(e.target.files[0]);
      e.target.value = "";
    };
    $("shareImage").onclick = () => imagePanel8();
    $("viewMenu").onclick = () => view($("viewOptions").hidden);
    function closePicker() {
      if (target >= 0) cell(target)?.classList.remove("target");
      target = -1;
      $("picker").hidden = true;
      $("findBee").placeholder = tr10("Search bees");
      $("findBee").setAttribute("aria-label", tr10("Search bees"));
    }
    function alignPicker() {
      if (target < 0) return;
      const r = cell(target).getBoundingClientRect(),
        p = $("picker"),
        vp = window.visualViewport;
      const low = (vp?.offsetTop || 0) + (vp?.height || innerHeight) - 8,
        high = (vp?.offsetTop || 0) + 8;
      const below = low - r.bottom - 6,
        above = r.top - high - 6,
        up = below < uiPx(230) && above > below;
      p.style.maxHeight =
        Math.min(
          uiPx(342),
          Math.max(uiPx(172), up ? above : below),
          low - high,
        ) + "px";
      p.style.left =
        Math.max(
          8,
          Math.min(
            innerWidth - p.offsetWidth - 8,
            r.left + (r.width - p.offsetWidth) / 2,
          ),
        ) + "px";
      p.style.top =
        Math.max(
          high,
          Math.min(
            low - p.offsetHeight,
            up ? r.top - p.offsetHeight - 6 : r.bottom + 6,
          ),
        ) + "px";
    }
    function picker(i, title, search) {
      closePicker();
      target = i;
      cell(i).classList.add("target");
      $("pickerTitle").textContent = title;
      $("findBee").hidden = !search;
      $("findBee").value = "";
      $("picker").hidden = false;
    }
    function results() {
      const q = query($("findBee").value);
      $("results").innerHTML =
        species
          .filter((b) => query(b.name + " Bee").includes(q))
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((b) => {
            const v = b.code,
              same = hive[target] === v,
              dup = groups.Event.includes(v) && hive.includes(v);
            return (
              '<button data-replace="' +
              v +
              '" ' +
              (same || dup ? "disabled" : "") +
              '><svg viewBox="-50 -45 100 90">' +
              face(v) +
              "</svg>" +
              esc(b.name) +
              "<small>" +
              (same ? "Current" : dup ? "In hive" : b.rarity) +
              "</small></button>"
            );
          })
          .join("") || "<p>No bees found</p>";
      $("results").scrollTop = 0;
      alignPicker();
    }
    $("findBee").oninput = results;
    $("findBee").onkeydown = (e) => {
      const b = $("results").querySelector("button:enabled");
      if (e.key === "Enter") {
        e.preventDefault();
        b?.click();
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        b?.focus();
      }
    };
    $("closePicker").onclick = () => {
      const i = target;
      closePicker();
      goCell(i);
    };
    $("results").onclick = (e) => {
      const v = e.target.closest("button")?.dataset.replace;

      if (v && target >= 0) {
        const i = target;
        closePicker();
        place(v, i);
      }
    };
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (
          !$("viewOptions").hidden &&
          !e.target.closest("#viewMenu,#viewOptions")
        )
          view(false);
        if (target >= 0 && !e.target.closest("#picker")) closePicker();
      },
      true,
    );
    $("canvas").addEventListener("scroll", alignPicker);
    window.visualViewport?.addEventListener("resize", alignPicker);
    window.addEventListener("resize", () => {
      view(false);
      alignPicker();
    });
    // Build both indexes in recipe order so changing Planning mode is immediate.
    const slots = () => Array.from({ length: 50 }, () => []);
    let activeSlots = slots(),
      plannedSlots = slots();
    function matchesAt(i) {
      return (cfg.mode === "Planning" ? plannedSlots : activeSlots)[i];
    }
    let ignoreGroupClick = false,
      busy11 = new Set();
    // Use the same one-unit default as the manual requirement repair.
    function comboTraits(r, k, t) {
      const gift = r.gift.includes(r.cells[k][0]) && !t.gifted;
      const mutate = r.mut && !matchesMutation(t.mutation, r.mut);
      if (!gift && !mutate) return t;
      return {
        ...t,
        ...(gift ? { gifted: true } : {}),
        ...(mutate ? { mutation: r.mut, amount: 1 } : {}),
      };
    }
    function makePlan(r, path, reuse = true, drag = false) {
      // A matching bee already under the drop is also an optional donor.
      const src = path.map((i, k) =>
        hive[i] === r.cells[k][0] &&
        (reuse || !drag || groups.Event.includes(hive[i]))
          ? i
          : -1,
      );
      if (
        path.some(
          (i, k) =>
            locked.has(i) &&
            (src[k] < 0 || comboTraits(r, k, traits[i]) !== traits[i]),
        )
      )
        return null;
      const pool = hive
        .map((_, i) => i)
        .filter((i) => !locked.has(i) && !src.includes(i));
      const missing = [],
        reuseSlots = drag
          ? src.filter((i) => i >= 0 && !groups.Event.includes(hive[i]))
          : [];
      for (let k = 0; k < src.length; k++) {
        if (src[k] >= 0) continue;
        const v = r.cells[k][0];
        const eligible = (i) => hive[i] === v && !busy11.has(i);
        const unique = groups.Event.includes(v) && hive.includes(v);
        let j = -1;
        if (reuse || unique) {
          const rank = (i) =>
            Number(r.gift.includes(v) && !traits[i].gifted) +
            Number(!!r.mut && !matchesMutation(traits[i].mutation, r.mut));
          for (let n = 0; n < pool.length; n++)
            if (eligible(pool[n]) && (j < 0 || rank(pool[n]) < rank(pool[j])))
              j = n;
        }
        if (unique && j < 0) return null;
        if (j >= 0 && !unique) reuseSlots.push(pool[j]);
        if (j >= 0) src[k] = pool.splice(j, 1)[0];
        else missing.push(k);
      }
      if (pool.length < missing.length) return null;
      return { r, path, src, missing, pool, reuseSlots };
    }

    $("canvas").addEventListener(
      "click",
      (e) => {
        if (ignoreGroupClick && e.detail) {
          e.stopImmediatePropagation();
          ignoreGroupClick = false;
        }
      },
      true,
    );
    document.addEventListener(
      "pointerdown",
      () => (ignoreGroupClick = false),
      true,
    );

    let hiveTitle = "My hive",
      editingTitle = false;
    const nameBox = $("hiveTitle"),
      nameField = $("renameInput"),
      nameButton = $("renameButton");
    function titleMode(edit) {
      editingTitle = edit;
      $("nameText").hidden = edit;
      nameField.hidden = !edit;
      $("nameText").textContent = hiveTitle;
      $("nameText").title = hiveTitle;
      $("board").setAttribute("aria-label", hiveTitle);
      nameButton.innerHTML = icon(
        edit
          ? "M4 12l5 5L20 6"
          : "M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4",
      );
      nameButton.title = edit ? "Save hive name" : "Rename hive";
      nameButton.setAttribute("aria-label", nameButton.title);
      if (edit) {
        nameField.value = hiveTitle;
        nameField.focus();
        nameField.select();
      }
    }
    function saveTitle() {
      const value = nameField.value.trim();
      if (!value) {
        nameField.setCustomValidity("Enter a hive name.");
        nameField.reportValidity();
        return;
      }
      hiveTitle = value;
      titleMode(false);
      nameButton.focus();
      doc().name = hiveTitle;
      renderTabs();
      storeAll();
    }
    nameField.oninput = () => nameField.setCustomValidity("");
    nameButton.onclick = () => {
      nameField.setCustomValidity("");
      if (editingTitle) saveTitle();
      else titleMode(true);
    };
    nameBox.onkeydown = (e) => {
      if (!editingTitle || e.isComposing) return;
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        saveTitle();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        titleMode(false);
        nameButton.focus();
      }
    };
    titleMode(false);
    function syncZoom() {
      const bar = nameBox.parentElement;
      const compact = bar.clientWidth < uiPx(575);
      if (compact === bar.classList.contains("compactZoom")) return;
      bar.classList.toggle("compactZoom", compact);
      const controls = $("zoomControls");
      if (compact) controls.setAttribute("popover", "auto");
      else controls.removeAttribute("popover");
    }
    for (const button of document.querySelectorAll("[popovertarget]")) {
      const popup = $(button.getAttribute("popovertarget"));
      popup.addEventListener("beforetoggle", (e) => {
        if (e.newState !== "open") return;
        const box = button.getBoundingClientRect();
        popup.style.top = Math.min(box.bottom + 4, innerHeight * 0.65) + "px";
        popup.style.left =
          Math.max(6, Math.min(innerWidth - uiPx(240) - 8, box.left)) + "px";
      });
      popup.addEventListener("click", (e) => {
        const action = e.target.closest("button");
        if (action && popup.id !== "zoomControls" && action.id !== "multi")
          popup.hidePopover();
      });
    }

    function useTool(i) {
      if (tool === "v") return false;
      if (tool === "q") {
        if (
          !locked.has(i) &&
          (override || hive[i] === "-") &&
          !(
            groups.Event.includes(brush.code) &&
            hive.includes(brush.code) &&
            hive[i] !== brush.code
          )
        ) {
          const next = hive.slice(),
            data = traits.slice();
          next[i] = brush.code;
          data[i] = paintBee(i);
          commitInventory(
            {
              ...snapshot(),
              h: next,
              traits: data,
              inventory: withoutGear(inventory, traits[i]),
            },
            "Painted",
          );
        }
        return true;
      }
      if (isBrush(tool)) {
        applyBrush(i);
        return true;
      }
      if (tool === "l") {
        remember();
        toggle(locked, i);
        draw(label(i) + (locked.has(i) ? " locked" : " unlocked"));
      } else if (tool === "i") {
        if (hive[i] !== "-") sample(hive[i], traits[i]);
      } else if (locked.has(i)) board(label(i) + " is locked.");
      else if (tool === "e") removeAt(i);
      return true;
    }
    const boxEl = $("canvas");
    let px = 0,
      py = 0;
    function placeView(x, y) {
      if (adding?.paused) requestAnimationFrame(position9);
      const w = svg.offsetWidth || svg.getBoundingClientRect().width,
        h = svg.getBoundingClientRect().height;
      const ax = Math.max(0, (boxEl.clientWidth - w) / 2) + w * 0.35,
        ay = h * 0.35;
      px = Math.max(-ax, Math.min(ax, x));
      py = Math.max(-ay, Math.min(ay, y));
      svg.style.transform = "translate(" + px + "px," + py + "px)";
      positionActions();
    }
    function panTo(x, y) {
      svg.style.transform = "";
      boxEl.scrollTo(x, y);
      placeView(boxEl.scrollLeft - x, boxEl.scrollTop - y);
    }
    function beginPan(e, tapSlot = null) {
      pan = {
        tapSlot,
        moved: false,
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        l: boxEl.scrollLeft - px,
        t: boxEl.scrollTop - py,
      };
      boxEl.setPointerCapture(e.pointerId);
      boxEl.classList.add("panning");
    }
    function endPan(e) {
      if (!pan || (e.pointerId != null && e.pointerId !== pan.id)) return;
      if (pan.frame != null) {
        window.cancelAnimationFrame(pan.frame);
        if (e.type === "pointerup") panTo(pan.nextX, pan.nextY);
      }
      const { moved, tapSlot } = pan;
      pan = null;
      boxEl.classList.remove("panning");
      if (e.type !== "pointerup") return;
      if (moved || tapSlot !== null) ignoreGroupClick = true;
      if (!moved && tapSlot !== null) {
        if (tapSlot >= 0) choose(tapSlot);
        else {
          clear();
          board();
        }
      }
    }
    boxEl.addEventListener("auxclick", (e) => {
      if (e.button === 1) e.preventDefault();
    });
    window.addEventListener("blur", endPan);

    boxEl.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary) return;
        if (e.button === 1) {
          e.preventDefault();
          e.stopImmediatePropagation();
          beginPan(e);
          return;
        }
        if (e.button !== 0 || adding) return;
        if (space || tool === "h") {
          beginPan(e);
          e.stopPropagation();
          return;
        }
        const slot = e.target.closest("[data-cell]");
        const i = slot ? Number(slot.dataset.cell) : -1;
        const selecting = tool === "v" && !bee && showing() < 0;
        const mode = mobile.matches ? selectMode : "";
        if (
          e.target.closest("[data-equipped]") &&
          !e.shiftKey &&
          !e.altKey &&
          !mode
        ) {
          e.stopImmediatePropagation();
          const index = Number(
            e.target.closest("[data-equipped]").dataset.equipped,
          );
          startGesture(e, index, "equipment");
          return;
        }
        const combo = e.target.closest("[data-active-combo]");
        if (selecting && combo && !e.shiftKey && mode !== "box") {
          ignoreGroupClick = true;
          e.stopPropagation();
          clear();
          board();
          showCombo(recipes[+combo.dataset.activeCombo], cell(i >= 0 ? i : 0));
          return;
        }
        if (
          selecting &&
          (e.shiftKey || mode === "box" || (i >= 0 && hive[i] !== "-"))
        ) {
          startGesture(e, i, mode);
          return;
        }
        if (!slot || selecting) {
          beginPan(e, selecting ? i : null);
          e.stopImmediatePropagation();
          return;
        }
        if (showing() < 0) startPaint(e);
      },
      true,
    );
    boxEl.addEventListener(
      "pointermove",
      (e) => {
        if (pan && e.pointerId === pan.id) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (
            !pan.moved &&
            Math.hypot(e.clientX - pan.x, e.clientY - pan.y) < 6
          )
            return;
          pan.moved = true;
          const x = pan.l + ((pan.x - e.clientX) * cfg.pan) / 100,
            y = pan.t + ((pan.y - e.clientY) * cfg.pan) / 100;
          const drag = pan;
          drag.nextX = x;
          drag.nextY = y;
          drag.frame ??= requestAnimationFrame(() => {
            drag.frame = null;
            if (pan === drag) panTo(drag.nextX, drag.nextY);
          });
        }
      },
      true,
    );
    for (const ev of ["pointercancel", "pointerup", "lostpointercapture"])
      boxEl.addEventListener(ev, endPan, true);
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") {
        space = false;
        boxEl.classList.toggle("pan", tool === "h");
      }
    });

    let zoom = 1,
      coords = false,
      current = 0,
      previous = null,
      order = "rarity",
      sort = "missing",
      candidate = null,
      extra = new Set();
    let gesture = null;
    const inside = (r, e) =>
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom;
    function snap(e) {
      if (!inside(boxEl.getBoundingClientRect(), e)) return -1;
      const v = svg.getScreenCTM();
      if (!v) return -1;
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(v.inverse());
      let best = -1,
        dist = 55;
      for (let j = 0; j < 50; j++) {
        const [x, y] = point(j),
          d = Math.hypot(q.x - x, q.y - y);
        if (d < dist) {
          best = j;
          dist = d;
        }
      }
      return best;
    }
    function edge(j, color, scale = 1, dash = "") {
      return (
        '<polygon points="48,0 24,41 -24,41 -48,0 -24,-41 24,-41" transform="translate(' +
        point(j) +
        ") scale(" +
        scale +
        ')" fill="none" stroke="' +
        color +
        '" stroke-width="5" stroke-dasharray="' +
        dash +
        '"/>'
      );
    }
    function clearFeedback() {
      $("delta").hidden = true;
      $("effects")?.remove();
      boxEl.classList.remove("dragging", "invalid");
    }
    function feedback(next, slots, invalid = "", data = traits) {
      clearFeedback();
      const affected = new Set(slots),
        gain = [],
        loss = [],
        fresh = new Set(),
        lost = new Set();
      const computed =
        next &&
        resolvePatterns(
          next,
          gesture?.combo && gesture.to === slots
            ? { r: gesture.combo, p: slots }
            : preferred,
          data,
        );
      if (next)
        for (const r of recipes) {
          const after = computed.hits[r.i];
          if (after.length > r.hits.length) gain.push(r.title);
          if (after.length < r.hits.length) loss.push(r.title);
          for (const p of after)
            if (!r.hits.includes(p)) for (const j of p) fresh.add(j);
          for (const p of r.hits)
            if (!after.includes(p)) for (const j of p) lost.add(j);
        }
      const all = new Set([...affected, ...fresh, ...lost]);
      boxEl.classList.add("dragging");
      boxEl.classList.toggle("invalid", !!invalid);
      for (let j = 0; j < 50; j++)
        cell(j).classList.toggle("inPlay", all.has(j));
      const marks =
        [...lost].map((j) => edge(j, "#ff817c", 0.84, "8 5")).join("") +
        [...fresh].map((j) => edge(j, "#55ffb7", 0.95)).join("") +
        slots
          .map((j) => edge(j, invalid ? "#ff6e6e" : "#ffcd55", 1.04))
          .join("");
      svg.insertAdjacentHTML(
        "beforeend",
        '<g id="effects" pointer-events="none" aria-hidden="true">' +
          marks +
          "</g>",
      );
      if ($("levelLayer")) svg.append($("levelLayer"));
      const info = $("delta");
      const bottom = boxEl.getBoundingClientRect().bottom;
      info.classList.toggle(
        "above",
        slots.some((j) => cell(j).getBoundingClientRect().bottom > bottom - 74),
      );
      info.innerHTML = invalid
        ? '<span class="loss">' + esc(invalid) + "</span>"
        : "<b>" +
          slots.map(label).join(" · ") +
          "</b> " +
          (gain.length || loss.length
            ? '<span class="gain">+' +
              gain.length +
              " " +
              esc(gain.join(", ")) +
              '</span> <span class="loss">−' +
              loss.length +
              " " +
              esc(loss.join(", ")) +
              "</span>"
            : fresh.size
              ? "Combo counts unchanged"
              : "No combo changes");
      info.hidden = false;
    }
    function stopHold() {
      clearTimeout(gesture?.timer);
      $("holdRing").hidden = true;
    }
    function clearGesture() {
      if (gesture?.frame != null) window.cancelAnimationFrame(gesture.frame);
      stopHold();
      if (gesture?.gear) dragFace.hidden = true;
      gesture = null;
      $("marquee").hidden = $("stashZone").hidden = true;
      $("singleGhost")?.remove();
      clearFeedback();
    }
    function activeAt(i) {
      return activeSlots[i]?.[0]?.r;
    }
    function startGesture(e, i, mode) {
      clearGesture();
      const box = e.shiftKey || mode === "box";
      const d = (gesture = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        i,
        box,
        add: e.shiftKey,
        remove: e.altKey,
        toggle: mode === "multi",
        prior: new Set(group),
        started: false,
        src: group.has(i) ? [...group] : [i],
      });
      boxEl.setPointerCapture(e.pointerId);
      e.stopPropagation();
      if (mode === "equipment") {
        d.gear = traits[i].beequip;
        d.src = [i];
        return;
      }
      const r = activeAt(i);
      if (box || e.altKey || locked.has(i) || d.src.length > 1 || !r) return;
      const ring = $("holdRing");
      ring.hidden = false;
      ring.style.left = e.clientX + "px";
      ring.style.top =
        Math.max(21, e.clientY - (e.pointerType === "touch" ? 62 : 34)) + "px";
      d.timer = setTimeout(() => {
        if (gesture !== d || d.started) return;
        stopHold();
        d.combo = r;
        d.src = r.hits.find((p) => p.includes(i));
        d.started = true;
        gestureMove(e);
      }, 350);
    }
    function destination(d, j) {
      if (j < 0 || d.src.some((i) => locked.has(i))) return;
      if (d.combo)
        return d.combo.paths.find(
          (p) => p[d.src.indexOf(d.i)] === j && p.every((v) => !locked.has(v)),
        );
      const [x, y] = point(d.i),
        [u, v] = point(j);
      const path = d.src.map((i) => {
        const [a, b] = point(i);
        return byXY.get([a + u - x, b + v - y].join());
      });
      return path.every((i) => Number.isInteger(i) && !locked.has(i))
        ? path
        : null;
    }
    function ghost(h, data, slots) {
      $("singleGhost")?.remove();
      svg.insertAdjacentHTML(
        "beforeend",
        '<g id="singleGhost" pointer-events="none" aria-hidden="true" opacity=".74">' +
          [...new Set(slots)]
            .map(
              (j) =>
                '<g transform="translate(' +
                point(j) +
                ')">' +
                (h[j] === "-"
                  ? '<polygon points="46,0 23,39 -23,39 -46,0 -23,-39 23,-39" fill="#293950"/>'
                  : face(h[j]) + statArt(data[j])) +
                "</g>",
            )
            .join("") +
          "</g>",
      );
      levelLayer(h, data);
    }
    function gestureMove(e) {
      const d = gesture;
      if (!d || e.pointerId !== d.id || d.remove) return;
      if (!d.started && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)
        return;
      stopHold();
      d.started = true;
      if (!d.box) {
        if (d.src.some((i) => locked.has(i))) {
          feedback(null, d.src, "Locked slot");
          return;
        }
        const zone = $("stashZone");
        zone.hidden = false;
        const j = snap(e);
        if (d.gear) {
          if (dragFace.hidden) {
            dragFace.innerHTML = stock.art(d.gear);
            dragFace.classList.add("gearIcon");
            dragFace.hidden = false;
          }
          dragFace.style.left = e.clientX + "px";
          dragFace.style.top = e.clientY + "px";
          d.store = j < 0;
          zone.classList.toggle("over", d.store);
          return;
        }
        const store =
          j < 0 &&
          (inside(boxEl.getBoundingClientRect(), e) ||
            document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest("#links,#trace") != null);
        if (d.hover === j && store === d.store) return;
        d.hover = j;
        d.store = store;
        zone.classList.toggle("over", d.store);
        d.to = destination(d, j);
        $("singleGhost")?.remove();
        levelLayer();
        d.src.forEach((i) => cell(i).classList.toggle("leaving", d.store));
        if (d.store || j === d.i) {
          clearFeedback();
          return;
        }

        if (!d.to) {
          feedback(
            null,
            [j < 0 ? d.i : j],
            locked.has(j) ? "Locked slot" : "No fit here",
          );
          return;
        }
        const next = relocate(hive, d.src, d.to),
          data = relocate(traits, d.src, d.to);
        ghost(next, data, [...d.src, ...d.to]);
        feedback(next, d.to, "", data);
        d.src.forEach((i) => cell(i).classList.add("inPlay"));
      } else {
        const x = Math.min(d.x, e.clientX),
          y = Math.min(d.y, e.clientY),
          w = Math.abs(d.x - e.clientX),
          h = Math.abs(d.y - e.clientY);
        const rect = $("marquee");
        rect.hidden = false;
        Object.assign(rect.style, {
          left: x + "px",
          top: y + "px",
          width: w + "px",
          height: h + "px",
        });
        d.set = new Set(d.add ? d.prior : []);
        for (let j = 0; j < 50; j++) {
          const r = cell(j).getBoundingClientRect(),
            a = r.left + r.width / 2,
            b = r.top + r.height / 2;
          if (
            a >= x &&
            a <= x + w &&
            b >= y &&
            b <= y + h &&
            !locked.has(j) &&
            hive[j] !== "-"
          )
            d.set.add(j);
          cell(j).classList.toggle("multi", d.set.has(j));
        }
        $("status").textContent = d.set.size + " selected";
      }
    }
    function confirmBreak(d, apply) {
      const touched = new Set([...d.src, ...(d.to || [])]);
      const moved = d.to ? relocate(traits, d.src, d.to) : null;
      const movedCodes = d.to ? relocate(hive, d.src, d.to) : null;
      const broken = recipes.filter(
        (r) =>
          r !== d.combo &&
          r.hits.some((p) => {
            if (!p.some((i) => touched.has(i))) return false;
            if (!d.to) return true;
            if (
              d.prior.has(d.i) &&
              p.some((i) => d.to.includes(i) && !d.src.includes(i))
            )
              return true;
            // Swapping identical members inside their own combo keeps it intact.
            const ids = new Set(p.map((i) => traits[i].id));
            return !r.paths.some((path) =>
              path.every(
                (j, k) => ids.has(moved[j].id) && hive[p[k]] === movedCodes[j],
              ),
            );
          }),
      );
      if (!broken.length) return apply();
      const dlg = $("dialog");
      dlg.innerHTML =
        '<h2 id="dialogtitle">' +
        tr10("Break combo?") +
        "</h2><p>" +
        tr10("This will break the following combos") +
        " — " +
        esc(broken.map((r) => r.title).join(", ")) +
        '</p><button id="keepCombo">' +
        tr10("No") +
        '</button><button class="primary" id="breakCombo">' +
        tr10("Yes") +
        "</button>";
      $("keepCombo").onclick = () => dlg.close();
      $("breakCombo").onclick = () => {
        dlg.close();
        apply();
      };
      dlg.showModal();
    }
    function storeDrag(d) {
      let frame = snapshot();
      const choices = storeChoices(frame, recipes, label, nameOf);
      for (const i of d.combo ? [d.i] : d.src) {
        const choice = choices.find((c) =>
          d.combo
            ? c.item.recipe === d.combo.id
            : c.item.kind === "bees" && c.slots[0] === i,
        );
        if (!choice) return;
        frame = deposit(frame, choice, fresh, newBeeId);
      }
      commitInventory(frame, "Store from hive");
    }
    function bounce(i) {
      cell(i)?.classList.add("bounce");
      $("status").textContent = tr10("Move canceled");
    }
    function endGesture(e) {
      const d = gesture;
      if (!d || d.id !== e.pointerId) return;
      if (e.type === "pointerup" && (d.started || d.frame != null))
        gestureMove(e);
      clearGesture();
      ignoreGroupClick = true;
      if (e.type !== "pointerup") {
        board();
        return;
      }
      if (d.gear) {
        if (!d.started) equipment.edit(d.i);
        else if (d.store) equipment.store(d.i, d.gear);
        else board();
        return;
      }
      if (!d.started) {
        if (d.remove || d.box || d.toggle) {
          first = -1;
          if (d.remove) group.delete(d.i);
          else if (d.i >= 0 && !locked.has(d.i) && hive[d.i] !== "-") {
            if (d.toggle && !d.add) toggle(group, d.i);
            else group.add(d.i);
          }
          board();
        } else tapBee(d.i, e);
        return;
      }
      if (d.box) {
        clear();
        group = d.set;
        board();
        return;
      }
      board();
      if (d.src.some((i) => locked.has(i))) return bounce(d.i);
      if (d.store) return confirmBreak(d, () => storeDrag(d));
      if (!d.to || d.to.every((v, k) => v === d.src[k])) return bounce(d.i);
      confirmBreak(d, () => {
        const next = relocate(hive, d.src, d.to),
          data = relocate(traits, d.src, d.to);
        const priority = d.combo ? { r: d.combo, p: d.to } : preferred;
        commitRoster(next, data, priority);
        clear();
        if (!d.combo && d.prior.has(d.i)) group = new Set(d.to);
        current = d.to[d.src.indexOf(d.i)];
        draw();
      });
    }
    window.addEventListener("blur", () => {
      if (gesture) {
        clearGesture();
        board();
      }
    });

    boxEl.addEventListener("pointermove", (e) => {
      const d = gesture;
      if (!d || d.id !== e.pointerId || d.remove) return;
      if (!d.started && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)
        return;
      stopHold();
      d.latest = e;
      d.frame ??= requestAnimationFrame(() => {
        d.frame = null;
        if (gesture === d) gestureMove(d.latest);
      });
    });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
      boxEl.addEventListener(ev, endGesture);
    let wheelFrame = null,
      wheelZoom,
      wheelX,
      wheelY;
    // Wheel bursts share one layout pass. Direct zoom commands take precedence.
    function cancelWheel() {
      if (wheelFrame != null) window.cancelAnimationFrame(wheelFrame);
      wheelFrame = null;
    }
    function changeZoom(n, x, y) {
      cancelWheel();
      const r = svg.getBoundingClientRect(),
        b = boxEl.getBoundingClientRect();
      if (!r.width) return;
      x ??= b.left + b.width / 2;
      y ??= b.top + b.height / 2;
      const u = (x - r.left) / r.width,
        v = (y - r.top) / r.height;
      zoom = Math.min(3, Math.max(1, n));
      sizeBoard();
      const next = svg.getBoundingClientRect();
      boxEl.scrollBy(
        next.left + u * next.width - x,
        next.top + v * next.height - y,
      );
    }
    boxEl.addEventListener(
      "wheel",
      (e) => {
        if (pan || e.ctrlKey || e.metaKey || !e.deltaY || e.shiftKey || gesture)
          return;
        e.preventDefault();
        const factor = Math.exp(
          (-cfg.wheel / 100) *
            Math.sign(e.deltaY) *
            Math.min(0.2, Math.abs(e.deltaY) * (e.deltaMode ? 0.05 : 0.002)),
        );
        wheelZoom = Math.min(
          3,
          Math.max(1, (wheelFrame == null ? zoom : wheelZoom) * factor),
        );
        wheelX = e.clientX;
        wheelY = e.clientY;
        wheelFrame ??= requestAnimationFrame(() => {
          wheelFrame = null;
          changeZoom(wheelZoom, wheelX, wheelY);
        });
      },
      { passive: false },
    );
    $("fit").onclick = () => {
      cancelWheel();
      placeView(0, 0);
      zoom = 1;
      sizeBoard();
      boxEl.scrollTo(0, 0);
    };
    function help() {
      const d = $("dialog");
      d.innerHTML =
        '<h2 id="dialogtitle">Hive shortcuts</h2>' +
        [
          ...tools.map(([k, n]) => [k.toUpperCase(), n]),
          ["Middle drag", "Pan with any tool"],
          ["Space", "Hold to pan"],
          ["Shift + click", "Add to selection"],
          ["Alt + click", "Deselect bee"],
          ["Shift + drag", "Box selection"],
          ["Hold 350 ms", "Move whole combo"],
          ["F", "Fit hive"],
          ["Ctrl Z / Y", "Undo / redo"],
          ["Esc", "Cancel"],
          ["?", "Shortcuts"],
        ]
          .map(
            ([k, n]) =>
              '<div class="keyrow">' + n + "<kbd>" + k + "</kbd></div>",
          )
          .join("") +
        '<button class="primary">Close</button>';
      d.lastElementChild.onclick = () => d.close();
      d.showModal();
    }
    $("keys").onclick = help;
    for (const b of $("belt").querySelectorAll("[data-tool]")) {
      const [k, name, , desc] = tools.find((t) => t[0] === b.dataset.tool);
      b.removeAttribute("title");
      b.setAttribute("aria-keyshortcuts", k);
      const tip = $("tip");
      function show() {
        tip.innerHTML =
          "<b>" +
          tr10(name) +
          "</b><kbd>" +
          hot(k).toUpperCase() +
          "</kbd><div>" +
          tr10(
            mobile.matches && k === "q"
              ? "Drag to paint. Tap the bee to change species."
              : desc,
          ) +
          "</div>";
        tip.hidden = false;
        const r = b.getBoundingClientRect();
        if (mobile.matches) {
          const bar = $("belt").getBoundingClientRect();
          tip.style.left =
            Math.max(
              6,
              Math.min(
                innerWidth - tip.offsetWidth - 6,
                r.left + (r.width - tip.offsetWidth) / 2,
              ),
            ) + "px";
          tip.style.top =
            (bar.top >= tip.offsetHeight + 8
              ? bar.top - tip.offsetHeight - 7
              : bar.bottom + tip.offsetHeight + 7 < innerHeight
                ? bar.bottom + 6
                : 5) + "px";
          return;
        }
        tip.style.left =
          Math.max(
            6,
            Math.min(innerWidth - tip.offsetWidth - 6, r.right + 10),
          ) + "px";
        tip.style.top =
          Math.max(5, Math.min(innerHeight - tip.offsetHeight - 5, r.top)) +
          "px";
      }
      b.onpointerenter = (e) => {
        if (e.pointerType === "mouse") show();
      };
      b.onfocus = () => {
        if (b.matches(":focus-visible")) show();
      };
      b.onblur =
        b.onpointerleave =
        b.onclick =
          () => {
            tip.hidden = true;
          };
      b.addEventListener("click", (e) => {
        if (mobile.matches && e.detail) {
          requestAnimationFrame(() => {
            show();
            clearTimeout(tip.timer);
            tip.timer = setTimeout(() => (tip.hidden = true), 2600);
          });
        }
      });
    }
    let tap11 = null,
      handled11 = 0;
    $("belt").addEventListener("pointerdown", (e) => {
      const b = e.target.closest("[data-tool]");
      tap11 =
        e.pointerType === "touch" && e.isPrimary && b
          ? { b, id: e.pointerId, x: e.clientX, y: e.clientY }
          : null;
    });
    $("belt").addEventListener("pointercancel", () => (tap11 = null));
    $("belt").addEventListener("pointerup", (e) => {
      const t = tap11;
      tap11 = null;
      if (
        !t ||
        t.id !== e.pointerId ||
        Math.hypot(t.x - e.clientX, t.y - e.clientY) > 10
      )
        return;
      handled11 = performance.now() + 450;
      t.b.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    });
    document.addEventListener(
      "click",
      (e) => {
        if (
          e.isTrusted &&
          e.detail &&
          e.pointerType !== "mouse" &&
          performance.now() < handled11 &&
          e.target.closest("#belt")
        )
          e.stopImmediatePropagation();
      },
      true,
    );
    $("belt").addEventListener("scroll", () => ($("tip").hidden = true));
    document.addEventListener(
      "pointerdown",
      () => ($("tip").hidden = true),
      true,
    );
    window.addEventListener("resize", () => ($("tip").hidden = true));

    const path = {
      undo: "M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2",
      redo: "M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2",
      reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
      minus: "M5 12h14",
      plus: "M5 12h14M12 5v14",
      full: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
    };
    for (const [id, d] of Object.entries(path)) {
      const el = $(id),
        title = el.textContent;
      el.title = title;
      el.setAttribute("aria-label", title);
      el.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
      if (el.closest("header")) {
        const label = document.createElement("span");
        label.textContent = title;
        el.append(label);
      }
    }
    function sizeBoard() {
      if (adding?.paused) requestAnimationFrame(position9);
      syncZoom();
      let box = $("canvas");
      if (!box.clientHeight) return;
      const width = box.clientWidth;
      const base = Math.max(
        1,
        Math.min(box.clientHeight, ((width - 12) * 921) / 428),
      );
      box.style.paddingInline = "0px";
      $("board").style.height = Math.round(base * zoom) + "px";
      $("board").style.width = Math.round((base * zoom * 428) / 921) + "px";
      $("scale").textContent = Math.round(zoom * 100) + "%";

      $("minus").disabled = zoom <= 1;
      $("plus").disabled = zoom >= 3;
      positionActions();
    }
    new ResizeObserver(sizeBoard).observe($("canvas"));
    const cellsByIndex = [];
    const cell = (i) => cellsByIndex[i];
    function goCell(i = current) {
      cell(current)?.setAttribute("tabindex", "-1");
      current = i;
      cell(i)?.setAttribute("tabindex", "0");
      let el = cell(i);
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    function scale(n) {
      changeZoom(n);
    }
    $("scale").onclick = () => $("fit").click();
    $("minus").onclick = () => scale(Math.max(1, zoom - 0.25));
    $("plus").onclick = () => scale(Math.min(3, zoom + 0.25));
    $("coords").onclick = () => {
      coords = !coords;
      board();
    };
    $("full").onclick = () => {
      let on = document.body.classList.toggle("compact");
      pressed("full", on);
      $("full").title = on ? "Exit expanded hive" : "Expand hive";
      $("full").setAttribute("aria-label", $("full").title);
    };
    $("dialog").addEventListener("click", (e) => {
      const dlg = $("dialog"),
        box = dlg.getBoundingClientRect();
      if (
        e.target === dlg &&
        (e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom)
      )
        dlg.close();
    });
    function changeLock(i) {
      if (i < 0) return;
      remember();
      toggle(locked, i);
      clear();
      current = i;
      first = i;
      draw();
      goCell(i);
    }
    $("lockSlot").onclick = () => changeLock(first);
    function promptBox(title, desc, actions) {
      const dlg = $("dialog");
      dlg.innerHTML =
        `<h2 id="dialogtitle">${esc(title)}</h2><p>${esc(desc)}</p>` +
        actions
          .map(
            ([name], i) =>
              `<button ${i === 0 ? 'class="primary"' : ""}>${esc(name)}</button>`,
          )
          .join("") +
        "<button>Cancel</button>";
      dlg.querySelectorAll("button").forEach(
        (el, i) =>
          (el.onclick = () => {
            dlg.close();
            actions[i]?.[1]();
          }),
      );
      dlg.showModal();
      dlg.lastElementChild.focus();
    }
    function snapshot() {
      return {
        h: hive.slice(),
        inventory,
        traits: traits.slice(),
        preferred,
        kept,
        l: [...locked],
      };
    }
    function remember() {
      hist.push(snapshot());
      if (hist.length > cfg.limit) hist.shift();
      later.length = 0;
    }
    function restore(x) {
      cancelPickup();
      inventory = x.inventory ?? [];
      stock.reset();
      hive = x.h.slice();
      traits = x.traits.slice();
      preferred = x.preferred;
      kept = x.kept || [];
      locked.clear();
      x.l.forEach((i) => locked.add(i));
    }
    function step(from, to, msg) {
      if (!from.length) return;
      to.push(snapshot());
      restore(from.pop());
      clear();
      opened = -1;
      draw(msg);
      goCell();
    }

    function impact(next, priority = preferred, data = traits) {
      const resolved = resolvePatterns(next, priority, data);
      let plus = [],
        minus = [];
      for (const r of recipes) {
        const before = r.hits.length,
          after = resolved.hits[r.i].length;
        if (before > after)
          minus.push(r.title + (after ? " (fewer matches)" : ""));
        if (after > before) plus.push(r.title);
      }
      return (
        [
          minus.length ? "Lose " + minus.join(", ") : "",
          plus.length ? "Gain " + plus.join(", ") : "",
        ]
          .filter(Boolean)
          .join(" · ") || "No change to combo counts"
      );
    }
    function decorate(msg) {
      const dest = first,
        active = first >= 0;
      $("redo").disabled = !later.length;
      const isLocked = active && locked.has(first);
      pressed("lockSlot", isLocked);
      $("lockSlot").title = isLocked ? "Unlock slot" : "Lock slot";
      $("lockSlot").setAttribute("aria-label", $("lockSlot").title);
      $("shackle").setAttribute(
        "d",
        isLocked ? "M8 10V7a4 4 0 0 1 8 0v3" : "M8 10V7a4 4 0 0 1 8 0",
      );
      $("slotActions").hidden = $("selection").hidden = !active;
      $("idleTitle").hidden = active;
      $("selection").innerHTML = active
        ? "<strong>" +
          label(first) +
          "</strong> – " +
          (hive[first] === "-" ? "Empty slot" : nameOf(hive[first]) + " Bee")
        : "";
      $("bin").disabled = !active || hive[first] === "-" || locked.has(first);
      $("editStats").hidden =
        !active || tool !== "v" || locked.has(first) || hive[first] === "-";
      $("bin").title = active
        ? "Remove " + nameOf(hive[first]) + " from " + label(first) + " (Del)"
        : "Remove bee";
      if (active && !msg)
        $("status").textContent = isLocked
          ? label(first) + " is locked. Use the padlock to unlock."
          : "Drag to move or swap.";
      if (candidate) {
        const { recipe: r, cells } = candidate;
        $("status").textContent =
          "Shape preview · " +
          r.name +
          " · " +
          cells
            .map((i, k) => label(i) + " " + nameOf(r.cells[k][0]))
            .join(" / ");
        $("cancel").hidden = false;
      }
      if (lit >= 0)
        $("status").textContent = "Highlighted · " + $("status").textContent;
      if (showing() >= 0) {
        const hint = document.createElement("span");
        hint.className = "legend";
        hint.textContent =
          (candidate ? "Dashed = change bee · " : "") +
          "Tap the board to dismiss";
        $("status").append(hint);
      }
      syncHighlight();
      pressed("coords", coords);
      pressed("outlines", overlays);
      paintTools(msg);

      let top = "";
      if (candidate)
        candidate.cells.forEach((i, k) => {
          let [x, y] = point(i),
            b = candidate.recipe.cells[k][0];
          top +=
            '<g transform="translate(' +
            x +
            " " +
            y +
            ')">' +
            face(b) +
            '<polygon points="49,0 24.5,42 -24.5,42 -49,0 -24.5,-42 24.5,-42" stroke-width="6" stroke="' +
            (hive[i] === b ? "#65ffbd" : "#ffc356") +
            '" fill="none" stroke-dasharray="' +
            (hive[i] === b ? "none" : "9 5") +
            '"/></g>';
        });

      for (let i = 0; i < 50; i++) {
        let [x, y] = point(i);
        if (i === dest || i === first)
          top += `<polygon transform="translate(${x} ${y})" points="49,0 24.5,42 -24.5,42 -49,0 -24.5,-42 24.5,-42" fill="none" stroke="#fff" stroke-width="6" />`;
        if (
          coords ||
          (lit >= 0 && recipes[lit].hits.some((p) => p.includes(i))) ||
          candidate?.cells.includes(i) ||
          (prefs.locks && locked.has(i)) ||
          i === dest ||
          i === first
        ) {
          const lock = locked.has(i)
            ? '<g data-lock-icon transform="translate(-15 0)" fill="white"><path d="M-4 -1v-3a4 4 0 0 1 8 0v3" fill="none" stroke="white" stroke-width="2"/><rect x="-6" y="-2" width="12" height="10" rx="2"/><circle cy="2" r="1.5" fill="#812c45"/></g>'
            : "";
          top += `<g transform="translate(${x} ${y - 23})"><rect x="-26" y="-11" width="52" height="22" rx="6" fill="${lock ? "#812c45" : "#0a1426"}"/>${lock}<text x="${lock ? 8 : 0}" y="6" font-size="16" font-weight="700" text-anchor="middle" fill="white">${label(i)}</text></g>`;
        }
      }
      const layer = $("selectionLayer");
      if (layer) layer.innerHTML = top;
      else
        svg.insertAdjacentHTML(
          "beforeend",
          '<g id="selectionLayer" pointer-events="none" aria-hidden="true">' +
            top +
            "</g>",
        );
      positionActions();
    }
    function focusRows(root) {
      const active = root.contains(document.activeElement)
        ? document.activeElement
        : root.querySelector("button");
      for (const button of root.querySelectorAll("button")) {
        const index = button === active ? 0 : -1;
        if (button.tabIndex !== index) button.tabIndex = index;
      }
    }
    for (const id of ["list", "catalog"]) {
      const root = $(id);
      new MutationObserver(() => focusRows(root)).observe(root, {
        childList: true,
      });
      root.onfocusin = () => focusRows(root);
      root.onkeydown = (e) => {
        if (
          ![
            "ArrowDown",
            "ArrowUp",
            "ArrowLeft",
            "ArrowRight",
            "Home",
            "End",
          ].includes(e.key)
        )
          return;
        e.preventDefault();
        let elements = [...root.querySelectorAll("button")],
          idx = elements.indexOf(e.target);
        let next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? elements.length - 1
              : idx + (["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1);
        elements[next]?.focus();
      };
    }
    function filters() {
      for (const b of document.querySelectorAll("[data-favorites]")) {
        const on = $(b.dataset.favorites).value === "Favorites";
        b.setAttribute("aria-pressed", on);
        if (!b.firstElementChild) b.innerHTML = favoriteIcon;
      }
    }
    for (const b of document.querySelectorAll("[data-favorites]")) {
      const field = $(b.dataset.favorites);
      b.onclick = () => {
        field.value =
          field.value === "Favorites" ? field.options[0].value : "Favorites";
        field.dispatchEvent(new Event("change"));
      };
      field.addEventListener("change", filters);
    }
    $("gearReset").addEventListener("click", () => queueMicrotask(filters));
    $("bs").onchange = () => {
      order = $("bs").value;
      catalog();
      $("catalog").scrollTop = 0;
    };
    function bindView(button, list) {
      function updateView() {
        const grid = list.classList.contains("grid");
        button.setAttribute("aria-pressed", grid);
        button.innerHTML =
          icon(
            grid
              ? "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"
              : "M3 4h18v16H3zM7 9h3v6H7zM14 10h4m-4 4h4",
          ) + (grid ? "grid" : "rows");
      }
      button.onclick = () => {
        list.classList.toggle("grid");
        updateView();
      };
      updateView();
    }
    bindView($("grid"), $("catalog"));
    bindView($("inventoryGrid"), $("stored"));
    const categories = document.querySelectorAll("[data-category]");
    for (const button of categories)
      button.onclick = () => {
        closeBee();
        for (const tab of categories) {
          tab.setAttribute("aria-pressed", tab === button);
          $(tab.dataset.category).hidden = tab !== button;
        }
        const combos = button.dataset.category === "comboPane";
        const gear = button.dataset.category === "equipPane";
        const list = combos ? $("list") : gear ? $("equipList") : $("catalog");
        if (gear) gearCatalog.render();
        else if (combos && combosDirty) library();
        else if (!combos && beesDirty) catalog();
        $("grid").setAttribute("aria-controls", list.id);
        bindView($("grid"), list);
      };
    $("cs").onchange = () => {
      sort = $("cs").value;
      library();
      $("list").scrollTop = 0;
    };
    function query(s) {
      return s
        .toLowerCase()
        .replace(/\bbees?\b/g, " ")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
    }
    function untrace() {
      if (lit >= 0 || candidate) {
        candidate = null;
        lit = -1;
        board();
      }
    }
    function restoreFilters() {
      if (!previous) return;
      const copy = previous;
      previous = null;
      for (const [id, value] of Object.entries(copy.fields))
        $(id).value = value;
      ct = $("ct").value;
      sort = $("cs").value;
      extra.clear();
      copy.extra.forEach((k) => extra.add(k));
      opened = -1;
      untrace();
      library();
      $("list").scrollTop = copy.scroll;
    }
    $("prior").onclick = restoreFilters;
    $("multi").onclick = () => {
      let v = $("need").value;
      if (!v) return;
      collapsedGroups.clear();
      extra.add(v);
      $("need").value = "";
      library();
    };
    $("chips").onclick = (e) => {
      if (e.target.dataset.remove) {
        extra.delete(e.target.dataset.remove);
        library();
      }
    };
    function syncFilters() {
      $("prior").hidden = !previous;
      $("multi").disabled = !$("need").value;
      $("chips").innerHTML = [...extra]
        .map(
          (v) =>
            `<button data-remove="${v}" aria-label="Remove ${nameOf(v)} filter">${nameOf(v)} ×</button>`,
        )
        .join("");
      filters();
    }

    function pressed(id, b) {
      setAttr($(id), "aria-pressed", String(b));
    }
    function panel(p) {
      if (mobile.matches) wide = false;
      pane = p;
      for (let [id, t] of [
        ["hide", ""],
        ["pick", "bees"],
        ["trace", "links"],
      ])
        pressed(id, p === t);
      for (let id of ["links", "bees"])
        $(id).classList.toggle("show", id === p);
      document.body.classList.toggle("focus", focus);
      $("comboPane").classList.toggle("expandedCatalog", wide);
      closeBee();
      $("expand").textContent = wide ? "Back to hive ↙" : "Expand ↗";
      filters();
    }
    function update() {
      counts = frequencies(hive);
      let n = 0;
      const resolved = resolvePatterns(hive);
      activeSlots = slots();
      plannedSlots = slots();
      kept = recipes.flatMap((r) =>
        resolved.hits[r.i].map((p) => [r.i, r.paths.indexOf(p)]),
      );
      if (
        preferred &&
        !resolved.hits[preferred.r.i].includes(preferred.p) &&
        !resolved.pending[preferred.r.i].some((x) => x.p === preferred.p)
      )
        preferred = null;
      for (const r of recipes) {
        r.hits = resolved.hits[r.i];
        r.blocked = [...new Set(resolved.blocked[r.i])];
        r.need = resolved.pending[r.i].sort(
          (a, b) =>
            Number(b.p === preferred?.p) - Number(a.p === preferred?.p) ||
            a.n - b.n,
        )[0];
        r.short = Object.entries(r.req)
          .map(([v, q]) => [v, q - (counts[v] || 0)])
          .filter(([, q]) => q > 0);
        r.missing = r.short.reduce((a, [, q]) => a + q, 0);
        r.state = r.hits.length ? 0 : r.need ? r.need.type : r.missing ? 2 : 1;
        const k = special.indexOf(r.name);
        r.tint =
          r.state === 0
            ? palette[(k < 0 ? n : k) % palette.length]
            : r.state === 1
              ? "#8aecd0"
              : "#ffab95";
        if (r.hits.length) n++;
        for (const p of r.hits.length ? r.hits : r.need ? [r.need.p] : []) {
          const hit = { r, p };
          for (const j of p) {
            plannedSlots[j].push(hit);
            if (r.hits.length) activeSlots[j].push(hit);
          }
        }
      }
    }
    function star(k, title, on) {
      return `<button class="star" data-star="${k}" aria-label="Favorite ${esc(title)}" aria-pressed="${on}">${favoriteIcon}</button>`;
    }
    function empty(name, msg) {
      return `<div class="empty">No ${name} found.<p>${msg}</p><button data-empty>Clear filters</button></div>`;
    }
    let beesDirty = false,
      combosDirty = false;
    let lastCatalog;
    function catalog() {
      beesDirty = $("beePane").hidden;
      if (beesDirty) return;
      $("bt").value = bt;
      filters();
      const q = query($("query").value),
        ra = $("rar").value,
        co = $("col").value;
      let list = species.filter(
        ({ code: v, name, rarity, color }) =>
          (!ra || ra === rarity) &&
          (!co || color === co) &&
          (bt === "All" ||
            (bt === "In hive" && counts[v]) ||
            (bt === "Favorites" && fav.has(v)) ||
            (bt === "Recent" && recent.includes(v))) &&
          ((name + " Bee").toLowerCase().includes(q) ||
            recipes.some((r) => r.req[v] && query(r.title).includes(q))),
      );
      if (advanced())
        list = list.filter((s) =>
          hive.some((v, i) => v === s.code && matchSlot(i)),
        );
      const total = (v) => recipes.filter((r) => r.req[v]).length;
      list.sort((a, b) =>
        bt === "Recent"
          ? recent.indexOf(a.code) - recent.indexOf(b.code)
          : (order === "rarity"
              ? rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity)
              : order === "count"
                ? (counts[b.code] || 0) - (counts[a.code] || 0)
                : order === "combos"
                  ? total(b.code) - total(a.code)
                  : 0) || a.name.localeCompare(b.name),
      );
      $("bc").textContent = list.length + " of 46 species";
      let group = "";
      const markup =
        list
          .map(({ code: v, name, rarity, color }) => {
            const title =
              bt === "Recent"
                ? "Recently picked"
                : order === "rarity"
                  ? rarity
                  : "Bees";
            const count =
              title === rarity
                ? list.filter((x) => x.rarity === rarity).length
                : list.length;
            const heading =
              group === title
                ? ""
                : `<button class="group fold" data-count="${count}" style="--dot:${colors[title] || "transparent"}" data-fold="${title}" aria-expanded="${!fold.has(title)}">${title}</button>`;
            group = title;
            if (fold.has(title)) return heading;
            return (
              heading +
              `<div class="card species" style="--tone:${colors[rarity]}"><button class="arm" data-bee="${v}" aria-haspopup="dialog" aria-label="${name} Bee · ${tr10(color)} · ${t10(bonuses[abc.indexOf(v)])}">${svgFace(v)}<div>${name} Bee<span>${color} · ${rarity}</span><span>${t10(bonuses[abc.indexOf(v)])}</span></div></button>${star(v, name, fav.has(v))}</div>`
            );
          })
          .join("") ||
        empty(
          "bees",
          bt === "Favorites"
            ? "Use ☆ to save a bee."
            : bt === "Recent"
              ? "Choose a bee to add it here."
              : "Try a different name, rarity or color.",
        );
      if (markup !== lastCatalog) {
        $("catalog").innerHTML = markup;
        lastCatalog = markup;
      }
    }
    function showing() {
      return candidate?.recipe.i ?? lit;
    }
    let lastHighlight;
    function syncHighlight() {
      const id = showing();
      if (id === lastHighlight) return;
      lastHighlight = id;
      document.querySelectorAll("[data-view],[data-shape]").forEach((b) => {
        const isShape = b.hasAttribute("data-shape"),
          active = Number(b.dataset.shape ?? b.dataset.view) === id;
        b.setAttribute("aria-pressed", String(active));
        b.setAttribute(
          "aria-label",
          (active ? "Dismiss " : isShape ? "Preview " : "Highlight ") +
            recipes[Number(b.dataset.shape ?? b.dataset.view)].title,
        );
        b.title = active
          ? "Click again to dismiss"
          : isShape
            ? "Preview one possible arrangement without editing"
            : "Show all current matches and their slot labels";
      });
      $("list")
        .querySelectorAll(".recipe.previewed")
        .forEach((el) => el.classList.remove("previewed"));
      if (id >= 0)
        $("list")
          .querySelector('[data-combo="' + id + '"]')
          ?.closest(".recipe")
          .classList.add("previewed");
      $("canvas").classList.toggle("previewing", id >= 0);

      $("cancel").textContent = id >= 0 ? "Dismiss" : "Cancel";
    }
    function startView(id, shape) {
      const fromWide = wide;
      back();
      if (fromWide && !mobile.matches) {
        $("list")
          .querySelector('[data-combo="' + id + '"]')
          ?.closest(".card")
          ?.scrollIntoView({ block: "nearest" });
      }
      board();
      const positions = shape ? candidate.cells : recipes[id].hits.flat();
      const mid = positions.slice().sort((a, b) => a - b)[
        Math.floor(positions.length / 2)
      ];
      cell(mid)?.scrollIntoView({ block: "center", inline: "center" });
      if (mobile.matches || fromWide)
        $("viewMenu").focus({ preventScroll: true });
    }
    const collapsedGroups = new Set();
    function comboCard(r) {
      const matched = r.hits.length > 0;
      const qty = ([b, n]) => nameOf(b) + (n > 1 ? " ×" + n : "");
      const have = Object.entries(r.req)
        .map(([b, n]) => [b, Math.min(n, counts[b] || 0)])
        .filter(([, n]) => n)
        .map(qty)
        .join(", ");
      const missing = r.short.map(qty).join(", ");
      const slots = r.hits.map((p) => p.map(label).join(" · ")).join(" / ");
      const common = r.blocked.map((b) => b.title).join(", ");
      const info = matched
        ? "<b>Slots</b> " + slots
        : r.need
          ? "<b>" + t10("Slots") + "</b> " + slotNames10(r.need.p)
          : common
            ? "<b>Slots used by</b> " + esc(common)
            : "<b>In hive</b> " +
              (have || "None") +
              (missing ? "<br><b>Missing</b> " + missing : "");
      const status = matched
        ? tr10("Active")
        : r.need
          ? tr10(states[r.state])
          : common
            ? "Conflict"
            : missing
              ? "Missing " + r.missing
              : "Rearrange";
      return `<article class="card recipe" data-combo="${r.i}" style="--tone:${r.tint}"><div class="comboHead"><button class="comboOpen" data-recipe="${r.i}" aria-label="${esc(r.title)}" aria-haspopup="dialog">${r.icon}<span><b>${esc(r.title)}</b><small>${esc(r.cells.map(([v]) => nameOf(v)).join(" · "))}</small><small>${t10(r.effect)}</small></span></button><button class="add8" data-op="add8:${r.i}" title="Place on hive" aria-label="Place ${esc(r.title)} on hive">${icon("M12 2l9 5v10l-9 5-9-5V7zM8 12h8m-4-4 4 4-4 4")}</button><div class="pair8">${star(r.i, r.title, saved.has(r.i))}<button class="lens" data-${matched ? "view" : "shape"}="${r.i}" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button></div></div><p>${esc(r.effect)}</p><div class="summary"><span class="info">${info}</span><span class="badge" style="color:${matched ? "#87ebc9" : r.need ? ["", "", "", "#ffda62", "#cf9afa", "#ff995a"][r.state] : !missing ? "#90ceff" : missing === 1 ? "#ffd475" : missing === 2 ? "#ffb074" : "#ff988a"}">${status}</span></div>${reqCard10(r)}</article>`;
    }
    // Reuse unchanged cards by recipe ID, even when matches change sort order.
    const cardMarkup = new WeakMap();
    function renderCombos(list, folded) {
      const root = $("list");
      let heading = root.querySelector(".comboGroup");
      if (!heading) {
        root.innerHTML =
          '<button class="group fold comboGroup" data-group="-1"></button>';
        heading = root.firstElementChild;
      }
      heading.textContent = tr10("Combos");
      heading.dataset.count = list.length;
      heading.setAttribute("aria-expanded", String(!folded));
      const old = new Map(
        [...root.querySelectorAll(".recipe")].map((el) => [
          Number(el.dataset.combo),
          el,
        ]),
      );
      let cursor = heading.nextElementSibling;
      if (!folded)
        for (const r of list) {
          const html = comboCard(r);
          let el = old.get(r.i);
          if (!el || cardMarkup.get(el) !== html) {
            const template = document.createElement("template");
            template.innerHTML = html;
            el = template.content.firstElementChild;
            cardMarkup.set(el, html);
          }
          if (el !== cursor) root.insertBefore(el, cursor);
          else cursor = cursor.nextElementSibling;
        }
      while (cursor) {
        const next = cursor.nextElementSibling;
        cursor.remove();
        cursor = next;
      }
      root.querySelectorAll(".noFit").forEach((el) => el.remove());
    }
    function library() {
      combosDirty = $("comboPane").hidden;
      if (combosDirty && showing() < 0 && opened < 0) return;
      $("ct").options[1].textContent = tr10(
        cfg.mode === "Planning" ? "Placed" : "Active",
      );
      $("ct").value = ct;
      syncFilters();
      const q = query($("cq").value),
        v = $("need").value,
        k = $("kind").value,
        sz = $("size").value;
      const list = recipes
        .filter(
          (r) =>
            (ct === "All" ||
              ct === states[r.state] ||
              (ct === "Matched" && cfg.mode === "Planning" && !!r.need) ||
              (ct === "Favorites" && saved.has(r.i))) &&
            [...extra].every((c) => r.req[c]) &&
            (!v || r.req[v]) &&
            (!k || r.tags.includes(k)) &&
            (!sz || r.cells.length === +sz) &&
            query(r.search).includes(q),
        )
        .sort(
          (a, b) =>
            [0, 4, 5, 1, 2, 3][a.state] - [0, 4, 5, 1, 2, 3][b.state] ||
            (sort === "size"
              ? a.cells.length - b.cells.length
              : sort === "name"
                ? 0
                : a.missing - b.missing) ||
            a.title.localeCompare(b.title),
        );
      if (candidate && !list.includes(candidate.recipe)) untrace();
      if (lit >= 0 && !list.includes(recipes[lit])) untrace();
      if (opened >= 0 && !list.includes(recipes[opened])) opened = -1;
      if (combosDirty) return;
      $("cc").textContent = list.length + " of " + recipes.length + " patterns";
      if (list.length) {
        renderCombos(list, collapsedGroups.has(-1));
      } else {
        $("list").innerHTML = empty(
          "combos",
          ct === "Favorites"
            ? "Use ☆ on any pattern to save it."
            : "Try fewer filters or another bee.",
        );
      }
      lastHighlight = undefined;
      syncHighlight();
    }
    const cellArt = [];
    const emptyArt =
      '<polygon points="46,0 23,39 -23,39 -46,0 -23,-39 23,-39" fill="#354462"/><text fill="white" font-size="24" text-anchor="middle" y="7">+</text>';
    let hadMap = false;
    function setAttr(el, name, value) {
      if (el.getAttribute(name) !== value) el.setAttribute(name, value);
    }
    function setTitle(el, text) {
      if (el.firstElementChild.textContent !== text)
        el.firstElementChild.textContent = text;
    }
    function updateSlotLabel(i) {
      const el = cell(i),
        v = hive[i],
        t = traits[i];
      const desc =
        tr10(nameOf(v)) +
        (v === "-"
          ? ""
          : tr10(statText(t)) + (t.beequip ? " · " + t.beequip.name : ""));
      setAttr(
        el,
        "aria-label",
        label(i) + " " + desc + (locked.has(i) ? " " + tr10("locked") : ""),
      );
      return desc;
    }
    function updateSlotTitle(i) {
      const el = cell(i),
        v = hive[i],
        t = traits[i];
      setTitle(
        el,
        label(i) +
          " · " +
          nameOf(v) +
          tr10(statText(t)) +
          " · " +
          matchesAt(i)
            .map((x) => x.r.title)
            .join(", ") +
          " · " +
          tr10(tools.find((x) => x[0] === tool)[3]),
      );
    }
    function board(msg = "") {
      clearFeedback();
      const preview = hive;
      boxEl.closest("section").classList.toggle("plain", !prefs.grid);
      let selected = candidate
        ? candidate.cells
        : lit < 0
          ? []
          : recipes[lit].hits.flat();
      // Cells stay mounted. Transient outlines, previews and badges follow them.
      while (svg.childElementCount > cellsByIndex.length)
        svg.lastElementChild.remove();
      for (let i = 0; i < preview.length; i++) {
        const v = preview[i],
          t = traits[i];
        let el = cell(i);
        if (!el) {
          el = document.createElementNS(svg.namespaceURI, "g");
          el.dataset.cell = i;
          el.setAttribute("role", "button");
          el.setAttribute("transform", "translate(" + point(i) + ")");
          svg.append(el);
          cellsByIndex.push(el);
        }
        const desc = updateSlotLabel(i);
        setAttr(el, "tabindex", i === current ? "0" : "-1");
        setAttr(el, "class", i === first ? "chosen" : "");
        setAttr(
          el,
          "opacity",
          selected.length
            ? selected.includes(i)
              ? "1"
              : "0.3"
            : prefs.dim && !matchesAt(i).length
              ? "0.42"
              : "1",
        );
        if (el.style.opacity) el.style.opacity = "";
        const art = v === "-" ? emptyArt : face(v) + statArt(t);
        if (cellArt[i] !== art) {
          el.innerHTML = "<title></title>" + art;
          cellArt[i] = art;
        } else if (hadMap) el.querySelector(".mapMark")?.remove();
        if (v === "-" || !ready || adding)
          setTitle(el, label(i) + " · " + desc);
      }
      hadMap = $("map6").value !== "Off";
      const outlines =
        recipes
          .filter(
            (r) =>
              !adding?.choice &&
              !candidate &&
              (lit === r.i || (lit < 0 && overlays)),
          )
          .filter((r) => lit >= 0 || !prefs.favOnly || saved.has(r.i))
          .flatMap((r) => r.hits.map((p) => outline(r, p)))
          .join("") + recipes.map(pending10).join("");
      let badges = "";
      hive.forEach((v, i) => {
        if (v === "-") return;

        if (traits[i].beequip)
          badges += `<g transform="translate(${point(i)})" opacity="${cell(i).getAttribute("opacity")}">${equipment.badge(traits[i].beequip, i)}</g>`;
      });
      if (outlines || badges)
        svg.insertAdjacentHTML("beforeend", outlines + badges);
      $("undo").disabled = !hist.length;
      $("cancel").hidden = first < 0 && !bee && lit < 0;
      pressed("outlines", overlays);
      $("status").textContent =
        msg ||
        (bee
          ? "Place " + nameOf(bee) + " · Choose an empty slot"
          : first >= 0
            ? label(first) + " · " + nameOf(hive[first]) + " · Drag to move"
            : lit >= 0
              ? recipes[lit].title +
                " · " +
                recipes[lit].hits
                  .map((p) => p.map(label).join(" / "))
                  .join(", ")
              : "Drag a bee to move or swap it.");
      decorate(msg);
      levelLayer();
      if (ready) {
        if (adding) showAdd();
        else {
          overlay();
          record();
          analysis();
        }
      }
    }
    function draw(msg) {
      update();
      board(msg);
      catalog();
      library();
    }
    function clear() {
      adding = null;
      controls9.hidden = true;
      closeStat();
      clearGesture();
      closeBee();
      closePicker();
      group.clear();
      candidate = null;
      first = lit = -1;
      bee = "";
    }
    function back() {
      wide = false;
      panel(mobile.matches ? "" : pane);
    }
    function finishEdit(
      next,
      i,
      action,
      data = traits.map((v, j) => (next[j] === hive[j] ? v : fresh())),
      priority = preferred,
    ) {
      const changes = impact(next, priority, data);
      commitRoster(next, data, priority);
      clear();
      opened = -1;
      current = i;
      draw(
        action +
          (changes === "No change to combo counts" ? "" : " · " + changes),
      );
      goCell(i);
    }
    function removeAt(i) {
      if (i < 0 || locked.has(i) || hive[i] === "-") return;
      const n = hive.slice();
      n[i] = "-";
      finishEdit(n, i, "Removed " + nameOf(hive[i]) + " from " + label(i));
    }
    function deleteSelection() {
      const slots = [...group].filter((i) => !locked.has(i) && hive[i] !== "-");
      if (!group.size) return removeAt(first);
      if (!slots.length) return;
      const next = hive.slice();
      for (const i of slots) next[i] = "-";
      finishEdit(
        next,
        slots[0],
        "Removed " + slots.length + (slots.length === 1 ? " bee" : " bees"),
      );
    }
    $("bin").setAttribute("aria-keyshortcuts", "Delete");
    $("bin").onclick = () => removeAt(first);
    $("canvas").addEventListener(
      "click",
      (e) => {
        if (showing() < 0) return;
        e.preventDefault();
        e.stopPropagation();
        untrace();
      },
      true,
    );
    function place(v, i) {
      if (locked.has(i)) {
        clear();
        draw(label(i) + " is locked.");
        goCell(i);
        return;
      }
      if (groups.Event.includes(v) && hive.includes(v) && hive[i] !== v) {
        clear();
        draw("Only one " + nameOf(v) + " Bee is allowed.");
        goCell(i);
        return;
      }
      const next = hive.slice();
      next[i] = v;
      finishEdit(
        next,
        i,
        hive[i] === v
          ? "No change"
          : label(i) + " · " + nameOf(v) + " Bee placed",
      );
    }
    let lastTap = null;
    function tapBee(i, e) {
      const now = performance.now();
      const twice =
        first === i &&
        lastTap?.i === i &&
        now - lastTap.time < 420 &&
        Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 16;
      choose(i, twice);
      lastTap = twice ? null : { i, time: now, x: e.clientX, y: e.clientY };
    }
    function choose(i, details = false) {
      if (adding) {
        commitAdd(i);
        return;
      }

      if (showing() >= 0) {
        untrace();
        goCell(i);
        return;
      }
      candidate = null;
      current = i;
      lit = -1;
      if (bee) {
        if (locked.has(i) || hive[i] !== "-") {
          board(tr10("Choose an empty, unlocked slot"));
          return;
        }
        place(bee, i);
        return;
      }
      if (useTool(i)) {
        if (target < 0) goCell(i);
        return;
      }
      clear();
      if (hive[i] === "-") {
        board();
        if (locked.has(i)) return notice8(label(i) + " is locked.");
        picker(i, tr10("Add bee") + " · " + label(i), true);
        results();
        $("findBee").focus({ preventScroll: true });
      } else {
        first = i;
        // A plain selection changes no hive data, combo matches or saved history.
        for (const el of cellsByIndex) {
          setAttr(el, "class", el === cell(i) ? "chosen" : "");
          setAttr(el, "tabindex", el === cell(i) ? "0" : "-1");
        }
        $("cancel").hidden = false;
        decorate();
        if (details) showBee(hive[i], cell(i), i);
      }
    }
    $("board").onclick = (e) => {
      const badge = e.target.closest("[data-equipped]");
      if (badge) return equipment.edit(+badge.dataset.equipped);
      let c = e.target.closest("[data-cell]");
      if (c) choose(+c.dataset.cell);
    };
    document.onkeydown = (e) => {
      if (
        e.target.closest?.("[data-equipped]") &&
        ["Enter", " "].includes(e.key)
      ) {
        e.preventDefault();
        equipment.edit(+e.target.closest("[data-equipped]").dataset.equipped);
        return;
      }
      if (prefDlg.open || news17.open || $("inventoryDialog").open) return;
      if (dlg.open) return;
      if ($("dialog").open) return;
      if (e.key === "Escape" && (pickup || !beeDetail.hidden)) {
        cancelPickup();
        closeBee(true);
        if (group.size || first >= 0) {
          clear();
          board();
        }
        return;
      }
      if (e.key === "Escape" && stock.cancel()) return;
      if (editor && e.key === "Escape") {
        closeStat();
        return;
      }
      if (target >= 0 && e.target.closest("#picker") && e.key !== "Escape")
        return;

      if (e.key === "Escape") {
        if (gesture || group.size || selectMode) {
          e.preventDefault();
          selectMode = "";
          clear();
          board();
          return;
        }
        if (target >= 0) {
          e.preventDefault();
          $("closePicker").click();
          return;
        }
        if (!$("viewOptions").hidden) {
          view(false);
          $("viewMenu").focus();
          return;
        }
        if (tool !== "v") {
          equip("v");
          return;
        }
      }
      if (
        !e.target.matches("input,select,textarea") &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        if (e.key === "?") {
          e.preventDefault();
          openKeybindings();
          return;
        }
        if (e.key.toLowerCase() === "f") {
          $("fit").click();
          return;
        }
        if (e.code === "Space" && !e.target.closest("button")) {
          e.preventDefault();
          space = true;
          boxEl.classList.add("pan");
          return;
        }
        if (!e.repeat && tools.some((t) => t[0] === e.key.toLowerCase())) {
          e.preventDefault();
          equip(e.key.toLowerCase());
          return;
        }
      }

      if (e.key === "Escape" && showing() >= 0) {
        e.preventDefault();
        untrace();
        return;
      }
      if (e.target.matches("input,select,textarea")) return;
      if (
        e.key === "Escape" &&
        first < 0 &&
        !wide &&
        !(mobile.matches && pane) &&
        !document.body.classList.contains("compact")
      ) {
        clear();
        board();
        goCell();
        return;
      }
      if (e.key === "Escape" && first >= 0) {
        clear();
        board();
        goCell();
        return;
      }
      if (e.key === "Escape" && document.body.classList.contains("compact")) {
        $("full").click();
        return;
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        ["z", "y"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        $(e.shiftKey || e.key.toLowerCase() === "y" ? "redo" : "undo").click();
        return;
      }

      if (e.key === "Escape") {
        if (wide || (mobile.matches && pane)) back();
        else {
          clear();
          board();
        }
        return;
      }
      if (e.key === "Delete" && (first >= 0 || group.size)) {
        if (
          e.defaultPrevented ||
          e.isComposing ||
          e.target.isContentEditable ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          e.shiftKey ||
          gesture ||
          pickup ||
          adding ||
          painting ||
          target >= 0 ||
          !beeDetail.hidden ||
          (mobile.matches && pane)
        )
          return;
        e.preventDefault();
        if (!e.repeat) deleteSelection();
        return;
      }
      let i = +e.target.dataset.cell;
      if (!Number.isInteger(i)) return;
      if (e.key === "F2") {
        equip("v");
        choose(i, true);
        return;
      }
      if (["Enter"].includes(e.key)) {
        e.preventDefault();
        choose(i);
      }
      let j =
        i + { ArrowDown: 5, ArrowUp: -5, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (
        j >= 0 &&
        j < 50 &&
        (Math.abs(j - i) === 5 || Math.floor(j / 5) === Math.floor(i / 5))
      ) {
        e.preventDefault();
        cell(i).tabIndex = -1;
        cell(j).tabIndex = 0;
        goCell(j);
      }
    };
    function resetB() {
      advKeys.forEach((k) => {
        if ($(k).tagName === "SELECT") $(k).selectedIndex = 0;
        else $(k).value = "";
      });
      $("highlight6").checked = false;
      fold.clear();
      order = $("bs").value = "rarity";
      bt = "All";
      for (const id of ["query", "rar", "col"]) $(id).value = "";
      catalog();
      $("catalog").scrollTop = 0;
    }
    function resetC(v = "") {
      collapsedGroups.clear();
      extra.clear();
      sort = $("cs").value = "missing";
      if (!v) previous = null;
      untrace();
      ct = "All";
      opened = -1;
      for (const id of ["cq", "size", "kind"]) $(id).value = "";
      $("need").value = v;
      library();
      $("list").scrollTop = 0;
    }
    $("br").onclick = resetB;
    $("cr").onclick = () => resetC();
    for (const id of ["query", "rar", "col"])
      $(id).oninput = () => {
        fold.clear();
        catalog();
        $("catalog").scrollTop = 0;
      };
    for (const id of ["cq", "need", "size", "kind"])
      $(id).oninput = () => {
        collapsedGroups.clear();
        opened = -1;
        library();
        $("list").scrollTop = 0;
      };
    $("bt").onchange = (e) => {
      bt = e.target.value;
      fold.clear();
      catalog();
      $("catalog").scrollTop = 0;
    };
    $("bt").addEventListener("change", () => board());
    $("ct").onchange = (e) => {
      ct = e.target.value;
      collapsedGroups.clear();
      opened = -1;
      library();
      $("list").scrollTop = 0;
    };
    function toggle(s, k) {
      if (s.has(k)) s.delete(k);
      else s.add(k);
    }
    const beeDetail = $("beeDetail"),
      hint = $("beeHint"),
      dragFace = $("catalogDrag");
    let detailButton = null,
      pickup = null;

    function rememberPick(v) {
      if (recent.includes(v)) recent.splice(recent.indexOf(v), 1);
      recent.unshift(v);
      recent.length = Math.min(12, recent.length);
    }
    function closeBee(restore = false) {
      if ($("beeEdit")?.contains(document.activeElement))
        document.activeElement.blur();
      hint.hidden = beeDetail.hidden = true;
      $("gearEdit")?.remove();
      if (restore) detailButton?.focus({ preventScroll: true });
      detailButton = null;
    }
    function dock(el, anchor) {
      const left = $("bees").getBoundingClientRect().right + 8;
      el.style.left = Math.min(left, innerWidth - el.offsetWidth - 8) + "px";
      el.style.top =
        Math.max(8, Math.min(anchor.top, innerHeight - el.offsetHeight - 8)) +
        "px";
    }
    function showBee(v, button, i = -1) {
      lastTap = null;
      closeBee();
      closeStat();
      closePicker();
      detailButton = button;
      const name = nameOf(v);
      const color = colors[rarity(v)],
        bonus = t10(bonuses[abc.indexOf(v)]);
      if (i < 0) {
        $("beeProfile").innerHTML =
          `<h2 id="beeHeading" class="catalogHeading">${tr10("Bee details")}</h2>
          <div class="catalogPortrait" style="--tone:${color}">${svgFace(v)}
          <div><b>${name} Bee</b><div>${tone(v)} · ${rarity(v)}</div></div></div>
          <div class="catalogBonus"><span>${tr10("Gifted hive bonus")}</span>${bonus}</div>`;
      } else {
        editProfile(i, v, color, bonus);
      }
      openProfile(button);
    }
    function editProfile(i, v, color, bonus) {
      const t = traits[i],
        r = activeAt(i),
        lockedBee = locked.has(i);
      $("beeProfile").innerHTML =
        `<h2 id="beeHeading" style="color:${color}">${nameOf(v)} Bee</h2>
        <form id="beeEdit">
          <fieldset ${lockedBee ? "disabled" : ""}>
            <div class="profileHead">${svgFace(v)}<div>
              <b style="color:${color}">${rarity(v)}</b><span>${tone(v)}</span>
              ${levelInput(t)}
              <span>ID · ${label(i)} ${lockedBee ? tr10("Locked") : ""}</span>
            </div></div>
            <div class="traitRow">
              <label class="giftToggle" title="${tr10("Gifted")}"><input type="checkbox" aria-label="${tr10("Gifted")}" data-field="gifted" ${t.gifted ? "checked" : ""}>${favoriteIcon}</label>
              ${mutInput(t)}
            </div>
          </fieldset>
          ${t.beequip ? '<button id="memberGear" type="button">Beequip · ' + esc(t.beequip.name) + "</button>" : ""}
          ${r ? '<button id="memberCombo" type="button">' + esc(r.title) + " ↗</button>" : ""}
        </form>
        <div class="giftBonus"><b>★ ${tr10("Gifted Hive Bonus")}</b><div>${bonus}</div></div>`;
      if (t.beequip) $("memberGear").onclick = () => equipment.edit(i);
      if (r) $("memberCombo").onclick = () => showCombo(r, cell(i));
      const form = $("beeEdit");
      const field = (k) => form.querySelector('[data-field="' + k + '"]');
      field("level").required = true;
      field("amount").required = true;
      field("amount").title = tr10("Mutation value");
      field("mutation").onchange = (e) => {
        const m = e.target.value,
          a = field("amount");
        e.target.style.color = mutationColors[m] || "";
        a.parentElement.hidden = !m;
        a.parentElement.firstChild.textContent = tr10(
          m.endsWith("%") ? "Boost %" : "Boost",
        );
        a.value = m ? a.valueAsNumber || 1 : 0;
      };
      form.onkeydown = (e) => {
        if (e.key === "Enter" && e.target.type === "number") {
          e.preventDefault();
          e.target.blur();
        }
      };
      form.onsubmit = (e) => e.preventDefault();
      form.onchange = (e) => {
        if (traits[i].id !== t.id || locked.has(i)) return;
        if (!e.target.validity.valid) {
          e.target.value = traits[i][e.target.dataset.field];
          return;
        }
        updateBee(i, {
          level: field("level").valueAsNumber,
          gifted: field("gifted").checked,
          mutation: field("mutation").value,
          amount: field("amount").valueAsNumber,
        });
        if (!traits[i].beequip) $("memberGear")?.remove();
        if (!activeAt(i)) $("memberCombo")?.remove();
      };
    }
    function requirements(r) {
      return [
        tr10("Gifted") +
          " · " +
          (r.gift ? [...new Set(r.gift)].map(nameOf).join(", ") : tr10("None")),
        tr10("Mutation") +
          " · " +
          mutationRequirement(r) +
          (r.mut ? " (" + tr10("All required bees") + ")" : ""),
      ];
    }
    function showCombo(r, button) {
      closeBee();
      closeStat();
      closePicker();
      const [g, m] = requirements(r);
      $("beeProfile").innerHTML = `<h2 id="beeHeading">${esc(r.title)}</h2>
        <div class="comboPortrait">${r.icon}</div>
        <div class="profileRate">${esc(r.sourceId)} · ${tr10("Level")} ${r.level}</div>
        <h3>${tr10("Required bees")}</h3>
        <div class="requiredBees">${Object.entries(r.req)
          .map(
            ([code, n]) =>
              "<div>" +
              svgFace(code) +
              esc(nameOf(code)) +
              " Bee × " +
              n +
              "</div>",
          )
          .join("")}</div>
        <div class="profileRate">${esc(g)}</div><div class="profileRate">${esc(m)}</div>
        <div class="giftBonus"><b>${tr10("Hive bonus")}</b><div>${t10(r.effect)}</div></div>
        <div class="profileRate">${tr10("Reward")} · ${r.reward.amount} × ${esc(r.reward.type.replace(/([a-z])([A-Z])/g, "$1 $2"))}</div>
        ${r.hits.length ? "<p>" + tr10("Active") + " · " + slotNames10(r.hits[0]) + "</p>" : ""}`;
      openProfile(button);
    }
    function openProfile(button) {
      detailButton = button;
      $("closeBee").setAttribute("aria-label", tr10("Close details"));
      beeDetail.hidden = false;
      beeDetail.scrollTop = 0;
      if (!mobile.matches) {
        const rect = button.getBoundingClientRect();
        dock(beeDetail, rect);
        if (button.closest("#board")) {
          const x =
            rect.right + 8 + beeDetail.offsetWidth <= innerWidth
              ? rect.right + 8
              : rect.left - 8 - beeDetail.offsetWidth;
          beeDetail.style.left = Math.max(8, x) + "px";
        }
      } else {
        beeDetail.removeAttribute("style");
        fitMobileProfile();
      }
      $("closeBee").focus({ preventScroll: true });
    }
    $("closeBee").onclick = () => closeBee(true);
    // A keyboard can resize the layout viewport or just the visual viewport.
    function fitMobileProfile() {
      const vp = window.visualViewport;
      if (beeDetail.hidden || !mobile.matches || !vp) return;
      beeDetail.style.bottom =
        Math.max(0, innerHeight - vp.height - vp.offsetTop) + "px";
      beeDetail.style.maxHeight =
        Math.min(innerHeight * 0.84, vp.height - 8) + "px";
    }
    window.addEventListener("resize", () => {
      if (mobile.matches) fitMobileProfile();
      else closeBee();
    });
    mobile.addEventListener("change", () => closeBee());
    window.visualViewport?.addEventListener("resize", fitMobileProfile);
    window.visualViewport?.addEventListener("scroll", fitMobileProfile);
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (!beeDetail.contains(e.target)) closeBee();
      },
      true,
    );
    $("catalog").addEventListener("pointerover", (e) => {
      const b = e.target.closest("[data-bee]");
      if (
        !b ||
        e.pointerType !== "mouse" ||
        !matchMedia("(hover: hover) and (pointer: fine)").matches ||
        !beeDetail.hidden ||
        pickup
      )
        return;
      const v = b.dataset.bee;
      hint.innerHTML = `<b style="color:${colors[rarity(v)]}">${nameOf(v)} Bee</b><div>${tone(v)} · ${rarity(v)}</div><p>${t10(bonuses[abc.indexOf(v)])}</p>`;
      hint.hidden = false;
      dock(hint, b.getBoundingClientRect());
    });
    $("catalog").onpointerout = () => {
      hint.hidden = true;
    };
    $("catalog").addEventListener("scroll", () => {
      hint.hidden = true;
    });

    const gearCatalog = beequipCatalog({
      favoriteIcon,
      colors,
      faceFor: (name) => {
        const code = abc[bees.indexOf(name.replace(/ Bee$/, ""))];
        if (!code) return esc(name);
        return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="5" fill="${colors[rarity(code)]}"/><use href="#face${code}"/></svg>`;
      },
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
    });
    const stock = inventoryView({
      $,
      esc,
      icon,
      tr: tr10,
      nameOf,
      svgFace,
      recipes,
      label,
      snapshot,
      fresh,
      newId: newBeeId,
      commit: commitInventory,
    });
    const equipment = equipmentView({
      $,
      esc,
      cell,
      describe: describeBee,
      snapshot,
      gearCatalog,
      openProfile,
      closeBee,
      closeStat,
      closePicker,
      commitInventory,
    });
    function commitInventory(next, action) {
      remember();
      next.traits = checkRoster(next.h, next.traits, (gear) => {
        next.inventory = [...next.inventory, gear];
      });
      restore(next);
      clear();
      opened = -1;
      inventoryAction = action;
      try {
        draw(action);
      } finally {
        inventoryAction = null;
      }
    }
    // Touch keeps native scrolling until the hold wins. Track the contact on
    // window because collapsing the sheet hides its original event target.
    function pickupButton(e) {
      if (e.target.closest(".recipe") && !e.target.closest("button"))
        return e.target.closest(".recipe").querySelector(".comboOpen");
      return e.target.closest(
        "[data-bee],[data-stored],[data-recipe],[data-template]",
      );
    }
    const withoutGear = (items, t) =>
      t.beequip ? [...items, t.beequip] : items;
    function startPickup(b, p, touch) {
      cancelPickup();
      const item = b.dataset.stored && stock.pickup(b.dataset.stored);
      if (b.dataset.stored && !item) return;
      const template = gearCatalog.byId.get(b.dataset.template);
      pickup = {
        item: template
          ? {
              kind: "beequips",
              id: newBeeId(),
              name: template.name,
              potential: 0,
              wax: "",
              stats: [],
            }
          : item,
        v: b.dataset.bee,
        r: recipes[b.dataset.recipe],
        x: p.clientX,
        y: p.clientY,
        touch,
        id: touch ? p.identifier : p.pointerId,
      };
      if (touch) pickup.timer = setTimeout(() => lift(p), 250);
      else if (item)
        pickup.timer = setTimeout(() => {
          cancelPickup();
          stock.hold(item.id);
        }, 450);
    }
    function lift(p) {
      closeBee();
      clearTimeout(pickup.timer);
      pickup.active = true;
      dragFace.innerHTML = pickup.item
        ? stock.art(pickup.item)
        : (pickup.r?.icon ?? svgFace(pickup.v));
      dragFace.classList.toggle("gearIcon", pickup.item?.kind === "beequips");
      dragFace.hidden = false;
      if (pickup.r) pickup.plans = comboPlans(pickup.r, true);
      if (wide) back();
      else if (mobile.matches) panel("");
      if (pickup.item?.kind === "beequips") equipment.highlight(pickup);
      movePickup(p);
    }
    function movePickup(p) {
      if (!pickup.active) {
        if (Math.hypot(p.clientX - pickup.x, p.clientY - pickup.y) < 7) return;
        if (pickup.touch) cancelPickup();
        else lift(p);
        return;
      }
      dragFace.style.left = p.clientX + "px";
      dragFace.style.top = p.clientY + "px";
      const i = targetAt(p);
      const target = Number.isInteger(i) ? cell(i) : null;
      if (pickup.targets) equipment.hover(pickup, p, i);
      if (pickup.target === target) return;
      pickup.target?.classList.remove("dropHere", "dropBlocked");
      $("singleGhost")?.remove();
      levelLayer();
      pickup.target = target;
      if (!pickup.target) return;
      if (pickup.targets) {
        target.classList.add(
          pickup.targets[i].reason ? "dropBlocked" : "dropHere",
        );
        return;
      }
      const next = pickupFrame(pickup, i);
      pickup.target.classList.add(next ? "dropHere" : "dropBlocked");
      if (next)
        ghost(
          next.h,
          next.traits,
          next.h.flatMap((v, j) =>
            next.traits[j] !== traits[j] || v !== hive[j] ? [j] : [],
          ),
        );
    }
    function cancelPickup() {
      if (!pickup) return;
      clearTimeout(pickup.timer);
      pickup.target?.classList.remove("dropHere", "dropBlocked");
      if (pickup.targets) equipment.reset();
      if (pickup.active) {
        $("singleGhost")?.remove();
        levelLayer();
      }
      pickup = null;
      dragFace.hidden = true;
    }
    function pickupFrame({ item, r, plans, v }, i) {
      if (!Number.isInteger(i) || locked.has(i)) return;
      const frame = snapshot();
      if (item?.kind === "beequips")
        return equipItem(frame, item, i, describeBee);
      if (item) {
        const target = placement(frame, item, i, recipes, groups.Event);
        return target ? withdraw(frame, item, target) : null;
      }
      if (r) {
        const plan = bestPlan(plans, i);
        return plan ? plannedFrame(plan, donorsFor(plan)) : null;
      }
      if (groups.Event.includes(v) && hive.includes(v) && hive[i] !== v) return;
      const next =
        hive[i] === "-"
          ? frame
          : deposit(
              frame,
              {
                item: { kind: "bees", code: hive[i], ...traits[i] },
                slots: [i],
              },
              fresh,
              newBeeId,
            );
      next.h[i] = v;
      next.traits[i] = fresh();
      return next;
    }
    function dropPickup(p) {
      const drag = pickup;
      cancelPickup();
      if (!drag.active) return;
      const i = targetAt(p);
      if (!Number.isInteger(i)) return;
      if (drag.targets) {
        const why = gearTarget(snapshot(), drag.item, i, describeBee).reason;
        if (why) return notice8(why);
      }
      if (drag.r && !drag.item) {
        const plan = bestPlan(drag.plans, i);
        if (!plan)
          return notice8(
            locked.has(i)
              ? label(i) + " is locked."
              : tr10("No free placement here."),
          );
        chooseReuse(plan, (choice) =>
          commitInventory(
            plannedFrame(choice, donorsFor(choice)),
            "Placed " + choice.r.title,
          ),
        );
        return;
      }
      const next = pickupFrame(drag, i);
      if (!next) {
        if (locked.has(i)) return notice8(label(i) + " is locked.");
        return notice8(
          tr10(
            drag.r
              ? "No free placement here."
              : "Needs empty, unlocked slots and unique event bees.",
          ),
        );
      }
      if (drag.targets) {
        const old = traits[i].beequip;
        const message =
          "Equipped " +
          drag.item.name +
          (old
            ? ". " + old.name + " moved to Inventory."
            : ". Click its icon to edit.");
        commitInventory(next, message);
        notice8(message);
        return;
      }
      if (drag.v) rememberPick(drag.v);
      commitInventory(
        next,
        drag.item ? "Return to hive" : "Placed " + nameOf(drag.v) + " Bee",
      );
    }
    window.addEventListener("pointermove", (e) => {
      if (pickup && !pickup.touch && e.pointerId === pickup.id) movePickup(e);
    });
    window.addEventListener("pointerup", (e) => {
      if (!pickup || pickup.touch || e.pointerId !== pickup.id) return;
      if (pickup.active) {
        const suppress = (click) => {
          click.stopImmediatePropagation();
          click.preventDefault();
        };
        window.addEventListener("click", suppress, {
          capture: true,
          once: true,
        });
        setTimeout(
          () => window.removeEventListener("click", suppress, true),
          0,
        );
      }
      dropPickup(e);
    });
    window.addEventListener("pointercancel", (e) => {
      if (pickup && !pickup.touch && pickup.id === e.pointerId) cancelPickup();
    });
    window.addEventListener("blur", cancelPickup);
    for (const resultsEl of [
      $("catalog"),
      $("stored"),
      $("list"),
      $("equipList"),
    ]) {
      resultsEl.addEventListener("pointerdown", (e) => {
        const b = pickupButton(e);
        if (b && e.pointerType !== "touch" && e.button === 0)
          startPickup(b, e, false);
      });
      resultsEl.addEventListener("contextmenu", (e) => {
        if (pickupButton(e)) e.preventDefault();
      });
      resultsEl.addEventListener(
        "touchstart",
        (e) => {
          const b = pickupButton(e);
          if (b && e.touches.length === 1) startPickup(b, e.touches[0], true);
        },
        { passive: true },
      );

      resultsEl.addEventListener(
        "touchmove",
        (e) => {
          if (!pickup?.touch) return;
          if (pickup.active && e.cancelable) e.preventDefault();
          movePickup(e.touches[0]);
        },
        { passive: false },
      );
      resultsEl.addEventListener("touchend", (e) => {
        if (!pickup?.touch) return;
        if (pickup.active && e.cancelable) e.preventDefault();
        dropPickup(e.changedTouches[0]);
      });
      resultsEl.addEventListener("touchcancel", cancelPickup);
    }
    window.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 1) cancelPickup();
      },
      { passive: true },
    );
    $("catalog").onclick = (e) => {
      let c = e.target.closest("button");
      if (!c) return;
      const { star, bee: v } = c.dataset;
      if (c.dataset.fold) {
        toggle(fold, c.dataset.fold);
        catalog();
        $("catalog")
          .querySelector('[data-fold="' + c.dataset.fold + '"]')
          .focus();
        return;
      }

      if (star) {
        toggle(fav, star);
        catalog();
        $("catalog").querySelector(`[data-star="${star}"]`)?.focus();
        return;
      }
      if (!v) return resetB();
      if (tool === "i") {
        sample(v, fresh());
      } else showBee(v, c);
    };
    $("list").onpointerover = (e) => {
      const el = e.target.closest(".recipe");
      if (
        !el ||
        e.pointerType !== "mouse" ||
        !matchMedia("(hover:hover) and (pointer:fine)").matches ||
        pickup ||
        !beeDetail.hidden
      )
        return;
      const r = recipes[el.dataset.combo];
      hint.innerHTML = `<b>${esc(r.title)}</b><div>${esc(r.names)}</div>${requirements(
        r,
      )
        .map((t) => "<div>" + esc(t) + "</div>")
        .join("")}<div>${tr10("Hive bonus")} · ${t10(r.effect)}</div>`;
      hint.hidden = false;
      dock(hint, el.getBoundingClientRect());
    };
    $("list").onpointerout = $("list").onscroll = () => {
      hint.hidden = true;
    };
    $("list").onclick = (e) => {
      const card = e.target.closest(".recipe");
      if (
        card &&
        (!e.target.closest("button") || e.target.closest(".comboOpen"))
      ) {
        showCombo(
          recipes[card.dataset.combo],
          card.querySelector(".comboOpen"),
        );
        return;
      }
      let c = e.target.closest("button");
      if (!c) return;
      if (c.dataset.op) return;
      if (c.dataset.group !== undefined) {
        const g = +c.dataset.group;
        toggle(collapsedGroups, g);
        if (opened >= 0 && recipes[opened].state === g) opened = -1;
        if (
          (lit >= 0 && recipes[lit].state === g) ||
          candidate?.recipe.state === g
        )
          untrace();
        library();
        $("list")
          .querySelector('[data-group="' + g + '"]')
          .focus({ preventScroll: true });
        return;
      }
      let { star, view, shape } = c.dataset;

      if (
        (shape !== undefined || view !== undefined) &&
        Number(shape ?? view) === showing()
      ) {
        untrace();
        return;
      }
      if (shape !== undefined) {
        const recipe = recipes[+shape];
        const score = (p) =>
          p.filter((i, k) => hive[i] === recipe.cells[k][0]).length;
        const cells =
          recipe.need?.p ||
          recipe.paths
            .filter((p) =>
              p.every(
                (i, k) => !locked.has(i) || hive[i] === recipe.cells[k][0],
              ),
            )
            .sort((a, b) => score(b) - score(a))[0];
        if (!cells) {
          let card = c.closest(".recipe");
          if (!card.querySelector(".noFit"))
            card.insertAdjacentHTML(
              "beforeend",
              '<div role="status" class="noFit">No shape fits the locked slots.</div>',
            );
          return;
        }
        clear();
        candidate = { recipe, cells };
        startView(recipe.i, true);
        return;
      }

      if (star !== undefined) {
        toggle(saved, +star);
        if (prefs.favOnly) board();
        if (ct !== "Favorites") {
          cardMarkup.delete(card);
          c.setAttribute("aria-pressed", saved.has(+star));
          return;
        }
        library();
        $("list").querySelector(`[data-star="${star}"]`)?.focus();
        return;
      }
      if (view !== undefined) {
        clear();
        lit = +view;
        startView(lit, false);
        return;
      }
      return resetC();
    };
    $("cancel").onclick = () => {
      clear();
      board();
      goCell();
    };
    $("undo").onclick = () => step(hist, later, "Previous hive restored.");
    $("redo").onclick = () => step(later, hist, "Edit restored.");
    $("reset").onclick = () =>
      promptBox(
        "Reset this hive?",
        "Restore five gifted level 17 Basic Bees with +1% Ability Rate in A1–E1. All other slots and locks will be cleared. You can undo this reset.",
        [
          [
            "Reset hive",
            () => {
              remember();
              restore({ ...unpack(starterHive()), inventory });
              clear();
              opened = -1;
              draw(tr10("Hive reset. Undo to recover your edits."));
              goCell();
            },
          ],
        ],
      );
    $("outlines").onclick = () => {
      overlays = !overlays;
      board();
    };
    $("pick").onclick = () => panel(pane === "bees" ? "" : "bees");
    $("trace").onclick = () => panel(pane === "links" ? "" : "links");
    $("hide").onclick = () => panel("");
    $("expand").onclick = () => {
      const anchor = [...$("list").children].find(
        (el) =>
          el.getBoundingClientRect().bottom >
          $("list").getBoundingClientRect().top,
      );
      const start = $("list").scrollTop < 90;
      wide = !wide;
      panel("bees");
      if (start) $("list").scrollTop = 0;
      else anchor?.scrollIntoView({ block: "start" });
    };
    document.querySelectorAll("[data-back]").forEach((b) => (b.onclick = back));
    mobile.onchange = () => {
      closePicker();
      wide = false;
      focus = mobile.matches;
      panel(mobile.matches ? "" : "links");
    };
    const add = (id, html, where = "beforeend") =>
      $(id).insertAdjacentHTML(where, html);
    const keyStore = "bsscomb.workspace.06",
      uid = () => crypto.randomUUID?.() || Date.now() + "-" + Math.random(),
      stamp = () => new Date().toISOString(),
      date = (s) =>
        new Date(s).toLocaleString(cfg.lang === "English" ? "en-GB" : "uk-UA", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
    const dlg = document.createElement("dialog");
    dlg.id = "studio";
    dlg.setAttribute("aria-labelledby", "stTitle");
    document.body.append(dlg);
    const btn = (op, title, more = "") =>
        '<button type="button" data-op="' +
        op +
        '" ' +
        more +
        ">" +
        esc(title) +
        "</button>",
      line = (a, b) =>
        '<div class="pair6"><span>' +
        esc(a) +
        "</span><b>" +
        esc(b) +
        "</b></div>";
    function modal(title, html, large = false) {
      dlg.classList.toggle("large", large);
      dlg.innerHTML =
        '<div class="stHead"><h2 id="stTitle">' +
        esc(title) +
        "</h2>" +
        btn("close", "×", 'aria-label="Close"') +
        '</div><div id="stBody">' +
        html +
        "</div>";
      if (!dlg.open) dlg.showModal();
      $("stBody").scrollTop = 0;
    }
    dlg.onclick = (e) => {
      if (
        e.target === dlg &&
        e.clientX != null &&
        !e.target.querySelector(":hover")
      ) {
        const r = dlg.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          dlg.close();
      }
    };
    let ws = { docs: [], active: "", snaps: [], ui: {}, keys: {}, closed: [] },
      ready = false,
      lastState = "",
      painting = null,
      analysisOn = false,
      readError = false;
    const doc = () => ws.docs.find((d) => d.id === ws.active);
    const pack = (s) => ({
      h: s.h,
      inventory: s.inventory ?? [],
      traits: s.traits.map((t, i) =>
        s.h[i] === "-" ? { ...t, id: undefined } : t,
      ),
      l: s.l,
      kept: s.kept || [],
      p: s.preferred
        ? [s.preferred.r.i, s.preferred.r.paths.indexOf(s.preferred.p)]
        : null,
    });
    function unpack(x) {
      const valid = (i) => Number.isInteger(i) && i >= 0 && i < 50;
      if (
        !Array.isArray(x.h) ||
        x.h.length !== 50 ||
        x.h.some(
          (c) =>
            typeof c !== "string" || c.length !== 1 || !("-" + abc).includes(c),
        ) ||
        [...groups.Event].some((c) => x.h.filter((v) => v === c).length > 1)
      )
        throw Error("Expected 50 valid slots and unique event bees.");
      const roster = readRoster(
        { ...x, traits: x.traits ?? x.h.map(fresh) },
        abc,
        recipes,
        newBeeId,
      );
      const l = x.l ?? [];
      if (!Array.isArray(l) || !l.every(valid)) throw Error("Invalid locks.");
      let preferred = null;
      if (x.p) {
        let [a, b] = x.p,
          r = recipes[a];
        if (!Number.isInteger(a) || !Number.isInteger(b) || !r?.paths[b])
          throw Error("Invalid combo.");
        preferred = { r, p: r.paths[b] };
      }
      const kept = Array.isArray(x.kept)
        ? x.kept
            .slice(0, recipes.length)
            .filter(
              (t) =>
                Array.isArray(t) &&
                t.length === 2 &&
                t.every(Number.isInteger) &&
                recipes[t[0]]?.paths[t[1]],
            )
        : [];
      return {
        kept,
        h: x.h.slice(),
        ...roster,
        l,
        preferred,
      };
    }
    // Undo frames are immutable. Reuse their packed representation across saves.
    const packedHistory = new WeakMap();
    function packHistory(frame) {
      if (!packedHistory.has(frame)) packedHistory.set(frame, pack(frame));
      return packedHistory.get(frame);
    }
    function storeAll() {
      if (!ready) return;
      $("saveState").dataset.autosave = cfg.autosave ? "on" : "off";
      $("saveState").dataset.saved = "false";
      if (!cfg.autosave) {
        $("saveState").textContent = tr10("Autosave off");
        return;
      }
      if (doc() && lastState) {
        doc().history = hist.slice(-30).map(packHistory);
        doc().redo = later.slice(-30).map(packHistory);
      }
      ws.favs = [...fav];
      ws.gearFavorites = [...gearCatalog.favorites];
      ws.saved = [...saved];
      ws.prefs = prefs;
      ws.brush = brush;
      try {
        if (readError) throw Error();
        store.setItem(keyStore, JSON.stringify(ws));
        $("saveState").dataset.saved = String(!store.saving);
        $("saveState").textContent = store.saving ? "Saving…" : "Saved locally";
      } catch {
        $("saveState").dataset.failed = "true";
        $("saveState").textContent = "Unsaved · Export JSON";
        $("saveState").style.color = "#ffb397";
      }
    }
    let inventoryAction;
    function record() {
      if (!ready || painting) return;
      const d = doc(),
        s = pack(snapshot()),
        str = JSON.stringify(s);
      if (str !== lastState) {
        const prev = d.state,
          delta = s.h
            .map((v, i) =>
              v !== prev.h[i] ||
              JSON.stringify(s.traits[i]) !== JSON.stringify(prev.traits[i]) ||
              s.l.includes(i) !== prev.l.includes(i)
                ? i
                : -1,
            )
            .filter((i) => i >= 0);
        const i = delta[0],
          t = s.traits[i],
          old = prev.traits[i];
        let title =
          i == null
            ? "Combo priority"
            : prev.h[i] !== s.h[i]
              ? "Edit hive"
              : prev.l.includes(i) !== s.l.includes(i)
                ? "Lock change"
                : t.gifted !== old.gifted
                  ? t.gifted
                    ? "Gift"
                    : "Ungift"
                  : t.level !== old.level
                    ? "Set level " + t.level
                    : "Mutation";
        title += delta.length
          ? " · " +
            (delta.length === 1
              ? label(i) + " " + nameOf(s.h[i])
              : delta.length + " slots")
          : "";
        d.state = s;
        d.log.unshift({
          title: inventoryAction || title,
          time: stamp(),
          state: s,
        });
        d.log.length = Math.min(cfg.limit, d.log.length);
        lastState = str;
        storeAll();
      }
    }
    function create(name, state, open = true) {
      const s = pack(unpack(state)),
        d = {
          id: uid(),
          name: String(name || "Untitled hive").slice(0, 60),
          state: s,
          log: [{ title: "Initial hive", state: s, time: stamp() }],
        };
      ws.docs.push(d);
      if (open) activate(d.id);
      return d;
    }
    function activate(id) {
      if (ready && lastState && doc()) stash8();
      if (ready && lastState && doc()) {
        doc().history = hist.slice(-30).map(packHistory);
        doc().redo = later.slice(-30).map(packHistory);
      }
      ws.active = id;
      const d = doc();
      if (!d) return;
      restore(unpack(d.state));
      hist.splice(0, hist.length, ...(d.history || []).map(unpack));
      later.splice(0, later.length, ...(d.redo || []).map(unpack));
      if (!hist.length && !d.history)
        hist.push(
          ...d.log
            .slice(1)
            .reverse()
            .map((x) => unpack(x.state)),
        );
      // Preserve property order so opening another tab cannot manufacture a revision.
      d.state = pack(snapshot());
      lastState = JSON.stringify(d.state);
      hiveTitle = d.name;
      titleMode(false);
      clear();
      tool = cfg.defaultTool;
      renderStrip();
      current = 0;
      renderTabs();
      draw();
      $("fit").click();
      projectView8();
      storeAll();
    }
    function renderTabs() {
      $("tabList").innerHTML = ws.docs
        .map(
          (d) =>
            '<div class="doc6" draggable="true" data-doc="' +
            d.id +
            '">' +
            btn("switch", d.name, 'aria-pressed="' + (d === doc()) + '"') +
            btn("closeDoc", "×", 'aria-label="Close ' + esc(d.name) + '"') +
            "</div>",
        )
        .join("");
      $("tabList")
        .querySelector("[aria-pressed=true]")
        ?.closest(".doc6")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    function closeDoc(id) {
      let i = ws.docs.findIndex((d) => d.id === id),
        d = ws.docs[i];
      if (!d) return;
      ws.closed.unshift(d);
      ws.closed.length = Math.min(10, ws.closed.length);
      ws.docs.splice(i, 1);
      if (!ws.docs.length) create("New hive", blank());
      else if (ws.active === id)
        activate(ws.docs[Math.min(i, ws.docs.length - 1)].id);
      else renderTabs();
      storeAll();
    }
    const blank = () => ({ h: Array(50).fill("-") });
    function restoreState(x) {
      remember();
      restore(unpack(x));
      clear();
      draw("Restored · Undo is available");
      dlg.close();
    }
    function historyPage() {
      modal(
        "History · " + hiveTitle,
        "<p>Latest " +
          cfg.limit +
          " states · Restoring keeps the current state in history.</p>" +
          doc()
            .log.map(
              (x, i) =>
                '<div class="entry6"><div><b>' +
                esc(x.title) +
                "</b><small>" +
                date(x.time) +
                "</small></div>" +
                btn("clone:" + i, "Duplicate") +
                (i
                  ? btn("restore:" + i, "Restore")
                  : "<small>Current</small>") +
                "</div>",
            )
            .join(""),
      );
    }
    function manager() {
      modal(
        "Hive workspace",
        '<div class="actions6">' +
          btn("new", "New hive") +
          btn("copy", "Duplicate") +
          btn("rename", "Rename") +
          btn("snapshot", "Save snapshot", 'class="gold6"') +
          btn("history", "History") +
          btn("compare", "Compare") +
          btn("save8", "Save .bssc") +
          btn("open8", "Open file") +
          btn("img8", "Export image") +
          btn("export", "Export JSON") +
          btn("import", "Import JSON") +
          btn("settings", "Settings") +
          (ws.docs.length > 1
            ? btn(
                "moveLeft",
                "← Move tab",
                "" + (doc() === ws.docs[0] ? "disabled" : ""),
              ) +
              btn(
                "moveRight",
                "Move tab →",
                doc() === ws.docs.at(-1) ? "disabled" : "",
              )
            : "") +
          '</div><p id="saveInfo">' +
          esc($("saveState").textContent) +
          ' · This browser only. Export a JSON backup before switching devices or files.</p><input type="file" accept=".json,application/json" hidden id="upload6"><h3>Snapshots & presets</h3><div class="actions6"><input id="find6" placeholder="Search name, folder or tags" aria-label="Search presets"><select aria-label="Folder" id="folder6"><option value="">All folders</option>' +
          [...new Set(sources().map((s) => s.folder))]
            .map((s) => "<option>" + esc(s) + "</option>")
            .join("") +
          "</select>" +
          btn(
            "fav6",
            "★",
            'id="fav6" aria-label="Favorites only" aria-pressed="false"',
          ) +
          '</div><div id="presets6"></div><h3>Recently closed</h3>' +
          (ws.closed
            .map(
              (d, i) =>
                '<div class="entry6"><div>' +
                esc(d.name) +
                "</div>" +
                btn("recover:" + i, "Reopen") +
                "</div>",
            )
            .join("") || "<p>No closed tabs.</p>"),
      );
      $("upload6").onchange = (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        return read8(file);
      };
      $("find6").oninput = $("folder6").onchange = listPresets;
      listPresets();
    }
    const presets = [
      {
        name: "Starter hive",
        state: starterHive(),
        folder: "Starter",
        desc: "Five gifted Basic Bees with +1% Ability Rate",
        tags: "basic",
      },
      {
        name: "Mixed showcase",
        state: { h: [...abc, "B", "C", "D", "E"] },
        folder: "Starter",
        desc: "Every species for testing",
        tags: "mixed",
      },
    ];
    function sources() {
      return [...ws.snaps, ...presets];
    }
    function listPresets() {
      $("presets6").innerHTML =
        sources()
          .map((s, i) => {
            const liked =
              s.fav || (ws["star" + s.name] && s.folder === "Starter");
            if (
              ($("folder6").value && $("folder6").value !== s.folder) ||
              ($("fav6").ariaPressed === "true" && !liked) ||
              ![
                s.name,
                s.tags,
                s.desc,
                s.folder,
                ...(i >= ws.snaps.length ? [tr10(s.name), tr10(s.desc)] : []),
              ]
                .join(" ")
                .toLowerCase()
                .includes($("find6").value.toLowerCase())
            )
              return "";
            return (
              '<div class="entry6">' +
              btn(
                "star:" + i,
                liked ? "★" : "☆",
                'aria-label="Favorite preset"',
              ) +
              "<div><b>" +
              esc(i < ws.snaps.length ? s.name : tr10(s.name)) +
              "</b><small>" +
              esc(
                [s.folder, s.tags, s.desc, s.time && date(s.time)]
                  .filter(Boolean)
                  .join(" · "),
              ) +
              "</small></div>" +
              btn("open:" + i, "Open") +
              (i < ws.snaps.length ? btn("edit:" + i, "Edit") : "") +
              "</div>"
            );
          })
          .join("") || "<p>No matching presets.</p>";
    }
    function snapshotForm(i) {
      const s = ws.snaps[i] || { name: hiveTitle, folder: "Snapshots" };
      modal(
        "Save preset",
        '<form id="snap6">' +
          ["name", "folder", "tags", "desc"]
            .map(
              (k, j) =>
                "<label>" +
                ["Name", "Folder", "Tags", "Description"][j] +
                '<input name="' +
                k +
                '" value="' +
                esc(s[k] || "") +
                '" maxlength="120" ' +
                (j === 0 ? "required" : "") +
                "></label>",
            )
            .join("") +
          '<button class="gold6">Save</button></form>',
      );
      $("snap6").onsubmit = (e) => {
        e.preventDefault();
        Object.assign(s, Object.fromEntries(new FormData(e.target)));
        s.name = s.name?.trim().slice(0, 120) || "Snapshot";
        s.folder = s.folder || "Snapshots";
        if (!s.state) {
          s.owner = ws.active;
          s.state = pack(snapshot());
          s.time = stamp();
          ws.snaps.unshift(s);
        }
        storeAll();
        manager();
      };
    }

    const providers = {
      "Baby Love": "iN",
      Melody: "K",
      Focus: "EIK",
      Haste: "XLhs",
      "Token Link": "bfhK",
      "Blue Boost": "DHJNd",
      "Red Boost": "Ygm",
      Rage: "fn",
      "Blue Bomb": "CGMdLU",
      "Buzz Bomb": "VIbalO",
      "Red Bomb": "Zck",
      "Pollen Mark": "jo",
      "Honey Mark": "j",
      "Summon Frog": "N",
      "Inflate Balloons": "M",
    };
    const rows = (obj) =>
      Object.entries(obj)
        .map(([k, v]) => line(k, v))
        .join("");
    function stats(s) {
      const vs = s.h.filter((v) => v !== "-"),
        ts = s.traits.filter((_, i) => s.h[i] !== "-"),
        g = [...new Set(s.h.filter((v, i) => v !== "-" && s.traits[i].gifted))],
        hits = resolvePatterns(
          s.h,
          s.preferred || null,
          s.traits,
          s.kept || [],
        ).hits,
        active = recipes.filter((r) => hits[r.i].length);
      return {
        vs,
        ts,
        g,
        active,
        hits,
        kpi: {
          Bees: vs.length,
          "Avg level": (
            ts.reduce((n, t) => n + t.level, 0) / (ts.length || 1)
          ).toFixed(1),
          Gifted: ts.filter((t) => t.gifted).length,
          Mutated: ts.filter((t) => t.mutation).length,
          Species: new Set(vs).size,
          Combos: active.length,
        },
      };
    }
    function analysis() {
      if (!analysisOn) return;
      let { vs, ts, g, active, kpi } = stats(snapshot());
      const tile = (name, body) =>
        "<article><h3>" + name + "</h3>" + body + "</article>";
      $("analysis6").innerHTML =
        '<div class="metrics">' +
        Object.entries(kpi)
          .map(
            ([k, v]) => "<div><b>" + v + "</b><small>" + k + "</small></div>",
          )
          .join("") +
        '</div><div class="tiles6">' +
        tile(
          "Hive bonuses",
          "<small>One per gifted species · reference values</small>" +
            (g.map((v) => line(nameOf(v), bonuses[abc.indexOf(v)])).join("") ||
              "<p>Gift a bee to see its hive bonus.</p>"),
        ) +
        tile(
          "Combo bonuses",
          "<small>Active patterns · archive values</small>" +
            (active.map((r) => line(r.title, r.effect)).join("") ||
              "<p>No active patterns</p>"),
        ) +
        (cfg.mode === "Planning"
          ? tile(
              tr10("Planned combos"),
              recipes
                .filter((r) => r.need && !r.hits.length)
                .map((r) => line(r.title, tr10(states[r.state])))
                .join("") || "—",
            )
          : "") +
        tile(
          "Color & rarity",
          rows(frequencies(vs.map(tone))) + rows(frequencies(vs.map(rarity))),
        ) +
        tile(
          "Ability coverage",
          "<small>Selected abilities · estimated provider counts, not uptime</small>" +
            Object.entries(providers)
              .map(([k, v]) =>
                line(
                  k,
                  vs.filter(
                    (c, i) =>
                      v.includes(c) &&
                      (k !== "Baby Love" || c !== "N" || ts[i].gifted),
                  ).length,
                ),
              )
              .join(""),
        ) +
        tile(
          "Mutations",
          rows(frequencies(ts.map((t) => t.mutation || "None"))),
        ) +
        tile(
          "Duplicates",
          rows(
            Object.fromEntries(
              Object.entries(frequencies(vs.map(nameOf))).filter(
                ([, v]) => v > 1,
              ),
            ),
          ) || "None",
        ) +
        "</div><p>Reference estimates · live game values may differ.</p>";
    }
    function setAnalysis(a) {
      analysisOn = a;
      $("selectStored").hidden = $("stockActions").hidden = a;
      if (a) stock.reset();
      $("stored").hidden = $("inventoryGrid").hidden = a;
      $("links").classList.toggle("analyzing", a);
      pressed("a6", a);
      pressed("c6", !a);
      $("analysis6").hidden = !a;
      analysis();
    }
    const opts = (a) =>
      a.map((n) => "<option>" + esc(n) + "</option>").join("");
    const advKeys = ["gift6", "lock6", "mut6", "min6", "max6"];
    function matchSlot(i) {
      let t = traits[i],
        v = hive[i];
      return (
        v !== "-" &&
        (!$("gift6").selectedIndex ||
          t.gifted === ($("gift6").selectedIndex === 1)) &&
        (!$("lock6").selectedIndex ||
          locked.has(i) === ($("lock6").selectedIndex === 1)) &&
        (!$("mut6").selectedIndex ||
          ($("mut6").selectedIndex === 1
            ? !!t.mutation
            : $("mut6").selectedIndex === 2
              ? !t.mutation
              : t.mutation === $("mut6").value)) &&
        t.level >= Number($("min6").value || 1) &&
        t.level <= Number($("max6").value || 25)
      );
    }
    const advanced = () =>
      advKeys.some((k) =>
        $(k).tagName === "SELECT" ? $(k).selectedIndex : $(k).value,
      );
    function overlay() {
      const mode = $("map6").value,
        highlight = $("highlight6").checked,
        levels = $("levelLayer"),
        keys = new Map();
      const q = query($("query").value);
      hive.forEach((v, i) => {
        const t = traits[i],
          el = cell(i),
          used = matchesAt(i).length;
        if (!el) return;
        if (v !== "-") updateSlotTitle(i);
        const pass =
          highlight &&
          matchSlot(i) &&
          (!$("rar").value || rarity(v) === $("rar").value) &&
          (!$("col").value || tone(v) === $("col").value) &&
          (!q ||
            query(nameOf(v)).includes(q) ||
            recipes.some((r) => r.req[v] && query(r.title).includes(q))) &&
          (bt !== "Favorites" || fav.has(v)) &&
          (bt !== "Recent" || recent.includes(v));
        let dim = (highlight && !pass) || (mode === "Unused bees" && used);
        if (dim) {
          el.style.opacity = ".15";
          if (levels && v !== "-")
            levels.children[
              hive.slice(0, i).filter((b) => b !== "-").length
            ].style.opacity = ".15";
        }
        if (v === "-" || mode === "Off") return;
        const [s, color] = {
          Level: ["Lv " + t.level, "hsl(" + t.level * 7 + " 85% 65%)"],
          Gifted: [
            t.gifted ? "Gifted" : "Normal",
            t.gifted ? "#ffe55a" : "#8394aa",
          ],
          Mutation: [
            t.mutation || "None",
            mutationColors[t.mutation] || "#eef3ff",
          ],
          "Bee color": [
            tone(v),
            { Red: "#ff7267", Blue: "#4db7ff", Colorless: "#fafafa" }[tone(v)],
          ],
          Rarity: [rarity(v), colors[rarity(v)]],
          "Combo use": [
            used ? "Active" : "Unused",
            used ? "#56ebc5" : "#a1aabd",
          ],
          "Unused bees": [
            used ? "Active" : "Unused",
            used ? "#999aaa" : "#ffe55a",
          ],
        }[mode];
        keys.set(s, color);
        el.insertAdjacentHTML(
          "beforeend",
          '<path class="mapMark" pointer-events="none" d="M-17 -30H17" stroke="' +
            color +
            '" stroke-width="9" style="filter:drop-shadow(0 1px 2px black)" stroke-linecap="round"/>',
        );
      });
      $("legend6").hidden = !keys.size && !highlight;
      $("legend6").innerHTML =
        (highlight ? btn("clearDim", "Clear dimming") : "") +
        [...keys]
          .map(
            ([k, v]) => '<span style="color:' + v + '">● ' + esc(k) + "</span>",
          )
          .join("") +
        (keys.size ? btn("clearMap", "×", 'aria-label="Remove overlay"') : "");
    }
    function compare() {
      const choices = [
        ...ws.docs.filter((x) => x !== doc()),
        ...sources(),
        ...doc()
          .log.slice(1)
          .map((x) => ({ ...x, name: x.title + " " + date(x.time) })),
      ];
      modal(
        "Compare hives",
        '<div class="actions6"><select id="other6" aria-label="Compare with">' +
          opts(choices.map((s) => s.name)) +
          '</select><label>Zoom <input type="range" min="100" max="300" value="100" id="zoom6"></label></div><div id="cmp"></div>',
        true,
      );
      function refresh() {
        const a = snapshot(),
          dest = choices[$("other6").selectedIndex],
          b = unpack(dest.state),
          sa = stats(a),
          sb = stats(b);
        const diff = a.h.map(
          (v, i) =>
            v !== b.h[i] ||
            JSON.stringify(a.traits[i]) !== JSON.stringify(b.traits[i]) ||
            a.l.includes(i) !== b.l.includes(i),
        );
        const side = (s, n) =>
          "<div><b>" +
          esc(n) +
          '</b><div class="scroll6"><svg viewBox="-55 -49 410 915">' +
          s.h
            .map(
              (v, i) =>
                '<g transform="translate(' +
                point(i) +
                ')">' +
                (v === "-"
                  ? '<circle r="20" fill="#273448"/>'
                  : face(v) + statArt(s.traits[i]) + numberArt(s.traits[i])) +
                (diff[i]
                  ? '<polygon points="49,0 24,42 -24,42 -49,0 -24,-42 24,-42" fill="none" stroke="#ffbb43" stroke-width="5"/>'
                  : "") +
                "</g>",
            )
            .join("") +
          "</svg></div></div>";
        const delta = (a, b) =>
          a.active
            .filter((r) => !b.active.includes(r))
            .map((r) => r.title)
            .join(", ") || "None";
        $("cmp").innerHTML =
          '<div class="twins">' +
          side(a, hiveTitle) +
          side(b, dest.name) +
          "</div><p>Gold outline · " +
          diff.filter(Boolean).length +
          " changed slots</p>" +
          line("Gained in second", delta(sb, sa)) +
          line("Lost in second", delta(sa, sb)) +
          Object.keys(sa.kpi)
            .map((k) => line(k, sa.kpi[k] + " → " + sb.kpi[k]))
            .join("");
        const [x, y] = dlg.querySelectorAll(".scroll6");
        for (const [u, v] of [
          [x, y],
          [y, x],
        ])
          u.onscroll = () => {
            if (
              Math.abs(v.scrollTop - u.scrollTop) > 1 ||
              Math.abs(v.scrollLeft - u.scrollLeft) > 1
            )
              v.scrollTo(u.scrollLeft, u.scrollTop);
          };
        $("zoom6").oninput = () =>
          dlg
            .querySelectorAll(".scroll6 svg")
            .forEach((s) => (s.style.width = $("zoom6").value + "%"));
        $("zoom6").oninput();
      }
      $("other6").onchange = refresh;
      refresh();
    }

    function paintAt(i) {
      const p = painting;
      if (
        !Number.isInteger(i) ||
        i < 0 ||
        i >= 50 ||
        p.seen.has(i) ||
        (p.k === "q" ? !override && hive[i] !== "-" : hive[i] === "-") ||
        (locked.has(i) && p.k !== "l")
      )
        return;
      p.seen.add(i);
      if (p.k === "q" || p.k === "e") {
        const v = p.k === "q" ? brush.code : "-";
        if (
          v !== "-" &&
          groups.Event.includes(v) &&
          hive.includes(v) &&
          hive[i] !== v
        ) {
          board(tr10("Only one event bee of each species is allowed"));
          return;
        }
        if (!p.n++) remember();
        returnGear(traits[i].beequip);
        traits[i] = p.k === "q" ? paintBee(i) : fresh();
        hive[i] = v;
        update();
        board(tr10(p.k === "q" ? "Painted" : "Erased") + " · " + p.n);
        return;
      }
      if (p.flag == null)
        p.flag = p.k === "l" ? !locked.has(i) : !traits[i].gifted;
      const patch =
        p.k === "g"
          ? { gifted: p.flag }
          : p.k === "b"
            ? { level: brush.level }
            : {};
      if (p.k === "u" || (p.k === "b" && brush.paired))
        Object.assign(patch, {
          mutation: brush.mutation,
          amount: brush.mutation ? brush.amount : 0,
        });
      if (
        p.k === "l"
          ? locked.has(i) === p.flag
          : Object.keys(patch).every((k) => traits[i][k] === patch[k])
      )
        return;
      if (!p.n++) remember();
      if (p.k === "l") {
        if (p.flag) locked.add(i);
        else locked.delete(i);
      } else applyTraits(i, { ...traits[i], ...patch });
      board(
        (p.k === "g"
          ? p.flag
            ? "Gift"
            : "Ungift"
          : p.k === "l"
            ? p.flag
              ? "Lock"
              : "Unlock"
            : "Paint") +
          " · " +
          p.n,
      );
    }
    function startPaint(e) {
      if (
        (!isBrush(tool) && !["l", "q", "e"].includes(tool)) ||
        bee ||
        !e.target.closest("[data-cell]")
      )
        return false;
      painting = {
        k: tool,
        redo: later.slice(),
        evicted: hist.length >= cfg.limit ? hist[0] : null,
        id: e.pointerId,
        seen: new Set(),
        n: 0,
        x: e.clientX,
        y: e.clientY,
      };
      boxEl.setPointerCapture(e.pointerId);
      e.preventDefault();
      e.stopImmediatePropagation();
      // Leave the first touch pending until it becomes a tap or a stroke.
      painting.initial = +e.target.closest("[data-cell]").dataset.cell;
      if (e.pointerType !== "touch") paintInitial();
      return true;
    }
    function paintInitial() {
      const i = painting.initial;
      if (i == null) return;
      painting.initial = null;
      if (tool === "q" && !override && hive[i] !== "-")
        board(tr10("Brush skips occupied slots"));
      paintAt(i);
    }
    function cancelPaint() {
      if (painting?.n) {
        restore(hist.pop());
        if (painting.evicted) hist.unshift(painting.evicted);
        later.splice(0, later.length, ...painting.redo);
      }
      painting = null;
    }
    function endPaint(e) {
      if (!painting || (e.pointerId != null && e.pointerId !== painting.id))
        return;
      if (e.type === "pointerup") paintInitial();
      const n = painting.n;
      painting = null;
      ignoreGroupClick = true;
      if (n)
        draw(
          "Updated " +
            n +
            " slot" +
            (n === 1 ? "" : "s") +
            " · Undo restores the stroke",
        );
    }
    boxEl.addEventListener(
      "pointermove",
      (e) => {
        if (!painting || painting.id !== e.pointerId) return;
        if (
          painting.initial != null &&
          Math.hypot(e.clientX - painting.x, e.clientY - painting.y) < 5
        )
          return;
        paintInitial();
        const p = painting,
          dx = e.clientX - p.x,
          dy = e.clientY - p.y,
          n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 5));
        for (let k = 1; k <= n; k++)
          paintAt(
            Number(
              document
                .elementFromPoint(p.x + (dx * k) / n, p.y + (dy * k) / n)
                ?.closest("[data-cell]")?.dataset.cell,
            ),
          );
        p.x = e.clientX;
        p.y = e.clientY;
      },
      true,
    );
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
      boxEl.addEventListener(ev, endPaint, true);
    window.addEventListener("blur", endPaint);
    const commands = [
      ...tools.map(([k, n, , desc]) => [k, n, k, desc]),
      ["fit", "Fit hive", "f"],
      ["manager", "Workspace", "w"],
      ["history", "History", "j"],
      ["snapshot", "Snapshot", "d"],
      ["compare", "Compare", "c"],
      ["analysis", "Analysis", "a"],
      ["settings", "Settings", "k"],
      ["new", "New hive", "n"],
      ["copy", "Duplicate hive", "o"],
      ["export", "Export JSON", "x"],
      ["import", "Import JSON", "y"],
      ["rename", "Rename hive", "t"],
      ["undo", "Undo", "ctrl+z"],
      ["redo", "Redo", "ctrl+y"],
    ];
    const hot = (k) => ws.keys[k] || commands.find((c) => c[0] === k)?.[2] || k;
    const uk10 = Object.fromEntries(
      `Changelog|Журнал змін
Changelog, unread updates|Журнал змін, є нові оновлення
Update notifications|Сповіщення про оновлення
All updates|Усі оновлення
Major updates only|Лише значні оновлення
Disabled|Вимкнено
Replaces|Замінить
Bee composition|Склад вулика
Quantity|Кількість
Gifted indicators|Обдаровані
Bonus color|Колір бонусів
Auto contrast|Автоконтраст
Sort bees by|Сортування
Hive bonus|Бонус вулика
Bee|Бджола
Qty|К-сть
Drag to paint. Tap the bee to change species.|Проведіть по порожніх комірках. Торкніться бджоли вгорі, щоб змінити вид.
Store from hive|Зберегти з вулика
Store|Зберегти
New Beequip|Новий предмет
Are you sure|Ви впевнені?
Delete selected items?|Видалити вибрані предмети?
No stored bees|Немає збережених бджіл
No stored beequips|Немає збереженого спорядження
No stored combos|Немає збережених комбінацій
New Project|Новий проєкт
Open Project (.bssc)|Відкрити проєкт (.bssc)
Save Project (.bssc)|Зберегти проєкт (.bssc)
Save Project As (.bssc)|Зберегти як (.bssc)
Export Image →|Зображення →
No unlocked bees to store.|Немає розблокованих бджіл.
Potential|Потенціал
Wax|Віск
Stats (one per line, e.g. Pollen = +5%)|Характеристики (по одній у рядку, наприклад Пилок = +5%)
Brush|Пензель
Brush settings|Налаштування пензля
Add bee|Додати бджолу
Painted|Додано
Erased|Стерто
Choose an empty, unlocked slot|Виберіть порожню незаблоковану комірку
Brush skips occupied slots|Пензель пропускає зайняті комірки
Only one event bee of each species is allowed|Дозволено лише одну подієву бджолу кожного виду
Drag to fill empty slots. Right-click or tap the bee to change it.|Проведіть по порожніх комірках. Для зміни виду натисніть правою кнопкою або торкніться бджоли на панелі.
Pick a species to switch to Brush.|Виберіть вид бджоли для пензля.
Drag to erase unlocked bees. Undo restores the stroke.|Проведіть по бджолах, щоб стерти їх. Заблоковані бджоли залишаться.
Reuse bees?|Використати наявних бджіл?
Unused bees when placing combos|Вільні бджоли під час розміщення
Ask|Запитувати
Use old|Використати наявних
Add new|Додати нових
Some bees needed for this combo are unused in your hive. Would you like to use them?|У вулику є вільні бджоли, потрібні для цієї комбінації. Використати їх?
Use + to add one bee to an empty slot.|Натисніть +, щоб додати бджолу в порожню комірку.
Aspect ratio|Пропорції
Bee counts|Кількість бджіл
Active combos|Активні комбінації
Editor view|Як у редакторі
Clean hive|Чистий вулик
Detailed hive|Детальний вулик
Combo showcase|Огляд комбінацій
Hive statistics|Статистика вулика
Height (px)|Висота (пкс)
Default width (px)|Базова ширина (пкс)
Dots|Крапки
Gradient|Градієнт
Solid|Суцільний
Square|Квадрат
Landscape|Альбомна
Portrait|Книжкова
Custom|Власні
Auto|Авто
Fit|Вмістити
Content|Вміст
Hive appearance|Вигляд вулика
Copy PNG|Копіювати PNG
Share|Поділитися
PNG copied|PNG скопійовано
Save preset|Зберегти шаблон
Preset name|Назва шаблону
Delete preset|Видалити шаблон
Enter a unique preset name|Введіть унікальну назву шаблону
Could not save presets|Не вдалося зберегти шаблони
Choose 64–8192 px per side, up to 32 MP.|64–8192 пкс на сторону, до 32 Мп.
Action unavailable. Try downloading instead.|Дія недоступна. Спробуйте завантажити файл.
Placed|Розміщені
Planned combos|Заплановані комбінації
Drag a combo onto the hive or tap it for details. Bonuses are unverified.|Перетягніть комбінацію у вулик або торкніться її для перегляду. Бонуси ще не перевірені.
Levels|Рівні
Preserve existing stats|Зберігати поточні характеристики
Override unlocked bees|Замінювати незаблокованих бджіл
Break combo?|Розірвати комбінацію?
This will break the following combos|Ця дія розірве такі комбінації
Store in Inventory|Перенести в інвентар
Multi|Вибір
Box|Рамка
Required bees|Потрібні бджоли
Drag to swap. Shift adds bees. Hold a combo member to move the combo.|Перетягніть для обміну. Shift додає бджіл. Утримуйте для перенесення комбінації.
Copy a bee and its stats to Brush.|Копіювати бджолу та її характеристики в пензель.
All rarities|Усі рідкісності
Settings|Налаштування
General|Загальні
Appearance|Вигляд
Hive editor|Редактор вулика
Canvas|Полотно
Combinations|Комбінації
Toolbar|Панель інструментів
Keybindings|Гарячі клавіші
Files & storage|Файли та сховище
Export|Експорт
Accessibility|Доступність
About|Про програму
Language|Мова
On startup|Під час запуску
Resume|Продовжити
Blank hive|Порожній вулик
Default hive name|Назва нового вулика
Theme|Тема
Midnight|Темна
Light|Світла
System|Системна
Forest|Ліс
Plum|Сливова
Accent color|Колір акценту
Interface scale (%)|Масштаб інтерфейсу (%)
Font size (px)|Розмір шрифту (пкс)
Compact mode|Компактний режим
Animations|Анімації
Catalog width (px, 0 = auto)|Ширина каталогу (пкс, 0 — авто)
Inventory width (px, 0 = auto)|Ширина інвентарю (пкс, 0 — авто)
New bee level|Рівень нових бджіл
Gift new bees|Нові бджоли обдаровані
Default mutation|Типова мутація
Mutation value|Значення мутації
Background|Тло
Dots|Крапки
Solid|Суцільне
Grid|Сітка
Zoom sensitivity (%)|Чутливість масштабу (%)
Pan sensitivity (%)|Чутливість переміщення (%)
Bee face scale (%)|Розмір обличчя бджоли (%)
Validation|Перевірка
Strict|Сувора
Planning|Планування
Dashed inactive outlines|Пунктир неактивних комбінацій
Toolbar at top on phones|Панель угорі на телефоні
Default tool|Основний інструмент
Save workspace locally|Зберігати робочий простір локально
History limit|Кількість записів історії
Default save format|Типовий формат файлу
Image format|Формат зображення
Width (px)|Ширина (пкс)
Image background|Тло зображення
Dark|Темне
White|Біле
Transparent|Прозоре
Include hive name|Додати назву вулика
Include statistics|Додати статистику
High contrast|Висока контрастність
Reduce motion|Зменшити рух
Distinct outline patterns|Різні типи пунктиру
Search settings|Пошук у налаштуваннях
Changes apply instantly|Зміни діють одразу
Reset all|Скинути все
Import JSON|Імпорт JSON
Export JSON|Експорт JSON
Invalid settings file|Некоректний файл налаштувань
Site preferences stay on this device. Import and export them separately from your hive.|Налаштування зберігаються на пристрої. Імпортуйте й експортуйте їх окремо від вулика.
Defaults apply only to newly added bees.|Ці значення діють тільки для нових бджіл.
Strict counts only qualified combos. Planning also tracks unfinished patterns. Only active combos give bonuses.|Сувора перевірка враховує лише активні комбінації. Планування також показує незавершені. Бонуси дають лише активні комбінації.
Select and your default tool stay visible.|Вибір і основний інструмент завжди видимі.
Choose a shortcut, then press a letter or number. Esc cancels.|Виберіть дію та натисніть літеру або цифру. Esc скасовує зміну.
Turning off autosave keeps the last local recovery copy.|Якщо вимкнути автозбереження, остання локальна копія залишиться.
Gifted and mutation rules are provisional. Mutation amounts are not validated.|Умови обдарованості й мутацій попередні. Величину мутації не перевіряємо.
Combo reference|Довідник комбінацій
No results|Нічого не знайдено
Press key|Натисніть клавішу
In use|Уже зайнято
File|Файл
Edit|Зміни
View|Вигляд
Tools|Інструменти
Help|Довідка
Save project|Зберегти проєкт
Save as…|Зберегти як…
Open .bssc or JSON|Відкрити .bssc або JSON
Open recent|Нещодавні файли
Project details|Дані проєкту
Export image…|Експорт зображення…
Workspace & presets|Простір і шаблони
Save snapshot|Зберегти знімок
Duplicate hive|Дублювати вулик
Compare hives|Порівняти вулики
Focus mode|Режим фокуса
Display options|Параметри показу
Quick guide|Коротка довідка
Keyboard shortcuts|Гарячі клавіші
Preferences|Параметри
Saved locally|Збережено локально
Autosave off|Автозбереження вимкнено
Undo|Скасувати
Redo|Повторити
Reset|Скинути
Close|Закрити
Workspace ▾|Простір ▾
Workspace|Простір
History|Історія
Compare|Порівняти
Catalog|Каталог
Inventory|Інвентар
Stored|Збережені
Analytics|Аналітика
Beequips|Спорядження
Toggle Catalog|Показати або сховати каталог
Toggle Inventory|Показати або сховати інвентар
grid|сітка
rows|рядки
No stored items|Немає збережених предметів
Stored bees, beequips and combos will appear here.|Тут з’являться збережені бджоли, спорядження та комбінації.
Beequips are coming in a later update.|Спорядження з’явиться в наступних оновленнях.
Close bee details|Закрити опис бджоли
Gifted Hive Bonus|Бонус вулика від обдарованої бджоли
Energy|Енергія
Speed|Швидкість
Gather|Збір
Convert|Перетворення
Abilities|Здібності
Passive|Пасивна здібність
No abilities|Немає здібностей
Drop on an empty slot.|Перетягніть на порожню комірку.
Hive|Вулик
Bees|Бджоли
Find a bee or combo|Знайти бджолу або комбінацію
Filter|Фільтр
Filters|Фільтри
All bees|Усі бджоли
In hive|У вулику
in hive|у вулику
Favorites|Обране
Recent|Нещодавні
All rarities|Усі рідкісності
All colors|Усі кольори
By rarity|За рідкістю
By name|За назвою
Most in hive|За кількістю
Most combos|За комбінаціями
Clear filters|Скинути фільтри
Advanced filters|Розширені фільтри
All bee states|Усі стани
Gifted|Обдаровані
Ungifted|Необдаровані
All slots|Усі комірки
Locked|Заблоковані
Unlocked|Вільні для змін
Any mutation|Будь-яка мутація
Mutated|З мутацією
No mutation|Без мутації
Min level|Мін. рівень
Max level|Макс. рівень
Dim other bees on hive|Затемнити решту бджіл
Mythic|Міфічні
Legendary|Легендарні
Epic|Епічні
Event|Подієві
Rare|Рідкісні
Common|Звичайні
Blue|Сині
Red|Червоні
Colorless|Безбарвні
Pick a bee to place it. Use the combo count to find recipes.|Виберіть бджолу для розміщення. Число поруч відкриває комбінації.
Combos|Комбінації
Analysis|Аналіз
Expand ↗|Розгорнути ↗
Back to hive ↙|До вулика ↙
Search combo, bee or bonus|Пошук комбінації, бджоли чи бонусу
All combos|Усі комбінації
Matched|Активні
Active|Активні
active|активні
planned|у плані
Have all bees|Усі бджоли є
Missing|Бракує
Any bee|Будь-яка бджола
Any size|Усі розміри
All effects|Усі ефекти
Fewest missing first|Спочатку найближчі
Missing bees|Бракує бджіл
Needs gifting|Потрібна обдарованість
Needs mutation|Потрібна мутація
Missing requirements|Не виконано обидві умови
Needs both|Обидві умови
All gifted|Усі обдаровані
Slots|Комірки
Slots used by|Комірки зайняті
Conflict|Конфлікт
Rearrange|Переставити
Inactive|Неактивні
Fix requirements|Виконати умови
Changes apply to this placement only.|Зміни стосуються лише цієї комбінації.
Mutation value (%)|Значення мутації (%)
Enter a value|Введіть значення
Only the mutation type is checked. Minimum values are unverified.|Перевіряється лише тип мутації. Мінімальне значення не підтверджено.
Confirm changes|Підтвердити зміни
Unlock first|Спочатку розблокуйте
Would lose|Буде втрачено
Requirements updated|Умови оновлено
Select|Вибір
Multi-select|Множинний вибір
Replace|Заміна
Eyedropper|Піпетка
Move combo|Перемістити комбінацію
Place combo|Розмістити комбінацію
Level|Рівень
Mutation|Мутація
Lock|Блокування
Eraser|Гумка
Pan|Переміщення полотна
Fit hive|Вмістити вулик
Drag a bee or select two slots to swap.|Перетягніть бджолу або виберіть дві комірки для обміну.
Drag from an ungifted bee to gift or a gifted bee to ungift.|Почніть з необдарованої бджоли, щоб обдарувати інших, або навпаки.
Choose a level above, then tap bees to set it.|Виберіть рівень угорі й торкніться бджіл.
Set a mutation above or choose None to remove it.|Виберіть мутацію або «Немає», щоб прибрати її.
Tap slots to lock or unlock them.|Натисніть комірку, щоб змінити блокування.
Drag to pan or hold the middle mouse button with any tool.|Перетягуйте полотно або утримуйте середню кнопку миші.
None|Немає
Attack|Атака
Gather amount|Обсяг збору
Convert amount|Обсяг переробки
Energy|Енергія
Ability rate|Частота здібностей
Critical chance|Шанс критичного удару
Instant conversion|Миттєва переробка
Bee movespeed|Швидкість бджоли
Cancel|Скасувати
Snapshot|Знімок
New hive|Новий вулик
Rename hive|Перейменувати вулик
Hive workspace|Робочий простір
Duplicate|Дублювати
Rename|Перейменувати
Open file|Відкрити файл
Export image|Експорт зображення
Save .bssc|Зберегти .bssc
Snapshots & presets|Знімки й шаблони
All folders|Усі папки
Search name, folder or tags|Пошук назви, папки або тегів
Recently closed|Нещодавно закриті
Reopen|Відновити
Open|Відкрити
Name|Назва
Description|Опис
Done|Готово
Save|Зберегти
Folder|Папка
Tags|Теги
Hive analysis|Аналіз вулика
Hive bonuses|Бонуси вулика
Combo bonuses|Бонуси комбінацій
One per gifted species · reference values|Один бонус за обдарований вид · довідкові значення
Active patterns · archive values|Активні комбінації · архівні значення
Color & rarity|Колір і рідкість
Ability coverage|Джерела здібностей
Duplicates|Повтори
Mutations|Мутації
Avg level|Сер. рівень
Species|Види
Width|Ширина
Hive name|Назва вулика
Statistics|Статистика
Levels|Рівні
Mutation colors|Кольори мутацій
Slot IDs|Номери комірок
Gifted outlines|Контури обдарованих
Combo outlines|Контури комбінацій
Bee levels|Рівні бджіл
Canvas grid|Сітка полотна
Lock markers|Позначки блокування
Overlay|Накладання
Off|Вимкнено
Bee color|Колір бджоли
Rarity|Рідкість
Combo use|Участь у комбінаціях
Unused bees|Невикористані бджоли
Zoom in|Збільшити
Zoom out|Зменшити
Close placement|Скасувати розміщення
Confirm placement|Підтвердити розміщення
Move again|Перемістити ще раз
Cancel placement|Скасувати розміщення
Settings could not be saved|Не вдалося зберегти налаштування`
        .split("\n")
        .map((x) => x.split("|")),
    );
    Object.assign(uk10, ukExtra);
    function tr10(s) {
      if (cfg.lang === "English") return s;
      if (Object.hasOwn(uk10, s)) return uk10[s];
      const action =
        /^(Placed|Updated|Moved|Removed|Swapped|Move|Replace|Dismiss|Set level|Replaces|Lose|Gain|Saved|Lv|Missing|Remove|Place) (.+)$/.exec(
          s,
        );
      if (/^Updated \d+ slots?$/.test(s))
        return "Оновлено комірок — " + s.split(" ")[1];
      if (/^Place .+, \d+ in hive$/.test(s))
        return s.replace(
          /^Place (.+), (\d+) in hive$/,
          "Розмістити $1, у вулику $2",
        );
      if (/^Place .+ on hive$/.test(s))
        return s.replace(/^Place (.+) on hive$/, "Розмістити $1 у вулику");
      if (action && !s.includes(" · ") && uk10[action[1]])
        return uk10[action[1]] + " " + action[2];
      const amount = /^(.+?) (\+\d.*)$/.exec(s);
      if (amount && Object.hasOwn(uk10, amount[1]))
        return uk10[amount[1]] + " " + amount[2];
      if (s.endsWith(" %")) return tr10(s.slice(0, -2)) + " %";
      if (s.includes(" · "))
        return s
          .split(" · ")
          .map((x) => tr10(x))
          .join(" · ");
      return s
        .replace(/^Latest (\d+) states$/, "Останні стани — $1")
        .replace(/^(\d+) selected$/, "Вибрано — $1")
        .replace(/^(\d+) changed slots$/, "Змінено комірок — $1")
        .replace(
          /^(.+) is locked\. Use the padlock to unlock\.$/,
          "Комірку $1 заблоковано. Натисніть замок, щоб розблокувати.",
        )
        .replace(/^(.+) is locked\.$/, "Комірку $1 заблоковано.")
        .replace(/^(.+) is empty\.$/, "Комірка $1 порожня.")
        .replace(
          /^Unlock (.+) to move this combo\.$/,
          "Розблокуйте $1 для переміщення комбінації.",
        )
        .replace(
          /^Drag (.+) or tap a gold dot for (.+)$/,
          "Перетягніть $1 або торкніться золотої крапки для $2",
        )
        .replace(/^Opened (.+) in a new tab$/, "Відкрито $1 у новій вкладці")
        .replace(
          /^Only one (.+) Bee is allowed\.$/,
          "У вулику може бути лише одна бджола $1.",
        )
        .replace(/^(.+) Bee placed$/, "Розміщено бджолу $1")
        .replace(
          /^Could not open file\. (.+)$/,
          (_, reason) =>
            uk10["Could not open file."] + " " + (uk10[reason] || reason),
        )
        .replace(/^Favorite (.+)$/, "До обраного · $1")
        .replace(/^Preview (.+)$/, "Переглянути $1")
        .replace(/^Highlight (.+)$/, "Підсвітити $1")
        .replace(/^Add (.+)$/, "Додати $1")
        .replace(/^Close (.+)$/, "Закрити $1")
        .replace(/^(\d+) bees$/, "Бджіл — $1")
        .replace(/^Level (\d+)$/, "Рівень $1")
        .replace(/^(\d+) in hive$/, "$1 у вулику")
        .replace(/^(\d+) of (\d+) species$/, "$1 з $2 видів")
        .replace(/^(\d+) of (\d+) patterns$/, "$1 зі $2 комбінацій")
        .replace(/^(\d+) combos?$/, "$1 комб.")
        .replace(/^Missing (\d+)/, "Бракує $1")
        .replace(/^Download /, "Завантажити ")
        .replace(/^Filters /, "Фільтри ");
    }
    const originals = new WeakMap();
    function localize10(root) {
      if (
        root?.nodeType &&
        root.parentElement?.closest("#news17,#refreshBuild")
      )
        return;
      if (!root || root === prefDlg || prefDlg.contains(root)) return;
      function local(el, attr) {
        let val = attr ? el.getAttribute(attr) : el.nodeValue;
        if (!val?.trim()) return;
        const state = originals.get(el) || {},
          old = state[attr],
          source = old && old.out === val ? old.source : val;
        const out = source.replace(source.trim(), () => tr10(source.trim()));
        if (out === val) return;
        state[attr] = { source, out };
        originals.set(el, state);
        if (attr) el.setAttribute(attr, out);
        else el.nodeValue = out;
      }
      function visit(el) {
        if (el.nodeType === 3) {
          if (
            !el.parentElement?.closest(
              "svg,script,style,#settings10,#nameText,#tabList,#folder6,#other6,#presets6 b,h3[data-original]",
            )
          )
            local(el, "");
          return;
        }
        if (
          el.nodeType !== 1 ||
          el.matches("svg,script,style,#settings10,#news17,#refreshBuild")
        )
          return;
        if (el.tagName === "OPTION" && !el.hasAttribute("value"))
          el.value = el.textContent;
        for (const k of ["placeholder", "title", "aria-label"])
          if (el.hasAttribute(k)) local(el, k);
        for (const c of el.childNodes) visit(c);
      }
      visit(root);
    }
    function watch10() {
      const mo = new MutationObserver((records) => {
        if (cfg.lang === "English") return;
        for (const r of records)
          if (r.type === "childList") {
            for (const n of r.addedNodes) if (n.isConnected) localize10(n);
          } else if (r.target.isConnected) localize10(r.target);
      });
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["title", "aria-label", "placeholder"],
      });
    }

    const groups10 = [
      [
        "General",
        [
          ["lang", "Language", ["English", "Українська"]],
          ["start", "On startup", ["Resume", "Blank hive"]],
          ["newName", "Default hive name", "text"],
          [
            "updates",
            "Update notifications",
            ["All updates", "Major updates only", "Disabled"],
          ],
        ],
      ],
      [
        "Appearance",
        [
          ["theme", "Theme", ["Midnight", "Light", "System", "Forest", "Plum"]],
          ["accent", "Accent color", "color"],
          [
            "uiScale",
            "Interface scale (%)",
            ["80%", "90%", "100%", "110%", "120%"],
          ],
          ["font", "Font size (px)", [12, 18, 1]],
          ["dense", "Compact mode"],
          ["animate", "Animations"],
          ["left", "Catalog width (px, 0 = auto)", [0, 480, 1]],
          ["right", "Inventory width (px, 0 = auto)", [0, 560, 1]],
        ],
      ],
      [
        "Hive editor",
        [
          ["level", "New bee level", [1, 25, 1]],
          ["gift", "Gift new bees"],
          ["mut", "Default mutation", mutations],
          ["amount", "Mutation value", [0.01, 9999, 0.01]],
        ],
      ],
      [
        "Canvas",
        [
          ["background", "Background", ["Dots", "Solid", "Grid"]],
          ["wheel", "Zoom sensitivity (%)", [25, 200, 5]],
          ["pan", "Pan sensitivity (%)", [25, 200, 5]],
          ["face", "Bee face scale (%)", [60, 110, 5]],
        ],
      ],
      [
        "Combinations",
        [
          ["mode", "Validation", ["Strict", "Planning"]],
          [
            "reuse",
            "Unused bees when placing combos",
            ["Ask", "Use old", "Add new"],
          ],
          ["dashes", "Dashed inactive outlines"],
        ],
      ],
      [
        "Toolbar",
        [
          ["bottom", "Toolbar at top on phones"],
          ["defaultTool", "Default tool", tools.map((t) => t[0])],
        ],
      ],
      ["Keybindings", []],
      [
        "Files & storage",
        [
          ["autosave", "Save workspace locally"],
          ["limit", "History limit", [5, 100, 1]],
        ],
      ],
      [
        "Export",
        [
          ["image", "Image format", ["PNG", "SVG"]],
          ["width", "Width (px)", ["720", "1080", "1440", "2160"]],
          ["bg", "Image background", ["Dark", "White", "Transparent"]],
          ["title", "Include hive name"],
          ["info", "Include statistics"],
        ],
      ],
      [
        "Accessibility",
        [
          ["contrast", "High contrast"],
          ["reduce", "Reduce motion"],
          ["patterns", "Distinct outline patterns"],
        ],
      ],
      ["About", []],
    ];
    const settingsFields = groups10.flatMap((a) => a[1]);
    function parseCfg(o) {
      if (!o || typeof o !== "object" || Array.isArray(o)) throw Error();
      const v = structuredClone(base10);
      for (const [k, , type] of settingsFields) {
        if (!(k in o)) continue;
        if (k === "defaultTool" && ["r", "m", "p", "s"].includes(o[k]))
          continue;
        let x = o[k];
        if (
          !type
            ? typeof x !== "boolean"
            : type === "text"
              ? typeof x !== "string" || !x.trim() || x.length > 60
              : type === "color"
                ? !/^#[0-9a-f]{6}$/i.test(x)
                : typeof type[0] === "number"
                  ? !Number.isFinite(x) ||
                    x < type[0] ||
                    x > type[1] ||
                    (type[2] >= 1 && !Number.isInteger(x))
                  : !type.includes(x)
        )
          throw Error(k);
        v[k] = x;
      }
      if (Array.isArray(o.hidden))
        v.hidden = tools
          .map((t) => t[0])
          .filter(
            (k) => k !== "v" && k !== v.defaultTool && o.hidden.includes(k),
          );
      const used = new Set();
      for (const [k, , key] of commands) {
        const x = o.keys?.[k] ?? key;
        if (
          typeof x !== "string" ||
          !/^(ctrl\+)?(shift\+)?[a-z0-9]$/.test(x) ||
          used.has(x) ||
          ["ctrl+n", "ctrl+s", "ctrl+o", "ctrl+shift+s"].includes(x)
        )
          throw Error("key");
        if (key !== x) v.keys[k] = x;
        used.add(x);
      }
      return v;
    }
    const matchLight = matchMedia("(prefers-color-scheme:light)");
    function skin10() {
      const b = document.body;
      b.dataset.skin =
        cfg.theme === "System"
          ? matchLight.matches
            ? "Light"
            : "Midnight"
          : cfg.theme;
      for (const [k, val] of Object.entries({
        dense: cfg.dense,
        reduce10: !cfg.animate || cfg.reduce,
        contrast10: cfg.contrast,
      }))
        b.classList.toggle(k, val);
      b.dataset.paper = cfg.background;
      b.style.setProperty("--gold", cfg.accent);
      applyScale();
      const rgb = cfg.accent
        .slice(1)
        .match(/../g)
        .map((h) => parseInt(h, 16));
      const luminance = rgb.reduce(
        (n, c, i) =>
          n +
          [0.2126, 0.7152, 0.0722][i] *
            (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4),
        0,
      );
      b.style.setProperty("--selectedInk", luminance > 0.179 ? "#000" : "#fff");
      b.style.setProperty(
        "--ink10",
        rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 148
          ? "#141c29"
          : "#fff",
      );

      document.documentElement.lang = cfg.lang === "English" ? "en" : "uk";
    }
    function configApply(redraw = true) {
      Object.assign(ws.ui, {
        dense: cfg.dense,
        bottom: cfg.bottom,
        left: cfg.left,
        right: cfg.right,
      });
      ws.keys = { ...cfg.keys };
      skin10();
      badge17();
      for (const el of $("belt").querySelectorAll("[data-tool]"))
        el.hidden = cfg.hidden.includes(el.dataset.tool);
      if (cfg.hidden.includes(tool)) equip("v");
      if (!cfg.autosave) $("saveState").textContent = tr10("Autosave off");
      layout();
      if (redraw) {
        draw();
        sizeBoard();
        localize10(document.body);
      }
      try {
        store.setItem(configKey, JSON.stringify(cfg));
      } catch {
        notice8(tr10("Settings could not be saved"));
      }
    }
    matchLight.addEventListener("change", skin10);
    function changeCfg(next, history = true) {
      const v = parseCfg(next);
      if (JSON.stringify(v) === JSON.stringify(cfg)) return;
      if (history) {
        cfgPast.push(cfg);
        if (cfgPast.length > 50) cfgPast.shift();
        cfgFuture = [];
      }
      cfg = v;
      configApply();
      if (prefDlg.open) {
        const id = document.activeElement.id;
        renderConfig(true);
        ($(id) || $("search10")).focus({ preventScroll: true });
      }
    }
    function undoCfg(redo = false) {
      const from = redo ? cfgFuture : cfgPast,
        to = redo ? cfgPast : cfgFuture;
      if (!from.length) return;
      to.push(cfg);
      changeCfg(from.pop(), false);
    }
    const prefDlg = document.createElement("dialog");
    prefDlg.id = "settings10";
    prefDlg.setAttribute("aria-labelledby", "prefHeading");
    document.body.append(prefDlg);
    const t10 = (s) => esc(tr10(s)),
      button10 = (id, s, extra = "") =>
        '<button type="button" id="' +
        id +
        '" ' +
        extra +
        ">" +
        t10(s) +
        "</button>";
    function openKeybindings() {
      settings(groups10.findIndex(([name]) => name === "Keybindings"));
    }
    function settings(page = 0) {
      if (dlg.open) dlg.close();
      hideMenus8();
      cat10 = typeof page === "number" ? page : 0;
      renderConfig();
      if (!prefDlg.open) prefDlg.showModal();
      $("search10").focus({ preventScroll: true });
    }
    function renderConfig(keep = false) {
      const q = keep ? $("search10")?.value || "" : "",
        top = keep ? $("content10")?.scrollTop || 0 : 0;
      prefDlg.innerHTML =
        '<div class="prefTop"><h2 id="prefHeading">' +
        t10("Settings") +
        "</h2>" +
        button10(
          "back10",
          "↶ " + tr10("Undo"),
          cfgPast.length ? "" : "disabled",
        ) +
        button10(
          "forward10",
          "↷ " + tr10("Redo"),
          cfgFuture.length ? "" : "disabled",
        ) +
        button10("exit10", "×", 'aria-label="' + t10("Close") + '"') +
        '</div><div class="prefWrap"><div class="prefNav"><input type="search" id="search10" placeholder="' +
        t10("Search settings") +
        '" aria-label="' +
        t10("Search settings") +
        '"><div id="cats10">' +
        groups10
          .map(
            ([n], i) =>
              '<button data-tab10="' +
              i +
              '" aria-pressed="' +
              (!q && cat10 === i) +
              '">' +
              t10(n) +
              "</button>",
          )
          .join("") +
        '</div></div><div id="content10"></div></div><div class="prefBottom">' +
        button10("reset10", "Reset all") +
        "<span>" +
        t10("Changes apply instantly") +
        "</span>" +
        button10("load10", "Import JSON") +
        button10("export10", "Export JSON") +
        '<input type="file" hidden id="in10" accept=".json"></div>';
      $("search10").value = q;
      content10();
      $("content10").scrollTop = top;
      $("cats10")
        .querySelector("[aria-pressed=true]")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
      $("exit10").onclick = () => prefDlg.close();
      $("back10").onclick = () => undoCfg();
      $("forward10").onclick = () => undoCfg(true);
      $("reset10").onclick = () => {
        ws.ui.noL = false;
        ws.ui.noR = false;
        changeCfg(base10);
        layout();
      };
      $("export10").onclick = () =>
        download8(
          new Blob(
            [
              JSON.stringify(
                { format: "bsscomb-settings", version: 1, settings: cfg },
                null,
                2,
              ),
            ],
            { type: "application/json" },
          ),
          "bsscomb-settings.json",
        );
      $("load10").onclick = () => $("in10").click();
      $("in10").onchange = async (e) => {
        try {
          const file = e.target.files[0];
          if (!file) return;
          if (file.size > 100000) throw Error();
          const x = JSON.parse(await file.text());
          if (x.format !== "bsscomb-settings" || x.version !== 1) throw Error();
          changeCfg(x.settings);
        } catch {
          prefDlg.querySelector(".prefBottom span").textContent = tr10(
            "Invalid settings file",
          );
          e.target.value = "";
        }
      };
      $("search10").oninput = () => {
        content10();
        $("content10").scrollTop = 0;
      };
      $("cats10").onclick = (e) => {
        if (!e.target.dataset.tab10) return;
        cat10 = +e.target.dataset.tab10;
        $("search10").value = "";
        content10();
        $("content10").scrollTop = 0;
      };
    }
    function prefRow([k, n, type]) {
      const x = cfg[k],
        id = "opt-" + k;
      const ctrl = !type
        ? '<input type="checkbox" role="switch" ' + (x ? "checked" : "")
        : type === "color" || type === "text"
          ? '<input type="' + type + '" maxlength="60" value="' + esc(x) + '"'
          : typeof type[0] === "number"
            ? '<input type="number" min="' +
              type[0] +
              '" max="' +
              type[1] +
              '" step="' +
              type[2] +
              '" value="' +
              x +
              '"'
            : "<select";
      return (
        '<div class="pRow"><label for="' +
        id +
        '">' +
        t10(n) +
        "</label>" +
        ctrl +
        ' id="' +
        id +
        '" data-opt="' +
        k +
        '">' +
        (ctrl === "<select"
          ? type
              .map(
                (v) =>
                  '<option value="' +
                  esc(v) +
                  '" ' +
                  (x === v ? "selected" : "") +
                  ">" +
                  t10(
                    k === "defaultTool"
                      ? tools.find((t) => t[0] === v)[1]
                      : v || "None",
                  ) +
                  "</option>",
              )
              .join("") + "</select>"
          : "") +
        '<button data-default="' +
        k +
        '" title="' +
        t10("Reset") +
        '" aria-label="' +
        t10("Reset") +
        " " +
        t10(n) +
        '" ' +
        (x === base10[k] ? "disabled" : "") +
        ">↺</button></div>"
      );
    }
    function content10() {
      const q = $("search10").value.trim().toLowerCase(),
        matches = (n) => [n, tr10(n)].some((v) => v.toLowerCase().includes(q));
      const root = $("content10");
      $("cats10")
        .querySelectorAll("button")
        .forEach((b, i) => b.setAttribute("aria-pressed", !q && i === cat10));
      root.innerHTML =
        groups10
          .map(([n, fields], i) => {
            if (!q && cat10 !== i) return "";
            const all = !q || matches(n),
              rows = fields
                .filter(([, s]) => all || matches(s))
                .map(prefRow)
                .join("");
            let body = "";
            if (i === 5)
              body = tools
                .filter(([, s]) => all || matches(s))
                .map(
                  ([k, s]) =>
                    '<label class="pRow"><span>' +
                    t10(s) +
                    '</span><input type="checkbox" data-show="' +
                    k +
                    '" ' +
                    (cfg.hidden.includes(k) ? "" : "checked") +
                    " " +
                    (k === "v" || cfg.defaultTool === k ? "disabled" : "") +
                    "></label>",
                )
                .join("");
            if (i === 6)
              body = commands
                .filter(([k, s]) => all || matches(s) || matches(hot(k)))
                .map(
                  ([k, n]) =>
                    '<div class="pRow"><span>' +
                    t10(n) +
                    '</span><button data-key10="' +
                    k +
                    '">' +
                    esc(hot(k).toUpperCase()) +
                    "</button></div>",
                )
                .join("");
            if (!all && !body && !rows) return "";
            const hint = {
              0: "Site preferences stay on this device. Import and export them separately from your hive.",
              2: "Defaults apply only to newly added bees.",
              4: "Strict counts only qualified combos. Planning also tracks unfinished patterns. Only active combos give bonuses.",
              5: "Select and your default tool stay visible.",
              6: "Choose a shortcut, then press a letter or number. Esc cancels.",
              7: "Turning off autosave keeps the last local recovery copy.",
              10:
                releaseLabel +
                " · " +
                recipes.length +
                " " +
                tr10("Test Realm patterns"),
            }[i];
            return (
              '<section class="prefSection"><h3>' +
              t10(n) +
              "</h3>" +
              (hint ? "<p>" + t10(hint) + "</p>" : "") +
              rows +
              body +
              (i === 10
                ? "<p>" +
                  t10(
                    "Gifted and mutation rules are provisional. Mutation amounts are not validated.",
                  ) +
                  '</p><a target="_blank" rel="noopener" href="https://hive-combos.netlify.app/">' +
                  t10("Bee artwork and layout reference") +
                  '</a> · <a target="_blank" rel="noopener" href="https://dachazeyna.com/bss/combos">' +
                  t10("Combo reference") +
                  '</a> · <a target="_blank" rel="noopener" href="https://github.com/Stempyx3D/bsscomb">GitHub</a>'
                : "") +
              "</section>"
            );
          })
          .join("") || "<p>" + t10("No results") + "</p>";
      root.onchange = (e) => {
        const b = e.target,
          k = b.dataset.opt,
          h = b.dataset.show;
        if (h) {
          changeCfg({
            ...cfg,
            hidden: b.checked
              ? cfg.hidden.filter((v) => v !== h)
              : [...cfg.hidden, h],
          });
          return;
        }
        if (!k) return;
        if (!b.checkValidity() || (b.type === "text" && !b.value.trim())) {
          b.value = cfg[k];
          return;
        }
        changeCfg({
          ...cfg,
          [k]:
            b.type === "checkbox"
              ? b.checked
              : b.type === "number"
                ? b.valueAsNumber
                : b.value,
        });
      };
      root.onclick = (e) => {
        const b = e.target,
          k = b.dataset.default,
          key = b.dataset.key10;
        if (k) changeCfg({ ...cfg, [k]: base10[k] });
        if (key) {
          b.textContent = t10("Press key");
          b.focus();
          b.onkeydown = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.key === "Escape") {
              content10();
              return;
            }
            if (!/^[a-z0-9]$/i.test(ev.key)) return;
            try {
              changeCfg({ ...cfg, keys: { ...cfg.keys, [key]: comboKey(ev) } });
              b.textContent = hot(key).toUpperCase();
            } catch {
              b.textContent = t10("In use");
            }
          };
          b.onblur = () => {
            b.onkeydown = null;
            b.textContent = hot(key).toUpperCase();
          };
        }
      };
    }
    prefDlg.onkeydown = (e) => {
      e.stopPropagation();
      if (
        (e.ctrlKey || e.metaKey) &&
        ["z", "y"].includes(e.key.toLowerCase()) &&
        !e.target.matches("input[type=text],input[type=search]")
      ) {
        e.preventDefault();
        undoCfg(e.shiftKey || e.key.toLowerCase() === "y");
      }
    };
    prefDlg.onclick = (e) => {
      if (e.target === prefDlg) {
        const r = prefDlg.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          prefDlg.close();
      }
    };

    function layout() {
      document
        .querySelectorAll("[data-tool]")
        .forEach((b) =>
          b.setAttribute("aria-keyshortcuts", hot(b.dataset.tool)),
        );
      const u = ws.ui,
        cl = document.body.classList;
      for (const k of ["dense", "bottom", "noL", "noR"]) cl.toggle(k, !!u[k]);
      for (const [k] of [
        ["left", "bees", 320],
        ["right", "links", 395],
      ])
        document.body.style.setProperty(
          "--" + k,
          u[k]
            ? u[k] + "px"
            : k === "left"
              ? "clamp(var(--min-bees),23vw,var(--max-bees))"
              : "clamp(var(--min-combos),28vw,var(--max-combos))",
        );
      pressed("left6", !u.noL);
      pressed("right6", !u.noR);
      storeAll();
    }
    function runAction(op) {
      const [a, j] = op.split(":"),
        i = +j;
      if (tools.some((t) => t[0] === a)) {
        dlg.close();
        equip(a);
        return;
      }
      if (["fit", "undo", "redo"].includes(a)) {
        $(a).click();
        return;
      }
      switch (a) {
        case "close":
          dlg.close();
          break;
        case "manager":
          manager();
          break;
        case "snapshot":
          snapshotForm();
          break;
        case "edit":
          snapshotForm(i);
          break;
        case "history":
          historyPage();
          break;
        case "compare":
          compare();
          break;
        case "shortcuts":
          openKeybindings();
          break;
        case "settings":
          settings();
          break;
        case "changelog17":
          open17();
          break;
        case "fix10":
          fix10(recipes[i]);
          break;
        case "new":
          dlg.close();
          create(cfg.newName, blank());
          break;
        case "moveLeft":
        case "moveRight": {
          const i = ws.docs.indexOf(doc()),
            j = i + (a === "moveLeft" ? -1 : 1);
          if (ws.docs[j]) {
            ws.docs.splice(j, 0, ws.docs.splice(i, 1)[0]);
            renderTabs();
            storeAll();
            manager();
          }
          break;
        }
        case "copy":
          dlg.close();
          create(hiveTitle + " copy", pack(snapshot()));
          break;
        case "rename":
          dlg.close();
          titleMode(true);
          break;
        case "clone":
          dlg.close();
          create(hiveTitle + " copy", doc().log[i].state);
          break;
        case "restore":
          restoreState(doc().log[i].state);
          break;
        case "open": {
          const s = sources()[i];
          dlg.close();
          create(s.name, s.state);
          break;
        }
        case "recover": {
          const d = ws.closed.splice(i, 1)[0];
          ws.docs.push(d);
          dlg.close();
          activate(d.id);
          break;
        }
        case "fav6":
          pressed("fav6", $("fav6").ariaPressed !== "true");
          listPresets();
          break;
        case "star": {
          const s = sources()[i];
          if (i < ws.snaps.length) s.fav = !s.fav;
          else ws["star" + s.name] = !ws["star" + s.name];
          storeAll();
          listPresets();
          break;
        }
        case "export": {
          const state = pack(snapshot());
          delete state.inventory;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob(
              [
                JSON.stringify({
                  version: 1,
                  name: hiveTitle,
                  state,
                }),
              ],
              { type: "application/json" },
            ),
          );
          a.download = hiveTitle + ".json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 3000);
          break;
        }
        case "import":
          manager();
          $("upload6").click();
          break;
        case "analysis":
          ws.ui.noR = false;
          layout();
          panel("links");
          setAnalysis(true);
          break;
        case "add8":
          armCombo(recipes[i]);
          break;
        case "json8":
          $("json8").click();
          break;
        case "png8":
          imagePanel8("PNG");
          break;
        case "svg8":
          imagePanel8("SVG");
          break;
        case "open8":
          $("read8").click();
          break;
        case "recentPage8":
          recentPage8();
          break;
        case "recent8": {
          const item = ws.recent8[i];
          load8(clean8(item.x), item.name);
          break;
        }
        case "save8":
          dlg.close();
          save8();
          break;
        case "as8":
          save8(true);
          break;
        case "img8":
          imagePanel8();
          break;
        case "guide8":
          guide8();
          break;
        case "details8":
          details8();
          break;
        case "full8":
          $("full").click();
          break;
        case "layers8":
          back();
          view(true);
          break;
        case "clearMap":
          $("map6").value = "Off";
          board();
          break;
        case "clearDim":
          $("highlight6").checked = false;
          board();
          break;
        case "dense":
          ws.ui.dense = !ws.ui.dense;
          layout();
          settings();
          break;
        case "belt6":
          ws.ui.bottom = !ws.ui.bottom;
          layout();
          settings();
          break;
        case "layout":
          ws.ui = {};
          layout();
          settings();
          break;
        case "defaults":
          ws.keys = {};
          layout();
          settings();
          break;
        case "bind": {
          const b = dlg.querySelector('[data-op="' + op + '"]');
          b.textContent = "Press key";
          b.focus();
          b.onkeydown = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "Escape") {
              settings();
              return;
            }
            if (!/^[a-z0-9]$/i.test(e.key)) return;
            let key = comboKey(e);
            if (commands.some(([k]) => k !== j && hot(k) === key)) {
              $("keyHint").textContent = "Already in use. Choose another key.";
              return;
            }
            ws.keys[j] = key;
            document
              .querySelectorAll("[data-tool]")
              .forEach((b) =>
                b.setAttribute("aria-keyshortcuts", hot(b.dataset.tool)),
              );
            storeAll();
            settings();
          };
          break;
        }
      }
    }
    function comboKey(e) {
      return (
        (e.ctrlKey || e.metaKey ? "ctrl+" : "") +
        (e.shiftKey ? "shift+" : "") +
        e.key.toLowerCase()
      );
    }
    document.addEventListener(
      "keydown",
      (e) => {
        if (
          dlg.open ||
          prefDlg.open ||
          news17.open ||
          $("inventoryDialog").open
        )
          return;
        if (painting) {
          if (e.key === "Escape") {
            cancelPaint();
            ignoreGroupClick = true;
            draw();
          }
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        if (
          $("dialog").open ||
          e.target.matches("input,select,textarea") ||
          e.altKey
        )
          return;
        const action = commands.find(([k]) => hot(k) === comboKey(e));
        if (action) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!e.repeat) runAction(action[0]);
          return;
        }
        if (e.key.length === 1 && commands.some((c) => c[2] === comboKey(e)))
          e.stopImmediatePropagation();
      },
      true,
    );
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-op]");
      if (!b) return;
      const op = b.dataset.op,
        id = b.closest("[data-doc]")?.dataset.doc;
      if (op === "switch") activate(id);
      else if (op === "closeDoc") closeDoc(id);
      else runAction(op);
    });
    function init6() {
      for (const b of [
        ...["undo", "redo", "pick", "trace", "hide", "dismissPanel"].map((id) =>
          $(id),
        ),
        ...$("selectChips").querySelectorAll("button"),
      ]) {
        let down = null,
          last = -1000;
        b.addEventListener("pointerdown", (e) => {
          down = e.pointerType === "touch" && e.isPrimary ? e.pointerId : null;
        });
        b.addEventListener("pointerup", (e) => {
          if (down !== e.pointerId || b.disabled) return;
          down = null;
          const r = b.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            return;
          last = performance.now();
          b.click();
        });
        b.addEventListener(
          "click",
          (e) => {
            if (
              e.detail &&
              performance.now() - last < 450 &&
              e.pointerType !== "mouse"
            )
              e.stopImmediatePropagation();
          },
          true,
        );
      }
      add("canvas", '<div id="legend6" hidden></div>', "beforebegin");
      $("a6").onclick = () => setAnalysis(true);
      $("c6").onclick = () => setAnalysis(false);
      add(
        "queryOptions",
        '<details id="advanced6"><summary>Advanced filters</summary><div class="adgrid"><select id="gift6" aria-label="Gifted status">' +
          opts(["All bee states", "Gifted", "Ungifted"]) +
          '</select><select id="lock6" aria-label="Lock status">' +
          opts(["All slots", "Locked", "Unlocked"]) +
          '</select><select id="mut6" aria-label="Filter by mutation">' +
          opts([
            "Any mutation",
            "Mutated",
            "No mutation",
            ...mutations.slice(1),
          ]) +
          '</select><input type="number" id="min6" min="1" max="25" placeholder="Min level" aria-label="Minimum level"><input type="number" id="max6" min="1" max="25" placeholder="Max level" aria-label="Maximum level"></div><label><input type="checkbox" id="highlight6"> Dim other bees on hive</label></details>',
      );
      $("beePane").addEventListener("input", (e) => {
        if (advKeys.includes(e.target.id)) {
          fold.clear();
          catalog();
        }
        board();
      });
      add(
        "viewOptions",
        '<label>Overlay<select id="map6">' +
          opts([
            "Off",
            "Level",
            "Gifted",
            "Mutation",
            "Bee color",
            "Rarity",
            "Combo use",
            "Unused bees",
          ]) +
          "</select></label>",
      );
      $("map6").onchange = () => {
        view(false);
        board();
      };
      $("keys").innerHTML = icon(gear);
      $("keys").onclick = settings;
      const expand6 = $("expand").onclick;
      $("expand").onclick = () => {
        if (mobile.matches) {
          $("bees").classList.toggle("tall6");
          $("expand").textContent = $("bees").classList.contains("tall6")
            ? "Shrink"
            : "Expand";
          return;
        }
        expand6();
      };
      $("br").addEventListener("click", () => board());
      $("left6").onclick = () => {
        ws.ui.noL = !ws.ui.noL;
        layout();
      };
      $("right6").onclick = () => {
        ws.ui.noR = !ws.ui.noR;
        layout();
      };
      for (const [id, k] of [
        ["bees", "left"],
        ["links", "right"],
      ]) {
        add(
          id,
          '<div class="handle6" role="separator" aria-label="Resize ' +
            id +
            '" tabindex="0" aria-orientation="vertical"></div>',
        );
        const h = $(id).lastElementChild;
        const resize = (v) => {
          ws.ui[k] = Math.round(
            Math.max(
              k === "left" ? 260 : 320,
              Math.min(k === "left" ? 480 : 560, innerWidth * 0.36, v),
            ),
          );
          cfg = { ...cfg, [k]: ws.ui[k] };
          layout();
          try {
            store.setItem(configKey, JSON.stringify(cfg));
          } catch {
            /* Optional browser preference is unavailable. */
          }
        };
        h.onpointerdown = (e) => {
          h.setPointerCapture(e.pointerId);
          h.onpointermove = (e) =>
            resize(k === "left" ? e.clientX : innerWidth - e.clientX);
        };
        h.onlostpointercapture = () => (h.onpointermove = null);
        h.onkeydown = (e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key))
            resize(
              $(id).offsetWidth +
                (e.key === "ArrowLeft" ? -10 : 10) * (k === "left" ? 1 : -1),
            );
        };
      }
      const tabs = $("tabList");
      tabs.addEventListener(
        "wheel",
        (e) => {
          if (e.ctrlKey || e.deltaX || tabs.scrollWidth <= tabs.clientWidth)
            return;
          tabs.scrollLeft += e.deltaY * (e.deltaMode ? 32 : 1);
          e.preventDefault();
        },
        { passive: false },
      );
      let dragging;
      $("tabList").ondragstart = (e) => {
        dragging = e.target.closest("[data-doc]").dataset.doc;
        e.dataTransfer.setData("text/plain", dragging);
      };
      $("tabList").ondragover = (e) => e.preventDefault();
      $("tabList").ondrop = (e) => {
        e.preventDefault();
        let i = ws.docs.findIndex((d) => d.id === dragging),
          j = ws.docs.findIndex(
            (d) => d.id === e.target.closest("[data-doc]")?.dataset.doc,
          );
        if (i >= 0 && j >= 0) {
          ws.docs.splice(j, 0, ws.docs.splice(i, 1)[0]);
          renderTabs();
          storeAll();
        }
      };
      $("tabList").onkeydown = (e) => {
        if (!e.altKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        const i = ws.docs.findIndex(
            (d) => d.id === e.target.closest("[data-doc]")?.dataset.doc,
          ),
          j = i + (e.key === "ArrowLeft" ? -1 : 1);
        if (i < 0 || !ws.docs[j]) return;
        e.preventDefault();
        ws.docs.splice(j, 0, ws.docs.splice(i, 1)[0]);
        renderTabs();
        storeAll();
        $("tabList").children[j].firstElementChild.focus();
      };
      $("tabList").ondblclick = (e) => {
        if (e.target.dataset.op === "switch") titleMode(true);
      };
      $("dismissPanel").onclick = () => panel("");
      for (const id of ["bees", "links"]) {
        const sheet = $(id),
          head = sheet.querySelector(".panelTitle"),
          grip = head.querySelector(".sheetGrip");
        let drag, moved;
        grip.onclick = (e) => {
          if (!e.detail || !moved) panel("");
        };
        head.onpointerdown = (e) => {
          if (
            !mobile.matches ||
            !e.isPrimary ||
            e.button !== 0 ||
            (e.target.closest("button") && e.target !== grip)
          )
            return;
          moved = false;
          drag = { id: e.pointerId, y: e.clientY };
          e.target.setPointerCapture(e.pointerId);
        };
        head.onpointermove = (e) => {
          if (drag?.id !== e.pointerId) return;
          if (Math.abs(e.clientY - drag.y) > 6) moved = true;
          sheet.style.transform = `translateY(${Math.max(0, e.clientY - drag.y)}px)`;
        };
        head.onlostpointercapture =
          head.onpointercancel =
          head.onpointerup =
            (e) => {
              if (drag?.id !== e.pointerId) return;
              const d = e.clientY - drag.y;
              drag = null;
              sheet.style.transform = "";
              if (e.type !== "pointerup") return;
              if (d > 36) panel("");
              if (d < -40) sheet.classList.toggle("tall6");
            };
      }
      // Measure from the original board, so a parallel swipe also works at fit.
      let pair = null;
      const fingers = new Map();
      const measurePair = ([a, b]) => ({
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
        distance: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
      });
      window.addEventListener(
        "pointerdown",
        (e) => {
          if (e.pointerType !== "touch" || !boxEl.contains(e.target)) return;
          if (e.isPrimary) {
            fingers.clear();
            pair = null;
          }
          fingers.set(e.pointerId, e);
          if (fingers.size < 2) return;
          e.stopImmediatePropagation();
          if (fingers.size > 2) return;
          for (const id of fingers.keys()) boxEl.setPointerCapture(id);
          e.preventDefault();
          endPan({ type: "pointercancel" });
          ignoreGroupClick = true;
          const redraw = painting?.n || gesture;
          cancelPaint();
          clearGesture();
          if (redraw) draw();
          pair = {
            ...measurePair(fingers.values()),
            zoom,
            rect: svg.getBoundingClientRect(),
            frame: null,
          };
        },
        { capture: true, passive: false },
      );
      window.addEventListener(
        "pointermove",
        (e) => {
          if (!fingers.has(e.pointerId)) return;
          fingers.set(e.pointerId, e);
          if (!pair) return;
          e.stopImmediatePropagation();
          e.preventDefault();
          if (fingers.size !== 2) return;
          // Browsers deliver one pointer event per finger. Read both once per frame.
          pair.frame ??= requestAnimationFrame(renderPair);
        },
        { capture: true, passive: false },
      );
      function renderPair() {
        if (!pair) return;
        pair.frame = null;
        if (fingers.size !== 2) return;
        const next = measurePair(fingers.values());
        // Ignore small changes in finger spacing during a two-finger pan.
        const pinch =
          Math.abs(next.distance - pair.distance) >
          Math.max(10, pair.distance * 0.06);
        if (pinch || zoom !== pair.zoom) {
          zoom = !pinch
            ? pair.zoom
            : Math.min(
                3,
                Math.max(
                  1,
                  (pair.zoom * next.distance) / Math.max(1, pair.distance),
                ),
              );
          sizeBoard();
        }
        const r = svg.getBoundingClientRect(),
          origin = pair.rect;
        const x =
          pair.x +
          ((next.x - pair.x) * cfg.pan) / 100 -
          ((pair.x - origin.left) * r.width) / origin.width;
        const y =
          pair.y +
          ((next.y - pair.y) * cfg.pan) / 100 -
          ((pair.y - origin.top) * r.height) / origin.height;
        panTo(
          boxEl.scrollLeft - px + r.left - x,
          boxEl.scrollTop - py + r.top - y,
        );
      }
      for (const event of ["pointerup", "pointercancel"])
        window.addEventListener(
          event,
          (e) => {
            if (!fingers.has(e.pointerId)) return;
            if (pair?.frame != null) {
              window.cancelAnimationFrame(pair.frame);
              renderPair();
            }
            fingers.delete(e.pointerId);
            if (!pair) return;
            ignoreGroupClick = true;
            e.stopImmediatePropagation();
            if (!fingers.size) pair = null;
          },
          true,
        );
      window.addEventListener("blur", () => {
        pair = null;
        fingers.clear();
      });
      try {
        const raw = store.getItem(configKey);
        if (raw) cfg = parseCfg(JSON.parse(raw));
      } catch {
        /* Optional browser preference is unavailable. */
      }
      function readWorkspace(raw) {
        const data = JSON.parse(raw);
        if (
          !data?.docs?.length ||
          !data.docs.some((d) => d.id === data.active) ||
          !["docs", "closed", "snaps", "saved", "favs"].every((k) =>
            Array.isArray(data[k]),
          ) ||
          !data.ui ||
          !data.keys
        )
          throw Error();
        for (const d of [...data.docs, ...data.closed]) {
          if (!d.id || typeof d.name !== "string" || !Array.isArray(d.log))
            throw Error();
          unpack(d.state);
          for (const entry of d.log) unpack(entry.state);
          for (const f of [...(d.history || []), ...(d.redo || [])]) unpack(f);
        }
        for (const snap of data.snaps) unpack(snap.state);
        ws = data;
        ws.favs.forEach((v) => fav.add(v));
        if (Array.isArray(ws.gearFavorites))
          gearCatalog.restore(ws.gearFavorites);
        ws.saved.forEach((i) => saved.add(i));
        Object.assign(prefs, ws.prefs);
        Object.assign(brush, ws.brush);
      }
      try {
        const raw = store.getItem(keyStore);
        if (raw !== null) readWorkspace(raw);
      } catch {
        try {
          const previous = store.recover();
          if (!previous) throw Error();
          readWorkspace(previous);
          store.acceptRecovery();
          requestAnimationFrame(() =>
            notice8(
              tr10("Recovered the previous local save. Export a backup."),
            ),
          );
        } catch {
          readError = true;
        }
      }
      if (!abc.split("").includes(brush.code)) brush.code = "B";
      if (!ws.docs.length) {
        create("My hive", starterHive(), false);
      }
      if (cfg.start === "Blank hive") {
        ws.active = create(cfg.newName, blank(), false).id;
      }
      ready = true;
      configApply(false);
      activate(ws.active || ws.docs[0].id);
      document.addEventListener("click", (e) => {
        if (e.target.closest("[data-star],[data-pref]")) storeAll();
      });
      window.addEventListener("pagehide", storeAll);
    }

    let adding = null;
    const controls9 = document.createElement("div");
    controls9.id = "placeActions";
    controls9.hidden = true;
    controls9.innerHTML = [
      ["accept9", "Confirm placement", "M4 12l5 5L20 6"],
      [
        "move9",
        "Move again",
        "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4",
      ],
      ["cancel9", "Cancel placement", "M6 6l12 12M18 6L6 18"],
    ]
      .map(
        ([id, name, d]) =>
          '<button id="' +
          id +
          '" aria-label="' +
          name +
          '" title="' +
          name +
          '">' +
          icon(d) +
          "</button>",
      )
      .join("");
    $("stage").append(controls9);
    function stopAdd(msg = "Placement cancelled") {
      if (!adding) return;
      clear();
      board(msg);
      syncHighlight();
    }
    function armCombo(r, origin = -1) {
      clear();
      tool = "v";
      renderStrip();
      back();
      view(false);
      const plans = comboPlans(r);
      if (!plans.length) {
        board("No valid placement. Check locked slots.");
        return;
      }
      adding = { r, plans, index: -1, paused: false, donors: [] };
      boxEl.focus({ preventScroll: true });
      if (origin >= 0) hoverAdd(origin);
      else board();
      syncHighlight();
    }
    function hoverAdd(i) {
      if (!adding || adding.paused || adding.index === i) return;
      const { plans } = adding;
      adding.index = i;
      adding.choice = bestPlan(plans, i);
      board();
    }
    function position9() {
      if (!adding?.paused || controls9.hidden) return;
      const rect = boxEl.getBoundingClientRect(),
        stage = $("stage").getBoundingClientRect();
      const cells = adding.choice.path.map((j) =>
        cell(j).getBoundingClientRect(),
      );
      const w = $("accept9").offsetWidth,
        g = 6;
      const left = Math.min(...cells.map((r) => r.left)),
        right = Math.max(...cells.map((r) => r.right)),
        top = Math.min(...cells.map((r) => r.top)),
        bottom = Math.max(...cells.map((r) => r.bottom));
      const x0 = rect.left + 3,
        x1 = rect.left + boxEl.clientWidth - w - 3,
        y0 = rect.top + 3,
        y1 = rect.top + boxEl.clientHeight - w - 3;
      const clamp = (a, v, b) => Math.max(a, Math.min(v, b));
      let y = clamp(y0, (top + bottom - w) / 2, y1 - w - g),
        x = left - g - w,
        z = right + g;
      const place = (id, x, y) => {
        const el = $(id);
        el.style.left = clamp(x0, x, x1) - stage.left + "px";
        el.style.top = clamp(y0, y, y1) - stage.top + "px";
      };
      if (x >= x0 && z <= x1) {
        place("accept9", x, y);
        place("move9", x, y + w + g);
        place("cancel9", z, y);
      } else if (
        right + g + 2 * w + g <= x1 + w ||
        left - 2 * w - 2 * g >= x0
      ) {
        x = right + g + 2 * w + g <= x1 + w ? right + g : left - 2 * w - 2 * g;
        place("accept9", x, y);
        place("move9", x, y + w + g);
        place("cancel9", x + w + g, y);
      } else {
        const below = y1 + w - bottom >= top - y0;
        y = below ? bottom + g : top - 2 * w - 2 * g;
        x = clamp(x0, (left + right) / 2 - w - g, x1 - w - g);
        place("accept9", x, y);
        place("move9", x, y + w + g);
        place("cancel9", x + w + g, y);
      }
    }
    function showAdd() {
      const { r, choice: o, index: i, paused, donors } = adding;
      controls9.hidden = !paused;
      $("cancel").hidden = true;
      $("status").textContent =
        r.title +
        " · " +
        (o ? "Click a slot to pause" : i < 0 ? "Choose a slot" : "No fit here");
      if (!o) return;
      const { path, src } = o;

      const targets = path.map((j, k) =>
        comboTraits(r, k, src[k] < 0 ? fresh() : traits[src[k]]),
      );
      if (paused) {
        $("accept9").disabled = false;
        const replaced = donors
          .filter((j) => hive[j] !== "-")
          .map((j) => label(j) + " " + nameOf(hive[j]));
        $("status").textContent =
          r.title +
          " · " +
          (replaced.length
            ? tr10("Replaces") + " " + replaced.join(", ")
            : path.map(label).join(" · "));
      } else if (mobile.matches)
        $("status").textContent = r.title + " · Tap a slot to pause";
      svg.querySelectorAll("[data-cell]").forEach((el) => {
        el.style.opacity = ".28";
      });
      svg
        .querySelectorAll(".comboContour")
        .forEach((el) => (el.style.opacity = ".15"));
      const shape = path
        .map(
          (j, k) =>
            '<g transform="translate(' +
            point(j) +
            ')">' +
            face(r.cells[k][0]) +
            statArt(targets[k]) +
            '<polygon points="49,0 24.5,42 -24.5,42 -49,0 -24.5,-42 24.5,-42" stroke="#ffca5d" stroke-width="5" fill="none" stroke-dasharray="9 4"/>' +
            '<rect x="-23" y="-34" width="46" height="21" rx="6" fill="#0c1931"/><text y="-18" font-size="16" font-weight="700" text-anchor="middle" fill="white">' +
            label(j) +
            "</text></g>",
        )
        .join("");
      svg.insertAdjacentHTML(
        "beforeend",
        '<g pointer-events="none" id="placing8">' + shape + "</g>",
      );
      if (prefs.levels) {
        const values = hive.slice(),
          data = traits.slice();
        path.forEach((j, k) => {
          values[j] = r.cells[k][0];
          data[j] = targets[k];
        });
        levelLayer(values, data);
        let n = 0;
        values.forEach((v, j) => {
          if (v !== "-")
            $("levelLayer").children[n++].style.opacity = path.includes(j)
              ? "1"
              : cell(j).style.opacity;
        });
      }
      if (paused) {
        const changes = [];
        if (r.gift)
          changes.push(
            tr10("Gifted") +
              " ×" +
              r.cells.filter(([v]) => r.gift.includes(v)).length,
          );
        if (r.mut) changes.push(tr10(r.mut) + " ×" + path.length);
        if (changes.length)
          $("status").textContent +=
            " · " + tr10("Auto setup") + ": " + changes.join(", ");
        position9();
      }
    }
    function comboPlans(r, drag = false) {
      busy11 = new Set(recipes.flatMap((x) => x.hits.flat()));
      return r.paths
        .filter(
          (path) =>
            !drag || path.every((i) => !busy11.has(i) && !locked.has(i)),
        )
        .map((path) => makePlan(r, path, true, drag))
        .filter(Boolean);
    }
    function bestPlan(plans, i) {
      const score = (o) =>
        o.src.reduce((n, v, k) => n + Number(v === o.path[k]), 0);
      return plans
        .filter((o) => o.path.includes(i))
        .sort(
          (a, b) =>
            Number(b.path[0] === i) - Number(a.path[0] === i) ||
            score(b) - score(a),
        )[0];
    }
    function donorsFor(plan) {
      // Reserve empty spaces before replacing any bees. Only occupied target cells may be consumed.
      const { path, src, missing, pool } = plan;
      const local = path.filter((j) => !src.includes(j));
      const rank = (j) =>
        hive[j] === "-"
          ? 0
          : busy11.has(j)
            ? 3
            : traits[j].gifted ||
                traits[j].mutation ||
                groups.Event.includes(hive[j])
              ? 2
              : 1;
      const free = pool.filter((j) => hive[j] === "-" && !path.includes(j));
      const chosen = [
        ...local.filter((j) => !rank(j)),
        ...free,
        ...local.filter((j) => rank(j)).sort((a, b) => rank(a) - rank(b)),
      ].slice(0, missing.length);
      const spare = chosen.filter((j) => !missing.some((k) => path[k] === j));
      return missing.map((k) =>
        chosen.includes(path[k]) ? path[k] : spare.shift(),
      );
    }
    function plannedFrame(o, donors) {
      const { r, path, missing, src } = o;
      const frame = snapshot();
      const raw = traits.slice(),
        from = src.slice(),
        input = hive.slice();
      missing.forEach((k, n) => {
        const j = donors[n];
        from[k] = j;
        input[j] = r.cells[k][0];
        raw[j] = fresh();
      });
      const configured = relocate(raw, from, path);
      path.forEach((j, k) => {
        configured[j] = comboTraits(r, k, configured[j]);
      });
      for (const i of donors) {
        if (hive[i] === "-") continue;
        const { beequip, ...t } = traits[i];
        frame.inventory = [
          ...withoutGear(frame.inventory, { beequip }),
          { kind: "bees", code: hive[i], ...t },
        ];
      }
      return {
        ...frame,
        h: relocate(input, from, path),
        traits: configured,
        preferred: { r, p: path },
      };
    }
    function commitAdd(i) {
      if (!adding) return;
      if (adding.paused) return;
      hoverAdd(i);
      const o = adding.choice;
      if (!o) return;
      const applyChoice = (plan) => {
        adding.choice = plan;
        adding.paused = true;
        adding.donors = donorsFor(plan);
        current = i;
        board();
      };
      chooseReuse(o, applyChoice, adding);
    }
    function chooseReuse(o, applyChoice, session = null) {
      if (!o.reuseSlots.length || cfg.reuse === "Use old") {
        applyChoice(o);
        return;
      }
      const alt = makePlan(o.r, o.path, false, !session);
      if (!alt) {
        applyChoice(o);
        return;
      }
      if (cfg.reuse === "Add new") {
        applyChoice(alt);
        return;
      }
      if (session) session.paused = true;
      modal(
        tr10("Reuse bees?"),
        "<p>" +
          tr10(
            "Some bees needed for this combo are unused in your hive. Would you like to use them?",
          ) +
          '</p><div id="reuse11">' +
          o.reuseSlots
            .map(
              (j) =>
                "<div>" +
                svgFace(hive[j]) +
                "<b>" +
                nameOf(hive[j]) +
                "</b><small>" +
                label(j) +
                "</small></div>",
            )
            .join("") +
          '</div><div class="row"><button id="old11" class="gold6">' +
          tr10("Use old") +
          '</button><button id="new11">' +
          tr10("Add new") +
          "</button></div>",
      );
      let chosen = false;
      const select = (plan) => {
        chosen = true;
        dlg.close();
        if (!session || adding === session) applyChoice(plan);
      };
      $("old11").onclick = () => select(o);
      $("new11").onclick = () => select(alt);
      dlg.addEventListener(
        "close",
        () => {
          if (!chosen && session && adding === session) {
            adding.paused = false;
            adding.index = -1;
            adding.choice = null;
            board();
          }
        },
        { once: true },
      );
    }
    $("accept9").onclick = () => {
      if (!adding?.paused) return;
      const { choice, donors, index } = adding;
      if (donors.length !== choice.missing.length) return;
      current = index;
      commitInventory(plannedFrame(choice, donors), "Placed " + choice.r.title);
    };
    $("move9").onclick = () => {
      if (!adding) return;
      adding.choice = adding.plans.find((p) => p.path === adding.choice.path);
      adding.paused = false;
      adding.donors = [];
      controls9.hidden = true;
      boxEl.focus({ preventScroll: true });
      board();
    };
    $("cancel9").onclick = () => stopAdd();
    boxEl.addEventListener("scroll", position9);
    new ResizeObserver(position9).observe(boxEl);
    boxEl.addEventListener("pointermove", (e) => {
      if (adding && !pan && e.pointerType === "mouse") {
        const i = targetAt(e);
        hoverAdd(Number.isInteger(i) ? i : -1);
      }
    });
    boxEl.addEventListener("pointerleave", () => hoverAdd(-1));
    boxEl.addEventListener(
      "pointerdown",
      (e) => {
        if (adding && e.button !== 1) e.stopImmediatePropagation();
      },
      true,
    );
    boxEl.addEventListener(
      "click",
      (e) => {
        if (!adding) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const i = e.target.closest("[data-cell]")?.dataset.cell;
        if (i == null) stopAdd();
        else commitAdd(+i);
      },
      true,
    );
    document.addEventListener(
      "contextmenu",
      (e) => {
        if (adding && !dlg.open) {
          e.stopImmediatePropagation();
          e.preventDefault();
          stopAdd();
        }
      },
      true,
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (!adding || e.target.closest("input,textarea,select") || dlg.open)
          return;
        if (e.key === "Enter" && document.activeElement === boxEl) {
          e.preventDefault();
          if (adding.paused) $("accept9").click();
          else commitAdd(adding.index >= 0 ? adding.index : current);
        }
      },
      true,
    );

    const handles8 = new Map(),
      flag8 = [
        "levels",
        "gifts",
        "mutations",
        "locks",
        "grid",
        "dim",
        "favOnly",
      ];
    const fileName8 = (n) =>
      // eslint-disable-next-line no-control-regex -- strip filename control characters
      (n.replace(/[<>:"/\\|?*\x00-\x1F]/g, "-").trim() || "Hive").slice(0, 75);
    function notice8(s) {
      $("status").textContent = s;
      $("notice8").textContent = s;
      $("notice8").hidden = false;
      clearTimeout(notice8.timer);
      notice8.timer = setTimeout(() => ($("notice8").hidden = true), 3200);
    }
    function download8(blob, name) {
      const a = document.createElement("a");
      a.download = name;
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    }
    function recent8(name, x) {
      ws.recent8 = [
        { name, x, time: stamp() },
        ...(ws.recent8 || []).filter((y) => y.name !== name),
      ].slice(0, 8);
      storeAll();
    }
    function project8() {
      return {
        format: "bsscomb",
        version: 3,
        name: hiveTitle,
        description: doc().description || "",
        modified: stamp(),
        state: projectFrame(pack(snapshot()), recipes),
        display: { ...prefs, overlays, coords, zoom },
        favorites: [...saved].map((i) => recipes[i].id),
        snapshots: ws.snaps
          .filter((s) => s.owner === ws.active)
          .map((s) => {
            const copy = {
              ...s,
              state: projectFrame(pack(unpack(s.state)), recipes),
            };
            delete copy.owner;
            return copy;
          }),
      };
    }
    function projectView8() {
      const v = doc()?.display;
      if (!v) return;
      for (const k of flag8)
        if (typeof v[k] === "boolean") {
          prefs[k] = v[k];
          $("viewOptions")
            .querySelector('[data-pref="' + k + '"]')
            ?.setAttribute("aria-pressed", String(v[k]));
        }
      coords = !!v.coords;
      overlays = v.overlays !== false;
      if (Array.isArray(doc().combos)) {
        saved.clear();
        doc().combos.forEach((id) => {
          const j = recipes.findIndex((r) => r.id === id);
          if (j >= 0) saved.add(j);
        });
      }
      if (Number.isFinite(v.zoom)) changeZoom(v.zoom);
      board();
      library();
    }
    function stash8() {
      if (!ready || !doc()) return;
      doc().display = { ...prefs, coords, overlays, zoom };
      doc().combos = [...saved].map((i) => recipes[i].id);
    }
    function clean8(x) {
      if (
        !x ||
        typeof x !== "object" ||
        (x.format && x.format !== "bsscomb") ||
        (x.version != null &&
          x.version !== 1 &&
          !(x.version === 3 && x.format === "bsscomb"))
      )
        throw Error("Unsupported file type or version.");
      const text = (s, n = 120) => (typeof s === "string" ? s.slice(0, n) : "");
      const readFrame = (frame) =>
        pack(unpack(x.version === 3 ? workspaceFrame(frame, recipes) : frame));
      const state = readFrame(x.state || x),
        name = text(x.name, 60) || "Imported hive";
      if (x.format !== "bsscomb") return { name, state, version: 1 };
      const list =
        x.snapshots === undefined && x.version !== 3 ? [] : x.snapshots;
      if (!Array.isArray(list) || list.length > 200)
        throw Error("Invalid snapshot collection.");
      const snapshots = list.map((s) => ({
        name: text(s.name) || "Snapshot",
        folder: text(s.folder) || "Snapshots",
        tags: text(s.tags),
        desc: text(s.desc),
        time: text(s.time) || stamp(),
        fav: !!s.fav,
        state: readFrame(s.state),
      }));
      const display = {};
      for (const k of [...flag8, "overlays", "coords"])
        if (typeof x.display?.[k] === "boolean") display[k] = x.display[k];
      if (Number.isFinite(x.display?.zoom))
        display.zoom = Math.max(1, Math.min(3, x.display.zoom));
      return {
        version: 1,
        format: "bsscomb",
        state,
        name,
        description: text(x.description, 600),
        snapshots,
        display,
        favorites: recipes
          .filter(
            (r) => Array.isArray(x.favorites) && x.favorites.includes(r.id),
          )
          .map((r) => r.id),
      };
    }
    function load8(p, name) {
      dlg.close();
      back();
      create(p.name, p.state);
      if (p.format) {
        const d = doc();
        d.description = p.description;
        d.display = p.display;
        d.combos = p.favorites;
        ws.snaps.unshift(...p.snapshots.map((s) => ({ ...s, owner: d.id })));
        projectView8();
      }
      recent8(name, p);
      notice8("Opened " + p.name + " in a new tab");
    }
    function openInput(text, name) {
      const projects = translateFile(text).map(clean8);
      for (const project of projects) load8(project, name);
    }
    async function read8(file) {
      try {
        if (!file) return;
        if (file.size > 8000000) throw Error("File exceeds 8 MB.");
        openInput(await file.text(), file.name);
      } catch (err) {
        const msg = "Could not open file. " + err.message;
        if (dlg.open && $("saveInfo")) $("saveInfo").textContent = msg;
        else notice8(msg);
      }
    }
    async function save8(as = false) {
      let d = doc(),
        x = project8(),
        name = fileName8(d.name) + ".bssc",
        blob = new Blob([JSON.stringify(x, null, 2)], {
          type: "application/json",
        });
      if (blob.size > 8000000 || x.snapshots.length > 200) {
        notice8("Project too large. Export the current hive as JSON.");
        return;
      }
      let handle = as ? null : handles8.get(d.id),
        written = false;
      if (window.showSaveFilePicker || handle) {
        try {
          if (!handle)
            handle = await window.showSaveFilePicker({
              suggestedName: name,
              types: [
                {
                  description: "bsscomb project",
                  accept: { "application/json": [".bssc"] },
                },
              ],
            });
          const out = await handle.createWritable();
          await out.write(blob);
          await out.close();
          handles8.set(d.id, handle);
          name = handle.name;
          written = true;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      if (!written) download8(blob, name);
      recent8(name, x);
      notice8((written ? "Saved " : "Download requested · ") + name);
    }
    function recentPage8() {
      modal(
        "Recent files",
        "<p>Local copies from when you last opened or saved each file.</p>" +
          ((ws.recent8 || [])
            .map(
              (s, i) =>
                '<div class="entry6"><div><b>' +
                esc(s.name) +
                "</b><small>" +
                date(s.time) +
                "</small></div>" +
                btn("recent8:" + i, "Open copy") +
                "</div>",
            )
            .join("") || "<p>No recent files yet.</p>"),
      );
    }
    function details8() {
      modal(
        "Project details",
        '<form id="meta8"><label>Name<input id="name8" maxlength="60" required></label><label>Description<textarea id="desc8" maxlength="600" rows="4"></textarea></label><button class="gold6">Done</button></form>',
      );
      $("name8").value = hiveTitle;
      $("desc8").value = doc().description || "";
      $("meta8").onsubmit = (e) => {
        e.preventDefault();
        const v = $("name8").value.trim();
        if (!v) return;
        hiveTitle = doc().name = v;
        doc().description = $("desc8").value.trim();
        titleMode(false);
        renderTabs();
        storeAll();
        dlg.close();
      };
    }

    function image8(config, badges) {
      const {
        bg,
        gifts,
        levels,
        mutations,
        lines,
        info,
        title,
        ids,
        width,
        ratio,
        roster,
        combos,
        solid,
        second,
      } = config;
      const { kpi, active, g } = stats(snapshot());
      const { qty, mark, hb, cb, sortBee } = config;
      const custom = ratio === "Custom",
        target = custom
          ? width / config.height
          : { Square: 1, Landscape: 16 / 9, Portrait: 4 / 5 }[ratio];
      const top = title ? 76 : 22,
        footer = 54,
        stat = info ? 90 : 0,
        boardW = 442,
        limit = 932 + stat;
      const ctx = document.createElement("canvas").getContext("2d");
      function wrap(t, w, size) {
        ctx.font = "600 " + size + 'px "Segoe UI",Arial,sans-serif';
        const out = [];
        for (const word of t.split(/\s+/)) {
          const last = out.at(-1);
          if (last && ctx.measureText(last + " " + word).width < w - 10)
            out[out.length - 1] += " " + word;
          else out.push(word);
        }
        return out;
      }
      const bees15 = (roster ? species.filter((s) => counts[s.code]) : []).sort(
        (a, b) =>
          (sortBee === "Quantity"
            ? counts[b.code] - counts[a.code]
            : sortBee === "Rarity"
              ? rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity)
              : 0) || a.name.localeCompare(b.name),
      );
      const beeRows = bees15.map((s) => {
        const gifted = g.includes(s.code),
          bonus = hb
            ? wrap(gifted ? tr10(bonuses[abc.indexOf(s.code)]) : "—", 246, 16)
            : [];
        return { s, gifted, bonus, h: Math.max(44, bonus.length * 21 + 14) };
      });
      const comboRows = (combos ? active : []).map((r) => {
        const bonus = cb ? wrap(tr10(r.effect), 403, 17) : [];
        return { r, bonus, h: 39 + bonus.length * 23 };
      });
      const columns = [];
      const tw = 194 + (qty ? 60 : 0) + (hb ? 250 : 0);

      function nextColumn() {
        const c = { w: 0, h: 0, blocks: [] };
        columns.push(c);
        return c;
      }
      for (const [kind, items, head, wide] of [
        ["bees", beeRows, 84, tw],
        ["combos", comboRows, 56, 408],
      ]) {
        if (!items.length) continue;
        let c = columns.at(-1);
        if (!c || c.h + head + items.reduce((v, i) => v + i.h, 0) + 14 > limit)
          c = nextColumn();
        let block = null;
        for (const item of items) {
          if (block && c.h + item.h > limit) {
            c = nextColumn();
            block = null;
          }
          if (!block) {
            c.w = Math.max(c.w, wide);
            if (c.h) c.h += 14;
            block = { kind, y: c.h, rows: [] };
            c.blocks.push(block);
            c.h += head;
          }
          block.rows.push({ ...item, y: c.h });
          c.h += item.h;
        }
      }
      let W = 462,
        H = top + limit + footer;
      const narrow = target && target < 0.72;
      if (narrow) {
        W = Math.max(W, ...columns.map((c) => c.w + 52));
        for (const c of columns) {
          c.x = (W - c.w) / 2;
          c.y = H - footer + 12;
          H += c.h + 18;
        }
      } else
        for (const c of columns) {
          c.x = W + 12;
          c.y = top;
          W += c.w + 42;
        }
      const side = columns.length && !narrow;
      const height = custom
        ? config.height
        : Math.round(width / (target || W / H));
      const scale = Math.min(width / W, height / H);
      const vw = width / scale,
        vh = height / scale;
      const background =
        bg === "White"
          ? "#ffffff"
          : bg === "Dark"
            ? "#0c1018"
            : bg === "Transparent"
              ? "#121925"
              : solid;
      const lum = (c) =>
        [0.299, 0.587, 0.114].reduce(
          (v, k, i) => v + k * parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16),
          0,
        );
      const light = lum(background) > 150,
        ink8 = light ? "#152034" : "#f7f9ff",
        muted = light ? "#3b506e" : "#cedbf0";
      const text8 = (x, y, t, size, col = ink8, w = 600, anchor = "start") =>
        '<text x="' +
        x +
        '" y="' +
        y +
        '" text-anchor="' +
        anchor +
        '" fill="' +
        col +
        '" font-size="' +
        size +
        '" font-weight="' +
        w +
        '" font-family="Segoe UI,Arial,sans-serif" ' +
        (bg === "Transparent" || bg === "Gradient"
          ? 'paint-order="stroke" stroke="' +
            background +
            '" stroke-width="3" stroke-linejoin="round"'
          : "") +
        ">" +
        esc(String(t)) +
        "</text>";
      const rect = (x, y, w, h, c, rx = 0) =>
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" rx="' +
        rx +
        '" fill="' +
        c +
        '"/>';
      let art = "";
      if (bg !== "Transparent") art += rect(0, 0, vw, vh, background);
      if (bg === "Gradient")
        art +=
          '<defs><linearGradient id="wash13" x2="1" y2="1"><stop stop-color="' +
          solid +
          '"/><stop offset="1" stop-color="' +
          second +
          '"/></linearGradient></defs>' +
          rect(0, 0, vw, vh, "url(#wash13)");
      if (bg === "Dots")
        art +=
          '<defs><pattern id="grid13" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="' +
          muted +
          '" opacity=".24"/></pattern></defs>' +
          rect(0, 0, vw, vh, "url(#grid13)");
      art +=
        '<g transform="translate(' + (vw - W) / 2 + " " + (vh - H) / 2 + ')">';
      if (title)
        art += text8(
          W / 2,
          48,
          hiveTitle,
          Math.min(32, ((W - 50) / Math.max(1, hiveTitle.length)) * 1.32),
          ink8,
          750,
          "middle",
        );
      const group = (i, s) =>
        '<g transform="translate(' + point(i) + ')">' + s + "</g>";
      art +=
        '<g transform="translate(' +
        ((side ? boardW : W) / 2 - 150) +
        " " +
        (top + 50) +
        ')">';
      art += hive
        .map((v, i) =>
          group(
            i,
            v === "-"
              ? '<polygon points="46,0 23,39 -23,39 -46,0 -23,-39 23,-39" fill="#354462" fill-opacity=".3" stroke="#53617c" stroke-width="2"/>'
              : face(v) +
                  (gifts && traits[i].gifted
                    ? '<polygon points="46,0 23,39 -23,39 -46,0 -23,-39 23,-39" fill="none" stroke="#ffed30" stroke-width="5" stroke-linejoin="round"/>'
                    : ""),
          ),
        )
        .join("");
      if (lines)
        art += recipes
          .map((r) => r.hits.map((p) => outline(r, p)).join(""))
          .join("");
      art += hive
        .map((v, i) =>
          group(
            i,
            (ids
              ? '<rect x="-21" y="-34" width="42" height="19" rx="6" fill="#0d1627"/><text fill="white" font-size="14" font-family="Arial,sans-serif" text-anchor="middle" y="-20">' +
                label(i) +
                "</text>"
              : "") +
              (levels && v !== "-" ? numberArt(traits[i], mutations) : "") +
              (config.beequips ? badges[i] : ""),
          ),
        )
        .join("");
      art += "</g>";

      if (info) {
        art += rect(
          (side ? 0 : (W - 462) / 2) + 14,
          top + 932,
          boardW - 15,
          74,
          light ? "#e8eef8" : "#1d293c",
          13,
        );
        ["Bees", "Gifted", "Avg level", "Combos"].forEach(
          (k, i) =>
            (art +=
              text8(
                (side ? 0 : (W - 462) / 2) + 68 + i * 104,
                top + 963,
                kpi[k],
                24,
                ink8,
                700,
                "middle",
              ) +
              text8(
                (side ? 0 : (W - 462) / 2) + 68 + i * 104,
                top + 988,
                tr10(k),
                14,
                muted,
                500,
                "middle",
              )),
        );
      }
      const inkBonus = (() => {
        const luminance = (hex) =>
          [0.2126, 0.7152, 0.0722].reduce((s, k, i) => {
            const c = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
            return (
              s + k * (c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            );
          }, 0);
        const a = luminance(background),
          b = luminance(config.bonus);
        if (
          !config.autoInk ||
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5
        )
          return config.bonus;
        const dest = a > 0.179 ? 0 : 255;
        for (let i = 1; i <= 20; i++) {
          const adjusted =
            "#" +
            [1, 3, 5]
              .map((j) =>
                Math.round(
                  parseInt(config.bonus.slice(j, j + 2), 16) * (1 - i / 20) +
                    (dest * i) / 20,
                )
                  .toString(16)
                  .padStart(2, "0"),
              )
              .join("");
          const t = luminance(adjusted);
          if ((Math.max(a, t) + 0.05) / (Math.min(a, t) + 0.05) >= 4.5)
            return adjusted;
        }
        return light ? "#000000" : "#ffffff";
      })();
      for (const col of columns) {
        const x = col.x,
          bx = x + 194 + (qty ? 60 : 0);
        for (const block of col.blocks) {
          const y = col.y + block.y,
            table = block.kind === "bees";
          if (block.y)
            art += '<g opacity=".32">' + rect(x, y, col.w, 1.5, muted) + "</g>";
          art += text8(
            x,
            y + 33,
            tr10(table ? "Bee composition" : "Active combos"),
            23,
            ink8,
            700,
          );
          if (table) {
            art += text8(x, y + 68, tr10("Bee"), 15, muted);
            if (qty)
              art += text8(
                x + 211,
                y + 68,
                tr10("Qty"),
                15,
                muted,
                600,
                "middle",
              );
            if (hb) art += text8(bx, y + 68, tr10("Hive bonus"), 15, muted);
          }
          for (const item of block.rows) {
            const yy = col.y + item.y;
            if (table) {
              const { s, gifted, bonus, h } = item,
                cy = yy + h / 2;
              art +=
                '<g transform="translate(' +
                (x + 19) +
                " " +
                cy +
                ') scale(.36)">' +
                face(s.code) +
                (gifted && mark
                  ? '<polygon points="48,0 24,41 -24,41 -48,0 -24,-41 24,-41" fill="none" stroke="#ffcf38" stroke-width="6"/>'
                  : "") +
                "</g>";
              art += text8(x + 47, cy + 6, s.name, 17, ink8, 600);
              ctx.font = "600 17px Segoe UI,Arial,sans-serif";
              if (gifted && mark)
                art += text8(
                  x + Math.min(179, 63 + ctx.measureText(s.name).width),
                  cy + 6,
                  "★",
                  17,
                  light ? "#926000" : "#ffcf66",
                  700,
                  "middle",
                );
              if (qty)
                art += text8(
                  x + 211,
                  cy + 6,
                  counts[s.code],
                  17,
                  muted,
                  600,
                  "middle",
                );
              bonus.forEach(
                (t, i) =>
                  (art += text8(
                    bx,
                    cy + 6 + 21 * (i - (bonus.length - 1) / 2),
                    t,
                    16,
                    gifted ? inkBonus : muted,
                  )),
              );
            } else {
              art += text8(
                x,
                yy + 18,
                item.r.title,
                Math.min(19, 550 / item.r.title.length),
                ink8,
                700,
              );
              item.bonus.forEach(
                (t, i) =>
                  (art += text8(x, yy + 43 + i * 23, t, 17, inkBonus, 500)),
              );
            }
          }
        }
      }
      art += "</g>";
      art += text8(vw / 2, vh - 19, "⬢  bsscomb", 21, ink8, 750, "middle");
      return {
        markup:
          '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
          width +
          '" height="' +
          height +
          '" viewBox="0 0 ' +
          vw +
          " " +
          vh +
          '"><title>' +
          esc(title ? hiveTitle : "bsscomb") +
          "</title>" +
          faceDefs +
          art +
          "</svg>",
        height,
      };
    }
    function imagePanel8(type = cfg.image) {
      const layers = {
        lines: "Combo outlines",
        gifts: "Gifted outlines",
        levels: "Bee levels",
        mutations: "Mutation colors",
        ids: "Slot IDs",
        beequips: "Equipped Beequips",
      };
      const content = {
        title: "Hive name",
        info: "Statistics",
        roster: "Bee composition",
        combos: "Active combos",
      };
      const detail15 = {
        qty: "Quantity",
        mark: "Gifted indicators",
        hb: "Hive bonuses",
        cb: "Combo bonuses",
        autoInk: "Auto contrast",
      };
      const extra15 = {
        beequips: false,
        qty: true,
        mark: true,
        hb: true,
        cb: true,
        autoInk: true,
        bonus: "#ffcf66",
        sortBee: "Quantity",
      };
      const defaults = {
        ...extra15,
        type,
        width: +cfg.width,
        height: 1440,
        ratio: "Auto",
        bg: cfg.bg,
        solid: "#111b30",
        second: "#534770",
        title: cfg.title,
        info: cfg.info,
        roster: false,
        combos: false,
        lines: overlays,
        gifts: prefs.gifts,
        levels: prefs.levels,
        mutations: prefs.mutations,
        ids: coords,
      };
      const built = [
        ["Editor view", defaults],
        [
          "Clean hive",
          {
            ...defaults,
            title: false,
            info: false,
            levels: false,
            lines: false,
            gifts: false,
            ids: false,
          },
        ],
        [
          "Detailed hive",
          {
            ...defaults,
            info: true,
            levels: true,
            beequips: true,
            lines: true,
            gifts: true,
            mutations: true,
            ids: true,
          },
        ],
        [
          "Combo showcase",
          { ...defaults, lines: true, combos: true, info: false, ids: false },
        ],
        [
          "Hive statistics",
          { ...defaults, title: true, info: true, roster: true, combos: true },
        ],
      ];
      const key = "bsscomb.image.presets.v1";
      let mine = [];
      try {
        mine = JSON.parse(store.getItem(key) || "[]")
          .map((x) =>
            Array.isArray(x) && x[1] ? [x[0], { ...extra15, ...x[1] }] : x,
          )
          .filter(
            (x) =>
              Array.isArray(x) &&
              typeof x[0] === "string" &&
              x[1] &&
              Object.keys(defaults).every(
                (k) => typeof x[1][k] === typeof defaults[k],
              ),
          );
      } catch {
        /* Optional browser preference is unavailable. */
      }
      const select = (k, n, values) =>
        "<label>" +
        tr10(n) +
        '<select id="' +
        k +
        '">' +
        values
          .map((v) => '<option value="' + v + '">' + tr10(v) + "</option>")
          .join("") +
        "</select></label>";
      const check = (fields) =>
        Object.entries(fields)
          .map(
            ([k, n]) =>
              '<label><input type="checkbox" id="img' +
              k +
              '">' +
              tr10(n) +
              "</label>",
          )
          .join("");
      const button = (id, n) =>
        '<button type="button" id="' + id + '">' + tr10(n) + "</button>";
      modal(
        tr10("Export image"),
        `<div id="export13">
 <div id="proof13"><div id="stage13"><img id="art13" draggable="false" alt="Live hive preview"></div>
 <div id="zoom13"><button id="less13" aria-label="Zoom out">−</button><output id="pct13"></output><button id="more13" aria-label="Zoom in">+</button>${button("fit13", "Fit")}${button("actual13", "100%")}<button id="full13" aria-label="Full screen" title="Full screen">⛶</button></div></div>
 <div id="right13"><div id="options13">
 <div class="seg13">${button("png8", "PNG")}${button("svg8", "SVG")}</div>
 <div class="row"><select id="preset13" aria-label="Preset"></select>${button("save13", "Save preset")}<button hidden id="delete13" aria-label="Delete preset">×</button></div>
 <div hidden id="name13" class="row"><input id="text13" placeholder="Preset name" maxlength="36">${button("ok13", "Save")}${button("cancel13", "Cancel")}</div>
 <h3>Canvas</h3>
 ${select("ratio13", "Aspect ratio", ["Auto", "Square", "Landscape", "Portrait", "Custom"])}
 <div id="dims13"><label><span id="unit13">Width (px)</span><input id="width13" type="number" min="64" max="8192" required></label><label hidden id="heightLabel13">Height (px)<input id="height13" type="number" min="64" max="8192" required></label></div>
 ${select("bg13", "Background", ["Dark", "White", "Transparent", "Solid", "Gradient", "Dots"])}
 <div class="row" id="colors13"><input type="color" aria-label="Color" id="solid13"><input type="color" aria-label="Second color" id="second13"></div>
 <h3>Content</h3><div class="checks13">${check(content)}</div>
 <div id="extras15"><div class="checks13">${check(detail15)}</div>
 ${select("sortBee13", "Sort bees by", ["Quantity", "Name", "Rarity"])}
 <label id="bonusRow15">Bonus color<input type="color" id="bonus13"></label></div>
 <h3>Hive appearance</h3><div class="checks13">${check(layers)}</div>
 </div><div id="actions13"><output id="size13" role="status"></output><div class="row"><button class="gold6" id="download13"></button>${button("copy13", "Copy PNG")}${button("share13", "Share")}</div></div></div></div>`,
        true,
      );
      const img = $("art13"),
        stage = $("stage13"),
        preset = $("preset13"),
        msg = $("size13"),
        dl = $("download13"),
        copy = $("copy13"),
        share = $("share13");
      const fields = Object.keys(defaults).filter((k) => k !== "type");
      const node = (k) =>
        $(k in layers || k in content || k in detail15 ? "img" + k : k + "13");
      let url = "",
        svg = "",
        outH = 0,
        mode = "fit",
        z = 1,
        x = 0,
        y = 0,
        drag = null,
        valid = false;
      function position() {
        const fit = Math.min(
          (stage.clientWidth - 24) / state.width,
          (stage.clientHeight - 24) / outH,
        );
        if (mode === "fit") {
          z = Math.max(0.001, fit);
          x = y = 0;
        }
        const w = state.width * z,
          h = outH * z;
        x =
          Math.sign(x) *
          Math.min(Math.abs(x), Math.max(0, (w - stage.clientWidth) / 2 + 12));
        y =
          Math.sign(y) *
          Math.min(Math.abs(y), Math.max(0, (h - stage.clientHeight) / 2 + 12));
        Object.assign(img.style, {
          width: w + "px",
          height: h + "px",
          transform: "translate(-50%,-50%) translate(" + x + "px," + y + "px)",
        });
        $("pct13").textContent = Math.round(z * 100) + "%";
      }
      let state = { ...defaults };
      const observer = new ResizeObserver(position);
      observer.observe(stage);
      function zoom13(f) {
        mode = "zoom";
        const old = z;
        z = Math.min(8, Math.max(0.005, z * f));
        x *= z / old;
        y *= z / old;
        position();
      }
      $("fit13").onclick = () => {
        mode = "fit";
        position();
      };
      $("actual13").onclick = () => zoom13(1 / z);
      $("more13").onclick = () => zoom13(1.3);
      $("less13").onclick = () => zoom13(1 / 1.3);
      stage.onwheel = (e) => {
        e.preventDefault();
        zoom13(e.deltaY < 0 ? 1.14 : 1 / 1.14);
      };
      stage.onpointerdown = (e) => {
        stage.setPointerCapture(e.pointerId);
        drag = [e.clientX - x, e.clientY - y];
      };
      stage.onpointermove = (e) => {
        if (drag) {
          x = e.clientX - drag[0];
          y = e.clientY - drag[1];
          position();
        }
      };
      stage.onlostpointercapture = () => (drag = null);
      function expand() {
        const on = dlg.classList.toggle("big13");
        $("full13").textContent = on ? "↙" : "⛶";
        $("full13").setAttribute(
          "aria-label",
          tr10(on ? "Exit full screen" : "Full screen"),
        );
        mode = "fit";
        position();
      }
      $("full13").onclick = expand;
      const cancel = (e) => {
        if (dlg.classList.contains("big13")) {
          e.preventDefault();
          expand();
        }
      };
      dlg.addEventListener("cancel", cancel);
      let badges = null,
        loading = false;
      function render() {
        const s = state;
        pressed("png8", s.type === "PNG");
        pressed("svg8", s.type === "SVG");
        $("heightLabel13").hidden = s.ratio !== "Custom";
        $("unit13").textContent = tr10(
          s.type === "SVG" ? "Default width (px)" : "Width (px)",
        );
        $("colors13").hidden = !["Solid", "Gradient", "Dots"].includes(s.bg);
        $("second13").hidden = s.bg !== "Gradient";
        $("extras15").hidden = !s.roster && !s.combos;
        for (const k of ["qty", "mark", "hb"])
          node(k).parentElement.hidden = !s.roster;
        node("cb").parentElement.hidden = !s.combos;
        node("sortBee").parentElement.hidden = !s.roster;
        node("autoInk").parentElement.hidden = $("bonusRow15").hidden = !(
          (s.roster && s.hb) ||
          (s.combos && s.cb)
        );
        $("imgmutations").disabled = !s.levels;
        dl.textContent = tr10("Download " + s.type);
        copy.hidden = !(navigator.clipboard?.write && window.ClipboardItem);
        share.hidden = !(
          navigator.share &&
          navigator.canShare?.({
            files: [
              new File(["x"], "hive." + s.type.toLowerCase(), {
                type: s.type === "PNG" ? "image/png" : "image/svg+xml",
              }),
            ],
          })
        );
        if (s.beequips && !badges) {
          valid = false;
          for (const b of [dl, share, copy, $("save13"), $("ok13")])
            b.disabled = true;
          msg.textContent = tr10("Loading Beequips…");
          if (!loading) {
            loading = true;
            equipment
              .exportBadges()
              .then((result) => {
                badges = result;
                if (img.isConnected && state.beequips) render();
              })
              .catch(() => {
                loading = false;
                if (img.isConnected && state.beequips)
                  msg.textContent = tr10(
                    "Cannot load Beequips. Retry or turn off this layer.",
                  );
              });
          }
          return;
        }
        const im = image8(s, badges);
        valid =
          $("width13").checkValidity() &&
          (s.ratio !== "Custom" || $("height13").checkValidity()) &&
          im.height >= 64 &&
          im.height <= 8192 &&
          s.width * im.height <= 32000000;
        for (const b of [dl, share, copy, $("save13"), $("ok13")])
          b.disabled = !valid;
        if (!valid) {
          msg.textContent = tr10("Choose 64–8192 px per side, up to 32 MP.");
          return;
        }
        svg = im.markup;
        outH = im.height;
        msg.textContent = s.width + " × " + outH + " px · bsscomb";
        stage.classList.toggle("alpha13", s.bg === "Transparent");
        URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        img.src = url;
        position();
      }
      function populate() {
        preset.innerHTML =
          [...built, ...mine]
            .map(
              ([n], i) =>
                '<option value="' +
                i +
                '">' +
                esc(i < built.length ? tr10(n) : n) +
                "</option>",
            )
            .join("") +
          '<option value="-1" disabled>' +
          tr10("Custom") +
          "</option>";
      }
      function use(i) {
        const source = [...built, ...mine][i][1];
        state = { ...defaults };
        preset.value = i;
        $("delete13").hidden = i < built.length;
        state.type = source.type === "SVG" ? "SVG" : "PNG";
        for (const k of fields) {
          const e = node(k);
          if (e.type === "checkbox") e.checked = source[k];
          else {
            e.value = source[k];
            if (!e.value || !e.checkValidity()) e.value = defaults[k];
          }
          state[k] =
            e.type === "checkbox"
              ? e.checked
              : e.type === "number"
                ? +e.value
                : e.value;
        }
        mode = "fit";
        render();
      }
      preset.onchange = () => use(+preset.value);
      function changed() {
        for (const k of fields) {
          const e = node(k);
          state[k] =
            e.type === "checkbox"
              ? e.checked
              : e.type === "number"
                ? e.checkValidity()
                  ? +e.value
                  : defaults[k]
                : e.value;
        }
        preset.value = -1;
        $("delete13").hidden = true;
        render();
      }
      $("options13").oninput = (e) => {
        if (fields.some((k) => node(k) === e.target)) changed();
      };
      $("png8").onclick = () => {
        state.type = "PNG";
        changed();
      };
      $("svg8").onclick = () => {
        state.type = "SVG";
        changed();
      };
      $("save13").onclick = () => {
        $("name13").hidden = false;
        $("text13").value = "";
        $("text13").focus();
      };
      $("cancel13").onclick = () => ($("name13").hidden = true);
      $("text13").onkeydown = (e) => {
        if (e.key === "Enter") $("ok13").click();
      };
      function persist(items, i) {
        try {
          store.setItem(key, JSON.stringify(items));
        } catch {
          msg.textContent = tr10("Could not save presets");
          return;
        }
        mine = items;
        populate();
        use(i);
        $("name13").hidden = true;
      }
      $("ok13").onclick = () => {
        const name = $("text13").value.trim();
        if (
          !name ||
          [...built, ...mine].some(
            ([v]) => v.toLowerCase() === name.toLowerCase(),
          )
        ) {
          msg.textContent = tr10("Enter a unique preset name");
          return;
        }
        persist([...mine, [name, { ...state }]], built.length + mine.length);
      };
      $("delete13").onclick = () => {
        if (confirm(tr10("Delete preset") + "?"))
          persist(
            mine.filter((v, i) => i !== +preset.value - built.length),
            0,
          );
      };
      async function png() {
        const pic = new Image();
        pic.src = url;
        await pic.decode();
        const c = document.createElement("canvas");
        c.width = pic.naturalWidth;
        c.height = pic.naturalHeight;
        c.getContext("2d").drawImage(pic, 0, 0);
        return new Promise((ok, no) =>
          c.toBlob((b) => (b ? ok(b) : no()), "image/png"),
        );
      }
      async function send(action) {
        const ext = state.type.toLowerCase(),
          name = fileName8(hiveTitle) + "." + ext;
        try {
          if (action === "copy") {
            await navigator.clipboard.write([
              new ClipboardItem({ "image/png": png() }),
            ]);
            msg.textContent = tr10("PNG copied");
            return;
          }
          const blob =
            ext === "svg"
              ? new Blob([svg], { type: "image/svg+xml" })
              : await png();
          if (action === "share")
            await navigator.share({
              files: [new File([blob], name, { type: blob.type })],
            });
          else download8(blob, name);
        } catch (e) {
          if (e.name !== "AbortError")
            msg.textContent = tr10(
              "Action unavailable. Try downloading instead.",
            );
        }
      }
      dl.onclick = () => send("download");
      copy.onclick = () => send("copy");
      share.onclick = () => send("share");
      dlg.addEventListener(
        "close",
        () => {
          dlg.classList.remove("big13");
          dlg.removeEventListener("cancel", cancel);
          observer.disconnect();
          URL.revokeObjectURL(url);
        },
        { once: true },
      );
      populate();
      use(0);
    }
    const menus8 = {
      File: [
        ["new", "New Project", "Ctrl N"],
        ["open8", "Open Project (.bssc)", "Ctrl O"],
        ["save8", "Save Project (.bssc)", "Ctrl S"],
        ["as8", "Save Project As (.bssc)", "Ctrl Shift S"],
        ["json8", "Import JSON"],
        ["export", "Export JSON"],
        ["img8", "Export Image"],
        ["recentPage8", "Open recent"],
        ["details8", "Project details"],
        ["manager", "Workspace & presets"],
      ],
      Edit: [
        ["undo", "Undo", "Ctrl Z"],
        ["redo", "Redo", "Ctrl Y"],
        ["rename", "Rename hive"],
        ["copy", "Duplicate hive"],
        ["history", "History"],
        ["snapshot", "Save snapshot"],
      ],
      View: [
        ["fit", "Fit hive", "F"],
        ["full8", "Focus mode"],
        ["layers8", "Display options"],
        ["analysis", "Hive analysis"],
        ["compare", "Compare hives"],
      ],
      Tools: [
        ...tools.map(([k, n]) => [k, n, k.toUpperCase()]),
        ["settings", "Preferences"],
      ],
      Help: [
        ["guide8", "Quick guide"],
        ["shortcuts", "Keyboard shortcuts", "?"],
      ],
    };
    function hideMenus8() {
      $("pop8").hidden = true;
      document
        .querySelectorAll("[data-menu8]")
        .forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
    function menusInit8() {
      const el = document.createElement("nav");
      el.id = "menus8";
      el.ariaLabel = "Application";
      el.innerHTML =
        Object.keys(menus8)
          .map(
            (n) =>
              '<button aria-expanded="false" data-menu8="' +
              n +
              '">' +
              n +
              "</button>",
          )
          .join("") +
        '<button id="openPrefs10">Settings</button><button id="change17">Changelog</button>' +
        '<button id="more8" aria-label="Application menu" data-menu8="Menu">☰</button>';
      document.querySelector("header strong").after(el);
      $("openPrefs10").onclick = () => settings();
      $("change17").onclick = () => open17();
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div id="pop8" hidden></div><input type="file" accept=".bssc" hidden id="read8"><input type="file" accept=".json,application/json" hidden id="json8"><div role="status" hidden id="notice8"></div>',
      );
      const pop = $("pop8");
      function menu(n, b) {
        hideMenus8();
        b.setAttribute("aria-expanded", "true");
        pop.innerHTML =
          n === "Menu"
            ? Object.keys(menus8)
                .map(
                  (s) =>
                    '<button data-sub8="' +
                    s +
                    '">' +
                    s +
                    " <span>›</span></button>",
                )
                .join("") +
              btn("settings", "Settings") +
              btn("changelog17", "Changelog")
            : menus8[n]
                .map(([op, name, k]) =>
                  op === "img8"
                    ? '<div class="imageChoices">' +
                      btn(op, name + " →") +
                      btn("png8", "PNG") +
                      btn("svg8", "SVG") +
                      "</div>"
                    : '<button data-op="' +
                      op +
                      '" ' +
                      ((op === "undo" && $("undo").disabled) ||
                      (op === "redo" && $("redo").disabled)
                        ? "disabled"
                        : "") +
                      ">" +
                      name +
                      "<small>" +
                      esc(
                        commands.some((c) => c[0] === op) &&
                          !["new", "save8"].includes(op)
                          ? hot(op).toUpperCase()
                          : k || "",
                      ) +
                      "</small></button>",
                )
                .join("");
        pop.hidden = false;
        const r = b.getBoundingClientRect();
        pop.style.top = r.bottom + 5 + "px";
        pop.style.left =
          Math.max(4, Math.min(r.left, innerWidth - pop.offsetWidth - 5)) +
          "px";
        pop.querySelector("button:enabled")?.focus({ preventScroll: true });
      }
      el.onclick = (e) => {
        const b = e.target.closest("[data-menu8]");
        if (!b) return;
        if (b.getAttribute("aria-expanded") === "true") hideMenus8();
        else menu(b.dataset.menu8, b);
      };
      pop.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.sub8) menu(b.dataset.sub8, $("more8"));
        else hideMenus8();
      };
      document.addEventListener(
        "pointerdown",
        (e) => {
          if (!pop.contains(e.target) && !el.contains(e.target)) hideMenus8();
        },
        true,
      );
      window.addEventListener(
        "keydown",
        (e) => {
          if (prefDlg.open || news17.open || $("inventoryDialog").open) return;
          if (
            !pop.hidden &&
            ["Escape", "ArrowDown", "ArrowUp", "Tab"].includes(e.key)
          ) {
            if (e.key === "Tab") {
              hideMenus8();
              return;
            }
            e.stopImmediatePropagation();
            e.preventDefault();
            if (e.key === "Escape") {
              el.querySelector('[aria-expanded="true"]')?.focus();
              hideMenus8();
              return;
            }
            const a = [...pop.querySelectorAll("button:enabled")];
            a[
              (a.indexOf(e.target) +
                (e.key === "ArrowDown" ? 1 : -1) +
                a.length) %
                a.length
            ]?.focus();
            return;
          }
          if (dlg.open || $("dialog").open || painting) return;
          if (e.key === "Escape" && adding) {
            e.stopImmediatePropagation();
            e.preventDefault();
            clear();
            board("Placement cancelled");
            return;
          }
          if (
            (e.ctrlKey || e.metaKey) &&
            !e.altKey &&
            ["s", "o", "n"].includes(e.key.toLowerCase())
          ) {
            e.preventDefault();
            e.stopImmediatePropagation();
            hideMenus8();
            if (!e.repeat)
              runAction(
                { s: e.shiftKey ? "as8" : "save8", o: "open8", n: "new" }[
                  e.key.toLowerCase()
                ],
              );
          }
        },
        true,
      );
      $("json8").onchange = $("read8").onchange = (e) => {
        read8(e.target.files[0]);
        e.target.value = "";
      };
      window.addEventListener("resize", hideMenus8);
      document.addEventListener("dragover", (e) => {
        if (e.dataTransfer.types.includes("Files")) e.preventDefault();
      });
      document.addEventListener("drop", (e) => {
        if (e.dataTransfer.files.length) {
          e.preventDefault();
          read8(e.dataTransfer.files[0]);
        }
      });
      window.addEventListener("pagehide", stash8, true);
      document.addEventListener("click", (e) => {
        if (
          e.target.closest(
            "[data-star],[data-pref],#coords,#outlines,#plus,#minus,#fit",
          )
        ) {
          stash8();
          storeAll();
        }
      });
    }
    function guide8() {
      modal(
        "Quick guide",
        "<article><h3>Place a combo</h3><p>Choose the placement arrow on the combo card. Click or tap the destination. Empty slots are used first. On a full hive, replacements are limited to the highlighted area. Gifts and mutations are applied automatically. Use the checkmark to confirm or the four arrows to move again. Click empty canvas, right-click or press Esc to cancel.</p></article><article><h3>Save your work</h3><p>File → Save project keeps one hive, its inventory, snapshots, favorites and display options in a .bssc file. Open it again here or drop it onto the editor. Recent files are local copies.</p><p>JSON transfers the current layout and bee stats. PNG and SVG export the entire hive at any zoom.</p></article><article><h3>Work locally</h3><p>Browser recovery belongs to this copy of the editor. Save a .bssc backup before moving to another version or clearing site data.</p></article>",
      );
    }

    const releases17 = [
      releaseEntry,
      release022,
      release021,
      release020,
      release010,
      [
        "0.13",
        "Changelog & updates",
        "Журнал змін та оновлення",
        [
          [
            0,
            "Open Changelog next to Settings to search release notes in English or Ukrainian.",
            "Відкрийте «Журнал змін» поруч із налаштуваннями та шукайте оновлення українською або англійською.",
          ],
          [
            0,
            "Choose which updates open automatically in Settings → General.",
            "Виберіть, які оновлення показувати автоматично, у розділі «Налаштування → Загальні».",
          ],
          [
            1,
            "Catch up on changes since your last visit in one summary.",
            "Переглядайте всі зміни з часу останнього візиту в одному вікні.",
          ],
        ],
      ],
      [
        "0.12.1",
        "Faster combo placement",
        "Швидше розміщення комбінацій",
        [
          [
            1,
            "Confirm a valid position immediately, even on a full hive. Undo restores the original bees.",
            "Одразу підтверджуйте розміщення навіть у повному вулику. Скасування повертає початкових бджіл.",
          ],
          [
            1,
            "The M marker uses the color of the required mutation.",
            "Позначка M має колір потрібної мутації.",
          ],
        ],
      ],
      [
        "0.12",
        "Bonus exports & matching",
        "Експорт бонусів і комбінації",
        [
          [
            0,
            "Include hive bonuses, combo effects and gifted markers in PNG and SVG exports.",
            "Додавайте бонуси вулика, ефекти комбінацій та позначки обдарованих бджіл до PNG і SVG.",
          ],
          [
            2,
            "Each combo activates once. A valid placement stays active until you move it or break it.",
            "Кожна комбінація діє один раз. Розміщення зберігається, поки ви його не зміните або не порушите.",
          ],
        ],
      ],
      [
        "0.11.1",
        "Selection fixes",
        "Виправлення вибору",
        [
          [
            2,
            "Selected bee names are readable again. Courage activates once per hive.",
            "Назви вибраних бджіл знову читабельні. Courage діє один раз на вулик.",
          ],
        ],
      ],
      [
        "0.11",
        "Image studio",
        "Експорт зображень",
        [
          [
            0,
            "Preview your hive at full size, save presets and customize the background.",
            "Переглядайте вулик у повному розмірі, зберігайте шаблони та змінюйте фон.",
          ],
          [
            0,
            "Start with five gifted Basic Bees or create an empty hive.",
            "Почніть із п’яти обдарованих Basic Bee або створіть порожній вулик.",
          ],
        ],
      ],
      [
        "0.10.1",
        "Icon alignment",
        "Вирівнювання значків",
        [
          [
            2,
            "Centered the add buttons in both catalogs.",
            "Значки додавання в обох каталогах вирівняно по центру.",
          ],
        ],
      ],
      [
        "0.10",
        "Brush & eyedropper",
        "Пензель і піпетка",
        [
          [
            0,
            "Sample a species with the eyedropper, then drag across empty slots to paint.",
            "Виберіть вид піпеткою й проведіть по порожніх комірках пензлем.",
          ],
          [
            3,
            "Removed the combo count button from bee cards.",
            "Прибрано кнопку кількості комбінацій із карток бджіл.",
          ],
        ],
      ],
      [
        "0.09",
        "Editor preferences",
        "Налаштування редактора",
        [
          [
            0,
            "Choose a language, theme, toolbar and combo validation mode.",
            "Виберіть мову, тему, панель інструментів та режим перевірки комбінацій.",
          ],
        ],
      ],
      [
        "0.08",
        "Combo controls",
        "Керування комбінаціями",
        [
          [
            1,
            "Move, confirm or cancel a placement directly on the hive.",
            "Переміщуйте, підтверджуйте або скасовуйте розміщення на вулику.",
          ],
        ],
      ],
      [
        "0.07",
        "Local projects",
        "Локальні проєкти",
        [
          [
            0,
            "Save and open hive projects and export images from the File menu.",
            "Зберігайте й відкривайте проєкти та експортуйте зображення через меню «Файл».",
          ],
        ],
      ],
      [
        "0.06",
        "Hive workspace",
        "Робочий простір",
        [
          [
            0,
            "Use tabs, snapshots and comparisons to explore layouts.",
            "Використовуйте вкладки, знімки й порівняння для роботи з різними схемами.",
          ],
        ],
      ],
      [
        "0.05",
        "Gift painting",
        "Обдарування пензлем",
        [
          [
            0,
            "Drag across multiple bees to change gifted status in one stroke.",
            "Змінюйте статус обдарованості кількох бджіл одним рухом.",
          ],
        ],
      ],
      [
        "0.04",
        "Mutation colors",
        "Кольори мутацій",
        [
          [
            1,
            "Read mutation types from the color of the level number.",
            "Визначайте тип мутації за кольором рівня.",
          ],
        ],
      ],
      [
        "0.03",
        "Individual bee traits",
        "Властивості бджіл",
        [
          [
            0,
            "Edit bee levels, mutations and gifted status.",
            "Змінюйте рівень, мутацію та обдарованість бджоли.",
          ],
        ],
      ],
      [
        "0.02",
        "Canvas controls",
        "Керування полотном",
        [
          [
            1,
            "Fit the entire hive into the available space.",
            "Умістіть увесь вулик на полотні.",
          ],
        ],
      ],
      [
        "0.01",
        "First editor design",
        "Перший дизайн редактора",
        [
          [
            0,
            "Build a hive with bees and combos from Catalog.",
            "Створюйте вулик із бджіл і комбінацій у каталозі.",
          ],
        ],
      ],
    ];
    const news17 = document.createElement("dialog"),
      readKey17 = "bsscomb.changelog.read",
      latest17 = releases17[0][0];
    news17.id = "news17";
    news17.setAttribute("aria-labelledby", "nt17");
    document.body.append(news17);
    let last17 = "",
      returning17 = false;
    try {
      last17 = store.getItem(readKey17) || "";
      returning17 = !!store.getItem(keyStore);
    } catch {
      /* Optional browser preference is unavailable. */
    }
    function badge17() {
      const unread = cfg.updates !== "Disabled" && last17 !== latest17;
      document.body.classList.toggle("unread17", unread);
      $("change17")?.setAttribute(
        "aria-label",
        tr10(unread ? "Changelog, unread updates" : "Changelog"),
      );
    }
    function mark17() {
      last17 = latest17;
      try {
        store.setItem(readKey17, latest17);
      } catch {
        /* Optional browser preference is unavailable. */
      }
      badge17();
    }
    function open17(mode = "all") {
      hideMenus8();
      const uk = cfg.lang !== "English",
        L = (en, ua) => (uk ? ua : en);
      const names = uk
        ? [
            "Додано",
            "Покращено",
            "Виправлено",
            "Видалено",
            "Оновлення продуктивності",
          ]
        : ["Added", "Improved", "Fixed", "Removed", "Performance update"];
      const history = mode === "all",
        welcome = mode === "welcome";
      const num = releases17.findIndex((r) => r[0] === last17);
      const updates = releases17.slice(0, num > 0 ? num : 1);
      const title = history
        ? tr10("Changelog")
        : welcome
          ? L("Welcome to bsscomb", "Вітаємо в bsscomb")
          : L("What’s new", "Що нового");
      const chips = (r, filter = -1) =>
        names
          .map((n, k) => {
            const notes = r[3].filter((t) => t[0] === k);
            return !notes.length || (filter !== -1 && filter !== k)
              ? ""
              : '<section class="block17"><b class="tag17 tag' +
                  k +
                  '">' +
                  n +
                  "</b><ul>" +
                  notes.map((t) => "<li>" + t[uk ? 2 : 1] + "</li>").join("") +
                  "</ul></section>";
          })
          .join("");
      function story(r, filter = -1) {
        return (
          '<article class="story17"><small>Alpha ' +
          r[0] +
          (r[4] ? " · " + r[4][uk ? 1 : 0] : "") +
          "</small><h3>" +
          r[uk ? 2 : 1] +
          "</h3>" +
          chips(r, filter) +
          "</article>"
        );
      }
      news17.className = history ? "history17" : "";
      news17.innerHTML =
        '<div class="head17"><h2 id="nt17">' +
        title +
        '</h2><button id="x17" aria-label="' +
        tr10("Close") +
        '">×</button></div>' +
        (history
          ? '<div class="body17"><div class="nav17"><input id="search17" type="search" placeholder="' +
            L("Search releases", "Пошук оновлень") +
            '" aria-label="' +
            L("Search releases", "Пошук оновлень") +
            '"><select id="filter17" aria-label="' +
            L("Change type", "Тип зміни") +
            '"><option value="-1">' +
            L("All changes", "Усі зміни") +
            "</option>" +
            names
              .map((n, i) => '<option value="' + i + '">' + n + "</option>")
              .join("") +
            '</select><div id="versions17"></div></div><div id="detail17" tabindex="0"></div></div>'
          : '<div class="scroll17">' +
            (welcome
              ? '<div class="intro17"><div class="bees17" aria-hidden="true">' +
                ["M", "B", "N"].map(svgFace).join("") +
                "</div><div><strong>" +
                L("Your first hive is ready", "Ваш перший вулик готовий") +
                "</strong><p>" +
                L(
                  "Start with five gifted Basic Bees. Drag a bee from Catalog to an empty slot or use Brush.",
                  "Почніть із п’яти обдарованих Basic Bee. Перетягніть бджолу з каталогу в порожню комірку або скористайтеся пензлем.",
                ) +
                '</p></div></div><p class="local17">' +
                L(
                  "Your hives save in this browser. Use File → Save project for a backup.",
                  "Вулики зберігаються в цьому браузері. Для резервної копії виберіть «Файл → Зберегти проєкт».",
                ) +
                "</p>"
              : "") +
            updates.map((r) => story(r)).join("") +
            '</div><div class="foot17"><button id="all17">' +
            L("Full changelog", "Усі зміни") +
            '</button><button id="go17">' +
            (welcome
              ? L("Start editing", "До редактора")
              : L("Got it", "Зрозуміло")) +
            "</button></div>");
      $("x17").onclick = () => news17.close();
      if (!history) {
        $("go17").onclick = () => news17.close();
        $("all17").onclick = () => open17();
      } else {
        let chosen = 0;
        function show() {
          const q = $("search17").value.trim().toLowerCase(),
            filter = +$("filter17").value;
          const ids = releases17
            .map((r, i) => i)
            .filter((i) => {
              const r = releases17[i],
                entries = r[3].filter((t) => filter < 0 || t[0] === filter);
              return (
                entries.length &&
                (
                  "Alpha " +
                  r.slice(0, 3).join(" ") +
                  " " +
                  entries.map(([k]) => names[k]).join(" ") +
                  " " +
                  entries.flat().join(" ")
                )
                  .toLowerCase()
                  .includes(q)
              );
            });
          if (!ids.includes(chosen)) chosen = ids[0];
          $("versions17").innerHTML = ids
            .map(
              (i) =>
                '<button data-ver="' +
                i +
                '" aria-pressed="' +
                (chosen === i) +
                '">Alpha ' +
                releases17[i][0] +
                "</button>",
            )
            .join("");
          $("detail17").innerHTML = ids.length
            ? story(releases17[chosen], filter)
            : "<p>" + tr10("No results") + "</p>";
          $("detail17").scrollTop = 0;
        }
        $("versions17").onclick = (e) => {
          if (e.target.dataset.ver != null) {
            chosen = +e.target.dataset.ver;
            show();
            document.querySelector("#versions17 [aria-pressed=true]")?.focus();
          }
        };
        $("search17").oninput = show;
        $("filter17").onchange = show;
        show();
      }
      if (!news17.open) news17.showModal();
      mark17();
      $(history ? "search17" : "go17").focus({ preventScroll: true });
    }
    news17.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        news17.close();
      }
    };
    news17.onclick = (e) => {
      if (e.target === news17) {
        const r = news17.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          news17.close();
      }
    };
    function start17() {
      badge17();
      if (last17 === latest17) return;
      if (!last17 && !returning17) {
        open17("welcome");
        return;
      }
      if (cfg.updates === "Disabled") return;
      const index = releases17.findIndex((r) => r[0] === last17);
      if (
        cfg.updates === "All updates" ||
        releases17
          .slice(0, index > 0 ? index : 1)
          .some((r) => r[0] === alphaVersion || r[0].split(".").length === 2)
      )
        open17("summary");
    }
    menusInit8();
    init6();
    renderPrefs();
    draw();
    panel(pane);
    sizeBoard();
    projectView8();
    watch10();
    localize10(document.body);
    start17();
  }
  run();
}
