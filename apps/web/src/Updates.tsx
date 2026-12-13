import { useState } from "react";
import type { T } from "./Library";

type Entry = {
  version: string;
  feature: boolean;
  changes: [string, string, string][];
};
const releases: Entry[] = [
  {
    version: "0.1.0-alpha.1",
    feature: true,
    changes: [
      [
        "added",
        "Edit bees with the toolbar, keyboard or touch. Undo a whole brush stroke at once.",
        "Редагуйте бджіл інструментами, клавішами або дотиком. Скасовуйте рух пензля однією дією.",
      ],
      [
        "added",
        "Search 125 patterns, check traits and place combos with a preview.",
        "Знайдіть одну зі 125 комбінацій, перевірте умови та перегляньте розташування.",
      ],
      [
        "added",
        "Reopen local tabs, compare snapshots and export projects, PNG and SVG.",
        "Відкривайте вкладки, порівнюйте знімки й експортуйте проєкти, PNG та SVG.",
      ],
      [
        "added",
        "Reopen the cached editor offline in the same browser.",
        "Працюйте без мережі в тому самому браузері після першого завантаження.",
      ],
    ],
  },
];
export const version = releases[0]!.version;
export function notice(read: string, mode: string, history = releases) {
  if (!read) return "welcome";
  if (mode === "off") return "";
  const index = history.findIndex((x) => x.version === read);
  const changes = history.slice(0, index < 0 ? 1 : index);
  return changes.length && (mode === "all" || changes.some((x) => x.feature))
    ? "summary"
    : "";
}
export function Updates({
  t,
  read,
  summary,
  all,
}: {
  t: T;
  read: string;
  summary: boolean;
  all: () => void;
}) {
  const [q, Q] = useState(""),
    [filter, F] = useState(""),
    [chosen, C] = useState(version);
  const categories: Record<string, string> = {
    added: t("Added", "Додано"),
    improved: t("Improved", "Покращено"),
    fixed: t("Fixed", "Виправлено"),
    removed: t("Removed", "Видалено"),
  };
  const idx = releases.findIndex((x) => x.version === read);
  const entries = summary ? releases.slice(0, idx < 0 ? 1 : idx) : releases;
  const results = entries
    .map((r) => ({
      ...r,
      changes: r.changes.filter(
        ([k, a, b]) =>
          (!filter || filter === k) &&
          (r.version + " " + a + " " + b)
            .toLowerCase()
            .includes(q.toLowerCase().trim()),
      ),
    }))
    .filter((r) => r.changes.length);
  const display = summary
    ? results
    : results.filter(
        (r) =>
          r.version ===
          (results.find((x) => x.version === chosen) ?? results[0])?.version,
      );
  return (
    <div className={summary ? "stack" : "log-layout"}>
      {!summary && (
        <div className="stack">
          <input
            type="search"
            placeholder={t("Search releases", "Пошук оновлень")}
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <select
            aria-label={t("Filter changes", "Фільтр змін")}
            value={filter}
            onChange={(e) => F(e.target.value)}
          >
            <option value="">{t("All changes", "Усі зміни")}</option>
            {Object.entries(categories).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <div className="versions">
            {results.map((r) => (
              <button
                key={r.version}
                aria-pressed={r.version === display[0]?.version}
                onClick={() => C(r.version)}
              >
                {r.version}
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        {!display.length && t("No results", "Немає результатів")}
        {display.map((r) => (
          <article key={r.version}>
            <h2>{r.version}</h2>
            {Object.entries(categories).map(
              ([k, label]) =>
                r.changes.some((c) => c[0] === k) && (
                  <div key={k}>
                    <strong>{label}</strong>
                    <ul>
                      {r.changes
                        .filter((c) => c[0] === k)
                        .map(([, a, b]) => (
                          <li key={a}>{t(a, b)}</li>
                        ))}
                    </ul>
                  </div>
                ),
            )}
          </article>
        ))}
      </div>
      {summary && (
        <button onClick={all}>{t("Full changelog", "Усі зміни")}</button>
      )}
    </div>
  );
}
