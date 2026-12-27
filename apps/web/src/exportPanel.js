/* global document,window,ResizeObserver,Blob,URL,navigator,File,confirm,Image,ClipboardItem */
export default function show(
  {
    $,
    abc,
    bonuses,
    cfg,
    coords,
    documents,
    activeId,
    frameFor,
    frequencies,
    dlg,
    download8,
    equipment,
    esc,
    face,
    faceDefs,
    fileName8,
    label,
    modal,
    numberArt,
    outline,
    overlays,
    point,
    prefs,
    pressed,
    rarities,
    recipes,
    species,
    stats,
    store,
    tr10,
  },
  arg,
) {
  let selected = documents.find((d) => d.id === activeId);
  let frame = frameFor(selected);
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
    const { h: hive, traits } = frame;
    const counts = frequencies(hive);
    const hiveTitle = selected.name;
    const { kpi, active, g, hits } = stats(frame);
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
        .map((r) => hits[r.i].map((p) => outline(r, p)).join(""))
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
 <div class="seg13">${button("png8", "PNG")}${button("svg8", "SVG")}<select id="exportHive" aria-label="${tr10("Hive")}"></select></div>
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
    const picker = $("exportHive");
    for (const d of documents) {
      const option = document.createElement("option");
      option.value = d.id;
      option.textContent = d.name;
      picker.append(option);
    }
    picker.value = activeId;
    picker.onchange = () => {
      selected = documents[picker.selectedIndex];
      frame = frameFor(selected);
      badges = null;
      loading = false;
      render();
    };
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
          const request = frame;
          equipment
            .exportBadges(request.traits)
            .then((result) => {
              if (request !== frame) return;
              badges = result;
              if (img.isConnected && state.beequips) render();
            })
            .catch(() => {
              if (request !== frame) return;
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
        name = fileName8(selected.name) + "." + ext;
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

  return imagePanel8(arg);
}
