import { useState } from "react";
import {
  info,
  patterns,
  species,
  slots,
  type Frame,
  type Pattern,
  type resolve,
} from "./editor";
import { mutationColors } from "./rules";
import { Icon, Shape, tone } from "./Art";
export type T = (en: string, ua: string) => string;
const rarities = ["Mythic", "Event", "Legendary", "Epic", "Rare", "Common"];
export function Library({
  combo = false,
  f,
  t,
  favs,
  star,
  recent,
  matches,
  add,
  see,
  preview,
  wide,
  expand,
  close,
}: {
  combo?: boolean;
  f: Frame;
  t: T;
  favs: string[];
  star: (id: string) => void;
  recent: string[];
  matches: ReturnType<typeof resolve>;
  add: (r: Pattern | string) => void;
  see: (r: Pattern) => void;
  preview?: Pattern;
  wide: boolean;
  expand: () => void;
  close: () => void;
}) {
  const [q, Q] = useState(""),
    [mode, M] = useState(""),
    [attr, A] = useState(""),
    [kind, K] = useState(""),
    [effect, E] = useState(""),
    [order, O] = useState(false),
    [grid, G] = useState(false);
  const count = (code: string) =>
    f.cells.filter((b) => b?.code === code).length;
  const includes = (s: string) =>
    s.toLowerCase().includes(q.trim().toLowerCase());
  const actions = (id: string, r: Pattern | string) => (
    <div className="actions">
      <button
        title={t("Favorite", "Обране")}
        aria-pressed={favs.includes(id)}
        onClick={() => star(id)}
      >
        {favs.includes(id) ? "★" : "☆"}
      </button>
      <button
        className="plus"
        title={t("Add to hive", "Додати до вулика")}
        onClick={() => add(r)}
      >
        +
      </button>
      {typeof r !== "string" && (
        <button
          aria-pressed={preview === r}
          title={t("Preview shape", "Перегляд форми")}
          onClick={() => see(r)}
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M15 15L22 22" />
          </svg>
        </button>
      )}
    </div>
  );
  const statuses = [
    t("Matched", "Активні"),
    t("Rearrange", "Переставити"),
    t("Needs traits", "Потрібні зміни"),
    t("Missing", "Бракує"),
  ];
  const rows = combo
    ? patterns
        .map((r) => {
          const hit = matches.active.find((x) => x.r === r);
          const raw = hit ?? matches.candidates.find((x) => x.r === r);
          const missing = r.codes.filter(
            (code, k) =>
              count(code) <=
              r.codes.slice(0, k).filter((x) => x === code).length,
          );
          const group = hit
            ? 0
            : missing.length
              ? 3
              : raw && (raw.gifts.length || raw.muts.length)
                ? 2
                : 1;
          const name = r.codes.map((c) => info(c).name).join(" · ");
          const shared = raw
            ? matches.active
                .filter((a) => a.r !== r && a.p.some((i) => raw.p.includes(i)))
                .map((a) => a.r.name)
            : [];
          return { r, hit, raw, missing, group, name, shared };
        })
        .filter(
          ({ r, group, name }) =>
            includes(r.name + " " + name + " " + r.effect + " " + r.mutation) &&
            (!mode ||
              (mode === "fav"
                ? favs.includes(r.id)
                : group === Number(mode))) &&
            (!attr || r.codes.some((c) => c === attr)) &&
            (!kind || r.codes.length === +kind) &&
            (!effect || r.effect.toLowerCase().includes(effect)),
        )
        .sort((a, b) =>
          order
            ? a.r.name.localeCompare(b.r.name)
            : a.missing.length - b.missing.length ||
              a.r.name.localeCompare(b.r.name),
        )
    : [];
  const bees = combo
    ? []
    : species
        .filter(
          (b) =>
            (includes(b.name) ||
              patterns.some(
                (r) => includes(r.name) && r.codes.includes(b.code),
              )) &&
            (!attr || attr === b.rarity) &&
            (!kind || kind === b.color) &&
            (!mode ||
              (mode === "fav"
                ? favs.includes(b.code)
                : mode === "in"
                  ? count(b.code)
                  : recent.includes(b.code))),
        )
        .sort((a, b) =>
          order ? count(b.code) - count(a.code) : a.name.localeCompare(b.name),
        );
  const filters = combo
    ? statuses.map((s, i) => [String(i), s])
    : [
        ["in", t("In hive", "У вулику")],
        ["recent", t("Recent", "Нещодавні")],
      ];
  const reset = () => {
    Q("");
    M("");
    A("");
    K("");
    E("");
    O(false);
  };
  const total = combo ? rows.length : bees.length;
  return (
    <>
      <div className="row">
        <h2>
          {combo
            ? t("Combo library", "Комбінації")
            : t("Bee catalog", "Каталог бджіл")}
        </h2>
        {combo && (
          <button className="link desktop" onClick={expand}>
            {wide
              ? t("Back to hive ↙", "До вулика ↙")
              : t("Expand ↗", "Розгорнути ↗")}
          </button>
        )}
        <button className="mobile" onClick={close}>
          ×
        </button>
      </div>
      <div className="filters">
        <input
          type="search"
          aria-label={t("Search", "Пошук")}
          placeholder={
            combo
              ? t("Search combo, bee or bonus", "Комбінація, бджола або бонус")
              : t("Find a bee or combo", "Бджола чи комбінація")
          }
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <select
          aria-label={t("Filter", "Фільтр")}
          value={mode}
          onChange={(e) => M(e.target.value)}
        >
          <option value="">
            {t("Filter", "Фільтр")} ·{" "}
            {combo
              ? t("All combos", "Усі комбінації")
              : t("All bees", "Усі бджоли")}
          </option>
          {filters.map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
          <option value="fav">{t("Favorites", "Обране")}</option>
        </select>
        <details>
          <summary>{t("Advanced filters", "Додаткові фільтри")}</summary>
          <div className="flex">
            <select
              aria-label="Species or rarity"
              value={attr}
              onChange={(e) => A(e.target.value)}
            >
              <option value="">
                {combo
                  ? t("Any bee", "Будь-яка")
                  : t("All rarities", "Усі рідкості")}
              </option>
              {combo
                ? species.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.name}
                    </option>
                  ))
                : rarities.map((v) => <option key={v}>{v}</option>)}
            </select>
            <select
              aria-label="Size or color"
              value={kind}
              onChange={(e) => K(e.target.value)}
            >
              <option value="">
                {combo
                  ? t("Any size", "Розмір")
                  : t("All colors", "Усі кольори")}
              </option>
              {(combo
                ? Array.from(
                    new Set(patterns.map((r) => String(r.codes.length))),
                  )
                : ["Red", "Blue", "Colorless"]
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            {combo && (
              <select
                aria-label="Effect"
                value={effect}
                onChange={(e) => E(e.target.value)}
              >
                <option value="">{t("All effects", "Усі ефекти")}</option>
                {[
                  "attack",
                  "pollen",
                  "convert",
                  "capacity",
                  "honey",
                  "critical",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            )}
          </div>
          <button onClick={() => O(!order)}>
            {combo
              ? order
                ? "A–Z"
                : t("Fewest missing first", "Спершу найменше відсутніх")
              : order
                ? t("By count", "За кількістю")
                : "A–Z"}
          </button>
        </details>
      </div>
      <div className="row">
        <small>
          {total} / {combo ? patterns.length : species.length}
        </small>
        {!combo && (
          <button className="link" onClick={() => G(!grid)}>
            {grid ? t("List", "Список") : t("Grid", "Сітка")}
          </button>
        )}
        <button className="link" onClick={reset}>
          {t("Clear filters", "Очистити")}
        </button>
      </div>
      <div className="results" key={q + mode + kind + attr + effect}>
        {!total && (
          <p>
            {t(
              "No results. Try clearing filters.",
              "Нічого не знайдено. Очистьте фільтри.",
            )}
          </p>
        )}
        {(combo ? statuses : rarities).map((label, i) => {
          const items = combo
            ? rows
                .filter((x) => x.group === i)
                .map(({ r, name, raw, hit, missing, shared }) => (
                  <article key={r.id} style={{ borderLeftColor: tone(r) }}>
                    <div className="flex">
                      <Shape r={r} />
                      <div className="grow">
                        <b>{r.name}</b>
                        <small>{name}</small>
                      </div>
                      {actions(r.id, r)}
                    </div>
                    <p>{r.effect}</p>
                    <small>
                      {raw ? (
                        <>
                          <b>{t("Slots", "Комірки")}</b>{" "}
                          {raw.p.map((i) => slots[i]!.id).join(" · ")}
                        </>
                      ) : (
                        <>
                          {t("In hive", "У вулику")} ·{" "}
                          {[...new Set(r.codes)]
                            .filter(count)
                            .map((c) => info(c).name + " ×" + count(c))
                            .join(", ") || "—"}
                        </>
                      )}
                    </small>
                    {missing.length > 0 && (
                      <small>
                        {t("Missing", "Бракує")} ·{" "}
                        {missing.map((c) => info(c).name).join(", ")}
                      </small>
                    )}
                    {shared.length > 0 && (
                      <small>
                        {t("Overlaps", "Перетин")} · {shared.join(", ")}
                      </small>
                    )}
                    <div className="row">
                      <small>
                        {r.gift &&
                          "★ " +
                            [...new Set(r.gift)]
                              .map((c) => info(c).name)
                              .join(", ")}{" "}
                        {r.mutation && (
                          <span style={{ color: mutationColors[r.mutation] }}>
                            M · {r.mutation}
                          </span>
                        )}
                      </small>
                      <strong
                        style={{
                          color: hit
                            ? tone(r)
                            : missing.length
                              ? "#ffae97"
                              : "var(--gold)",
                        }}
                      >
                        {label} {missing.length || ""}
                      </strong>
                    </div>
                  </article>
                ))
            : bees
                .filter((b) => b.rarity === label)
                .map((b) => (
                  <article className="bee flex" key={b.code}>
                    <button
                      className="pick grow"
                      title={b.bonus}
                      onClick={() => add(b.code)}
                    >
                      <Icon code={b.code} />
                      <span>
                        {b.name}
                        <small>
                          {b.color} · {count(b.code)} {t("in hive", "у вулику")}
                        </small>
                      </span>
                    </button>
                    {actions(b.code, b.code)}
                  </article>
                ));
          return items.length ? (
            <details key={label} open>
              <summary>
                {label} · {items.length}
              </summary>
              <div className={!combo && grid ? "grid" : "cards"}>{items}</div>
            </details>
          ) : null;
        })}
      </div>
    </>
  );
}
