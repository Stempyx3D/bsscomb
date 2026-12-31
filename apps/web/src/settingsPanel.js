/* global Blob */
export default function show(
  {
    $,
    base10,
    button10,
    cat10,
    cfg,
    cfgFuture,
    cfgPast,
    changeCfg,
    comboKey,
    commands,
    download8,
    esc,
    groups10,
    hot,
    layout,
    prefDlg,
    recipes,
    releaseLabel,
    t10,
    tools,
    tr10,
    undoCfg,
    ws,
    selectTab,
  },
  arg,
) {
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
      selectTab(cat10);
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
            6: "Choose a shortcut, then press a letter or number. Esc cancels. Switch hives with Ctrl+1 / Ctrl+2 or Ctrl+Alt+← / →. Middle-click a tab to close it.",
            7: "Turning off autosave keeps the last local recovery copy.",
            11: "Auto follows the selected mode. Individual choices override it. Reduce motion always takes priority.",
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
            (i === 6
              ? "<p>Ctrl+C / Ctrl+V · " + t10("Copy / paste bee") + "</p>"
              : "") +
            (i === 10
              ? "<p>" +
                t10(
                  "Choose a mutation type. Flat and percentage types stay separate.",
                ) +
                '</p><a target="_blank" rel="noopener" href="https://hive-combos.netlify.app/">' +
                t10("Bee artwork and layout reference") +
                '</a> · <a target="_blank" rel="noopener" href="https://dachazeyna.com/bss/combos">' +
                t10("Combo reference") +
                '</a> · <a target="_blank" rel="noopener" href="https://github.com/Stempyx3D/bsscomb">GitHub</a> · <a href="./about/" target="_blank" rel="noopener">' +
                t10("Hive planner guide") +
                "</a>"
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

  return renderConfig(arg);
}
