import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BoardArt, Face } from "./Art";
import { species, resolve, type Frame } from "./editor";
import { download, type Workspace } from "./workspace";
import type { T } from "./Library";
const initial = {
  format: "PNG",
  width: 1080,
  ratio: "Auto",
  bg: "Dark",
  title: true,
  stats: true,
  counts: true,
  combos: true,
  hiveBonus: true,
  comboBonus: true,
  levels: true,
  gifts: true,
  colors: true,
  ids: false,
  outlines: true,
};
type Options = typeof initial;
const gold = "#ffcf66";
export function picture(d: Frame, o: Options, w: Workspace, t: T) {
  const { active } = resolve(d),
    bees = d.cells.filter((b) => b !== null);
  const fg = o.bg === "Light" ? "#172235" : "#f3f6ff",
    bonus = o.bg === "Light" ? "#895900" : gold;
  const rows = species
    .map((s) => ({
      ...s,
      n: bees.filter((b) => b.code === s.code).length,
      g: bees.some((b) => b.code === s.code && b.gifted),
    }))
    .filter((s) => s.n)
    .sort((a, b) => b.n - a.n);
  const blocks: {
    label: string;
    lines: string[];
    count?: number;
    code?: string;
  }[] = [];
  if (o.counts || o.hiveBonus)
    for (const r of rows)
      if (o.counts || r.g)
        blocks.push({
          label: r.name,
          code: r.code,
          count: o.counts ? r.n : undefined,
          lines: o.hiveBonus ? [r.g ? r.bonus : "—"] : [],
        });
  const split = blocks.length;
  if (o.combos || o.comboBonus)
    for (const { r } of active)
      blocks.push({ label: r.name, lines: o.comboBonus ? [r.effect] : [] });
  let x = 465,
    y = 35;
  const content = blocks.map(({ label, code, count, lines }, i) => {
    const wrap = (s: string) => s.match(/.{1,36}(?:\s|$)|\S+/g) ?? [];
    const text = lines.flatMap(wrap),
      height = 36 + text.length * 19;
    if (y + height + 42 > 970) {
      y = 35;
      x += 370;
    }
    const heading = i === 0 || i === split || y === 35;
    if (heading) y += 40;
    const top = y;
    y += height;
    return (
      <g key={i} transform={"translate(" + x + " " + top + ")"}>
        {heading && (
          <text y="-34" fontSize="21" fontWeight="bold">
            {code
              ? t("Hive", "Вулик")
              : t("Active combos", "Активні комбінації")}
          </text>
        )}
        {code && (
          <g transform="translate(14 -6) scale(.28)">
            <Face code={code} />
          </g>
        )}
        <text x={code ? 36 : 0} fontWeight="bold" fontSize="16">
          {label}
        </text>
        <text x="335" textAnchor="end">
          {count}
        </text>
        {text.map((line, j) => (
          <text
            key={j}
            y={23 + j * 19}
            fill={line === "—" ? fg : bonus}
            fontSize="15"
          >
            {line}
          </text>
        ))}
      </g>
    );
  });
  const width = blocks.length ? x + 365 : 456,
    height = 1050 + (o.title ? 60 : 0);
  const ratio =
    (
      { "1:1": 1, "4:5": 0.8, "16:9": 16 / 9, "9:16": 9 / 16 } as Record<
        string,
        number
      >
    )[o.ratio] ?? width / height;
  const h = Math.round(o.width / ratio);
  const svg = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={o.width}
      height={h}
      viewBox={`0 0 ${width} ${height}`}
      fill={fg}
      fontFamily="Arial, sans-serif"
      fontSize="17"
    >
      {o.bg !== "Transparent" && (
        <rect
          x="-5000"
          y="-5000"
          width="14000"
          height="14000"
          fill={o.bg === "Dark" ? "#0d111b" : "#f6f8fc"}
        />
      )}
      {o.title && (
        <text
          textAnchor="middle"
          x={width / 2}
          y="42"
          fontWeight="bold"
          fontSize={Math.min(28, (width * 1.4) / d.name.length)}
        >
          {d.name}
        </text>
      )}
      <g transform={"translate(0 " + (o.title ? 70 : 10) + ")"}>
        <g transform="translate(20 0)">
          <BoardArt
            cells={d.cells}
            active={active}
            settings={{ ...w.settings, ...o }}
          />
        </g>
        {o.stats && (
          <text x="226" y="968" textAnchor="middle">
            {bees.length} {t("bees", "бджіл")} · ★{" "}
            {bees.filter((b) => b.gifted).length} · Lv{" "}
            {bees.length
              ? (bees.reduce((a, b) => a + b.level, 0) / bees.length).toFixed(1)
              : "—"}{" "}
            · {active.length} {t("combos", "комб.")}
          </text>
        )}
        {content}
      </g>
      <text x={width / 2} y={height - 20} textAnchor="middle" fontWeight="bold">
        ⬢ bsscomb
      </text>
    </svg>,
  );
  return { svg, h };
}
export function ExportPanel({
  d,
  w,
  t,
  update,
}: {
  d: Frame;
  w: Workspace;
  t: T;
  update: (p: Workspace["presets"]) => void;
}) {
  const [o, O] = useState({
    ...initial,
    format: w.settings.image,
    width: w.settings.width,
    bg: w.settings.bg,
    stats: w.settings.info,
    title: w.settings.title,
    ...{
      levels: w.settings.levels,
      gifts: w.settings.gifts,
      ids: w.settings.ids,
      colors: w.settings.colors,
      outlines: w.settings.outlines,
    },
  });
  const [zoom, Z] = useState(1),
    [message, M] = useState("");
  const { svg, h } = picture(d, o, w, t);
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  async function save(mode: string) {
    try {
      const png = mode === "copy" || o.format === "PNG";
      let blob = new Blob([svg], { type: "image/svg+xml" });
      if (png) {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = o.width;
        canvas.height = h;
        canvas.getContext("2d")!.drawImage(img, 0, 0);
        blob = await new Promise<Blob>((ok, no) =>
          canvas.toBlob((b) => (b ? ok(b) : no())),
        );
      }
      const name = d.name + (png ? ".png" : ".svg");
      if (mode === "download") download(blob, name);
      if (mode === "copy") {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        M(t("Copied", "Скопійовано"));
      }
      if (mode === "share")
        await navigator.share({
          files: [new File([blob], name, { type: blob.type })],
        });
    } catch {
      M(t("Unavailable here. Try download.", "Недоступно. Завантажте файл."));
    }
  }
  const labels = {
    title: t("Hive name", "Назва"),
    stats: t("Statistics", "Статистика"),
    counts: t("Bee counts", "Кількість"),
    combos: t("Active combos", "Активні комбінації"),
    hiveBonus: t("Hive bonuses", "Бонуси вулика"),
    comboBonus: t("Combo bonuses", "Бонуси комбінацій"),
    outlines: t("Combo outlines", "Контури комбінацій"),
    gifts: t("Gifted outlines", "Обдарованість"),
    levels: t("Levels", "Рівні"),
    colors: t("Mutation colors", "Кольори мутацій"),
    ids: t("Slot IDs", "Номери"),
  };
  return (
    <div className="export">
      <div>
        <div className="proof">
          <img
            alt={d.name}
            src={src}
            style={{
              width: zoom * 100 + "%",
              maxHeight: zoom === 1 ? "54vh" : "none",
            }}
          />
        </div>
        <div className="flex">
          <button onClick={() => Z(Math.max(0.25, zoom - 0.25))}>−</button>
          <button onClick={() => Z(1)}>{t("Fit", "Вмістити")}</button>
          <button onClick={() => Z(zoom + 0.25)}>+</button>
          {o.width} × {h} px
        </div>
      </div>
      <div className="stack">
        <div className="flex">
          {["PNG", "SVG"].map((v) => (
            <button
              className="grow"
              key={v}
              aria-pressed={o.format === v}
              onClick={() => O({ ...o, format: v })}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="flex">
          <select
            aria-label="Preset"
            value=""
            onChange={(e) => {
              if (e.target.value) O(JSON.parse(w.presets[e.target.value]!));
            }}
          >
            <option value="">{t("Presets", "Шаблони")}</option>
            {Object.keys(w.presets).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <button
            onClick={() => {
              const n = prompt(t("Preset name", "Назва шаблону"))?.trim();
              if (n) update({ ...w.presets, [n]: JSON.stringify(o) });
            }}
          >
            {t("Save preset", "Зберегти")}
          </button>
        </div>
        {(["ratio", "bg"] as const).map((k) => (
          <label className="row" key={k}>
            {k === "ratio"
              ? t("Aspect ratio", "Формат")
              : t("Background", "Тло")}
            <select
              value={o[k]}
              onChange={(e) => O({ ...o, [k]: e.target.value })}
            >
              {(k === "ratio"
                ? ["Auto", "1:1", "4:5", "16:9", "9:16"]
                : ["Dark", "Light", "Transparent"]
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
        <label className="row">
          {t("Width", "Ширина")}
          <input
            type="number"
            min="320"
            max="4096"
            key={o.format + o.ratio}
            defaultValue={o.width}
            onChange={(e) =>
              O({
                ...o,
                width: Math.min(
                  4096,
                  Math.max(320, Math.round(+e.target.value)),
                ),
              })
            }
          />
        </label>
        <div className="grid">
          {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={o[k]}
                onChange={() => O({ ...o, [k]: !o[k] })}
              />
              {labels[k]}
            </label>
          ))}
        </div>
        <div className="flex wrap">
          <button className="primary" onClick={() => save("download")}>
            {t("Download", "Завантажити")} {o.format}
          </button>
          <button onClick={() => save("copy")}>{t("Copy", "Копія")} PNG</button>
          {!!navigator.share && (
            <button onClick={() => save("share")}>
              {t("Share", "Поділитись")}
            </button>
          )}
        </div>
        <small>{message}</small>
      </div>
    </div>
  );
}
