import { useState } from "react";
import type { T } from "./Library";
import { mutations } from "./rules";
import { shortcuts } from "./Tools";
import { download, importPrefs, prefs, type Prefs } from "./workspace";

export function Preferences({
  s,
  t,
  update,
  labels,
}: {
  s: Prefs;
  t: T;
  update: (v: Partial<Prefs>) => void;
  labels: Record<string, string>;
}) {
  const [error, setError] = useState(false);
  function field(
    k: keyof Prefs,
    title: string,
    options?: string[] | [number, number, number],
  ) {
    const v = s[k];
    const change = (x: unknown) => update({ [k]: x });
    return (
      <label className="row option" key={k}>
        {title}
        {typeof v === "boolean" ? (
          <input type="checkbox" checked={v} onChange={() => change(!v)} />
        ) : typeof v === "number" ? (
          <>
            <input
              type="range"
              min={options![0]}
              max={options![1]}
              step={options![2]}
              value={v}
              onChange={(e) => change(+e.target.value)}
            />
            <output>{v}</output>
          </>
        ) : options ? (
          <select value={v} onChange={(e) => change(e.target.value)}>
            {options.map((x) => (
              <option key={x} value={x}>
                {labels[x] ?? (x || t("None", "Немає"))}
              </option>
            ))}
          </select>
        ) : (
          <input
            maxLength={80}
            value={v}
            onChange={(e) => change(e.target.value)}
          />
        )}
      </label>
    );
  }
  const keys: Record<string, string> = { ...shortcuts, ...JSON.parse(s.keys) };
  return (
    <>
      <details>
        <summary>{t("Startup and editing", "Запуск та редагування")}</summary>
        {field(
          "startBlank",
          t("Open a blank tab at startup", "Нова вкладка при запуску"),
        )}
        {field("newName", t("New hive name", "Назва нового вулика"))}
        {field(
          "defaultTool",
          t("Default tool", "Початковий інструмент"),
          Object.keys(shortcuts),
        )}
        {field("level", t("New bee level", "Рівень нової бджоли"), [1, 25, 1])}
        {field("gift", t("Gift new bees", "Обдаровувати нових бджіл"))}
        {field("mut", t("Mutation", "Мутація"), mutations)}
        {field(
          "amount",
          t("Mutation value", "Значення мутації"),
          [0, 100, 0.1],
        )}
        {field(
          "planning",
          t("Preview unmet shapes", "Перегляд неактивних форм"),
        )}
        {field("dashes", t("Dashed pending outlines", "Пунктирні контури"))}
      </details>
      <details>
        <summary>{t("Appearance & canvas", "Оформлення та полотно")}</summary>
        {field("font", t("Font size", "Розмір тексту"), [12, 18, 1])}
        {field("scale", t("Interface scale (%)", "Масштаб (%)"), [85, 115, 5])}
        {field("left", t("Bee panel (0 = auto)", "Панель бджіл"), [0, 480, 10])}
        {field(
          "right",
          t("Combo panel (0 = auto)", "Панель комбінацій"),
          [0, 560, 10],
        )}
        {field("face", t("Face scale (%)", "Розмір обличчя (%)"), [60, 110, 5])}
        {field(
          "wheel",
          t("Wheel zoom (%)", "Масштаб коліщатком (%)"),
          [25, 200, 5],
        )}
        {field("pan", t("Pan speed (%)", "Швидкість руху (%)"), [25, 200, 5])}
        {field("grid", t("Line grid", "Лінії сітки"))}
        {field("top", t("Tools above hive on phones", "Інструменти зверху"))}
        {field("contrast", t("High contrast", "Високий контраст"))}
        {field("reduce", t("Reduce motion", "Менше руху"))}
        {field("distinct", t("Patterned outlines", "Візерунки контурів"))}
      </details>
      <details>
        <summary>{t("Keyboard shortcuts", "Клавіші")}</summary>
        {Object.entries(keys).map(([k, v]) => (
          <label key={k} className="row option">
            {labels[k]}
            <input
              className="shortcut"
              value={v.toUpperCase()}
              readOnly
              onKeyDown={(e) => {
                const c = e.key.toLowerCase();
                if (!/^[a-z]$/.test(c) || e.ctrlKey || e.metaKey) return;
                e.preventDefault();
                const old = Object.keys(keys).find((x) => keys[x] === c);
                if (old) keys[old] = v;
                keys[k] = c;
                update({ keys: JSON.stringify(keys) });
              }}
            />
          </label>
        ))}
      </details>
      <details>
        <summary>{t("Files and export", "Файли та експорт")}</summary>
        {field("autosave", t("Save locally", "Зберігати локально"))}
        {field("limit", t("Undo steps", "Кількість кроків"), [5, 100, 5])}
        {field("format", t("Project format", "Формат проєкту"), [
          "bssc",
          "json",
        ])}
        {field("image", t("Image format", "Формат зображення"), ["PNG", "SVG"])}
        {field("width", t("Image width", "Ширина зображення"), [360, 4096, 10])}
        {field("bg", t("Background", "Тло"), ["Dark", "Light", "Transparent"])}
        {field("title", t("Include name", "З назвою"))}
        {field("info", t("Include statistics", "Зі статистикою"))}
        <button
          onClick={() =>
            download(
              new Blob([
                JSON.stringify({
                  format: "bsscomb-settings",
                  version: 1,
                  settings: s,
                }),
              ]),
              "bsscomb-settings.json",
            )
          }
        >
          {t("Export settings", "Експорт налаштувань")}
        </button>
        <label className="row">
          {t("Import settings", "Імпорт налаштувань")}
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                if (f.size > 32000) throw Error();
                const next = importPrefs(await f.text());
                setError(false);
                if (
                  confirm(
                    t(
                      "Replace your settings with this file?",
                      "Замінити налаштування з файлу?",
                    ),
                  )
                )
                  update(next);
              } catch {
                setError(true);
              }
            }}
          />
        </label>
        {error && (
          <p role="alert">
            {t(
              "Unsupported settings. Nothing changed.",
              "Непідтримувані налаштування. Змін немає.",
            )}
          </p>
        )}
        <button
          onClick={() =>
            update({
              format: prefs.format,
              image: prefs.image,
              bg: prefs.bg,
              width: prefs.width,
              info: true,
              title: true,
            })
          }
        >
          {t("Reset export", "Скинути експорт")}
        </button>
      </details>
    </>
  );
}
