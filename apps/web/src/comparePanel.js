export default function show(
  {
    $,
    date,
    dlg,
    doc,
    esc,
    face,
    hiveTitle,
    line,
    modal,
    numberArt,
    opts,
    point,
    snapshot,
    sources,
    statArt,
    stats,
    unpack,
    ws,
  },
  arg,
) {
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

  return compare(arg);
}
