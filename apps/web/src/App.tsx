import { ToolIcon, shortcuts } from "./Tools";
import { Preferences } from "./Preferences";
import {
  useMemo,
  useEffect,
  useRef,
  useState,
  lazy,
  Suspense,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  create,
  frame,
  defaults,
  bee,
  move,
  translate,
  slots,
  info,
  patterns,
  species,
  resolve,
  placement,
  change,
  travel,
  type Frame,
  type Board,
  type Traits,
  type Pattern,
  type Doc,
  keyOf,
} from "./editor";
import {
  connect,
  decode,
  download,
  encode,
  fresh,
  prefs,
  type Workspace,
  type Prefs,
} from "./workspace";
import { mutations } from "./rules";
import { Canvas } from "./Canvas";
import { Library, type T } from "./Library";
import { Icon, BoardArt } from "./Art";
const ExportPanel = lazy(() =>
  import("./Export").then((m) => ({ default: m.ExportPanel })),
);

import { Updates, notice, version } from "./Updates";
const tools = [
  ["select", "➤", "Select", "Вибір"],
  ["multi", "⛶", "Multi-select", "Кілька бджіл"],
  ["replace", "⇄", "Replace", "Заміна"],
  ["sample", "⚗", "Eyedropper", "Піпетка"],
  ["brush", "✎", "Brush", "Пензель"],
  ["combo", "✥", "Move combination", "Перемістити комбінацію"],
  ["place", "⬡", "Place combo", "Додати комбінацію"],
  ["level", "≪", "Level", "Рівень"],
  ["gift", "☆", "Gift", "Обдарувати"],
  ["mut", "☢", "Mutation", "Мутація"],
  ["lock", "⚿", "Lock", "Замок"],
  ["erase", "◇", "Eraser", "Гумка"],
  ["pan", "✋", "Pan", "Переміщення"],
] as const;
function Dialog({
  title,
  close,
  children,
  large = false,
  anchor,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  large?: boolean;
  anchor?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    const cell = document.querySelector('[data-slot="' + anchor + '"]');
    if (cell && window.innerWidth > 960) {
      const r = cell.getBoundingClientRect();
      d.style.width = "370px";
      d.style.margin = "0";
      d.style.left =
        Math.max(
          8,
          Math.min(window.innerWidth - 380, r.x + r.width / 2 - 185),
        ) + "px";
      d.style.top =
        Math.max(
          8,
          Math.min(
            window.innerHeight - d.offsetHeight - 10,
            r.bottom + 8 + d.offsetHeight < window.innerHeight
              ? r.bottom + 8
              : r.top - d.offsetHeight - 8,
          ),
        ) + "px";
    }
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={large ? "large" : ""}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          (e.target as HTMLElement).blur();
          close();
        }
      }}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
type Store = Awaited<ReturnType<typeof connect>>;
export function App() {
  const [db, D] = useState<Store | null>();
  useEffect(() => {
    connect()
      .then(D)
      .catch(() => D(null));
  }, []);
  return db === undefined ? (
    <main className="loading">⬢ bsscomb</main>
  ) : (
    <Editor db={db} />
  );
}
function Editor({ db }: { db: Store | null }) {
  const [w, W] = useState(() => {
      const current = db?.initial ?? fresh(false);
      if (!current.settings.startBlank) return current;
      const blank = create(
        false,
        current.settings.newName.trim() || "New hive",
      );
      return { ...current, active: blank.id, docs: [...current.docs, blank] };
    }),
    [status, S] = useState(db ? "saving" : "error");
  const d = w.docs.find((x) => x.id === w.active)!,
    s = w.settings;
  const t: T = (a, b) => (s.uk ? b : a);
  const [modal, M] = useState(!db ? "recovery" : notice(w.read, s.updates));
  const [panel, P] = useState(""),
    [wide, X] = useState(false),
    [menu, U] = useState(""),
    [rename, N] = useState(false),
    [zoom, Z] = useState(100),
    [note, B] = useState("");
  const [tool, T] = useState(s.defaultTool),
    [selection, A] = useState<number[]>([]),
    [traits, H] = useState<Traits>({
      level: s.level,
      gifted: s.gift,
      mutation: s.mut,
      amount: s.mut ? s.amount : 0,
    }),
    [brush, C] = useState("B"),
    [query, Q] = useState("");
  const [place, R] = useState<Pattern | null>(null),
    [spot, J] = useState<number[]>([]),
    [paused, L] = useState(false),
    [look, V] = useState<Pattern>(),
    [paint, Y] = useState<Board>(),
    [moving, G] = useState<number[]>([]);
  const [pending, I] = useState<ReturnType<typeof decode>>(),
    [compare, K] = useState("");
  const firstLoad = useRef(true);
  const file = useRef<HTMLInputElement>(null),
    timer = useRef(0);
  const action = useRef<{
    start: number;
    from: number[];
    paint?: Board;
    value: boolean;
    moved: boolean;
    skip?: boolean;
    seen: Set<number>;
  } | null>(null);
  const matching = useMemo(() => resolve(d), [d]),
    sel = selection[0],
    picked = sel === undefined ? null : d.cells[sel],
    selected = tool === "select" && picked ? sel : undefined;
  const paintTool = ["brush", "erase", "level", "gift", "mut", "lock"].includes(
    tool,
  );
  const configurable = ["brush", "mut", "level"].includes(tool);
  const choose = (a: string) => {
    M(a);
    U("");
    Q("");
  };
  const say = (message: string) => {
    B(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => B(""), 3200);
  };
  const update = (patch: Partial<Workspace>) =>
    W((old) => ({ ...old, ...patch }));
  function put(doc: Doc, patch: Partial<Workspace> = {}) {
    W((old) => ({
      ...old,
      ...patch,
      docs: old.docs.map((x) => (x.id === doc.id ? doc : x)),
    }));
  }
  function commit(p: Partial<Frame>, patch?: Partial<Workspace>) {
    try {
      put(change(d, p, s.limit), patch);
      return true;
    } catch (e) {
      say((e as Error).message);
      return false;
    }
  }
  function settings(patch: Partial<Prefs>) {
    if (
      "level" in patch ||
      "gift" in patch ||
      "mut" in patch ||
      "amount" in patch
    ) {
      const n = { ...s, ...patch };
      H({
        level: n.level,
        gifted: n.gift,
        mutation: n.mut,
        amount: n.mut ? n.amount : 0,
      });
    }
    update({ settings: { ...s, ...patch } });
  }
  function cancel() {
    action.current = null;
    A([]);
    V(undefined);
    G([]);
    R(null);
    J([]);
    L(false);
    Y(undefined);
    U("");
    B("");
    N(false);
  }
  function equip(name: string) {
    cancel();
    T(name);
    P("");
    X(false);
  }
  function close() {
    if (modal === "welcome" || modal === "log" || modal === "summary")
      update({ read: version });
    M("");
    Q("");
  }
  function newDoc(doc: Doc) {
    equip("select");
    update({ docs: [...w.docs, doc], active: doc.id });
    close();
  }
  function undo(key: "undo" | "redo") {
    cancel();
    put(travel(d, key));
  }
  function save(ext = s.format) {
    download(
      new Blob([encode(d, w.favorites)], { type: "application/json" }),
      d.name + "." + ext,
    );
    U("");
  }
  useEffect(() => {
    document.documentElement.lang = s.uk ? "uk" : "en";
    if (!db) return;
    if (firstLoad.current) {
      firstLoad.current = false;
      if (db.initial === w && db.initial.read) {
        S("saved");
        return;
      }
    }
    if (!s.autosave) {
      S("paused");
      return;
    }
    let current = true;
    S("saving");
    db.save(w).then(
      () => {
        if (current) S("saved");
      },
      () => {
        if (current) S("error");
      },
    );
    return () => {
      current = false;
    };
  }, [db, w, s.uk]);
  useEffect(() => {
    function leave(e: BeforeUnloadEvent) {
      if (status !== "saved") {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [status]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (modal) return;
      if (e.key === "Escape") {
        equip("select");
        return;
      }
      if ((e.target as Element)?.closest("input,select,textarea")) return;
      if (e.ctrlKey || e.metaKey) {
        const k = e.key.toLowerCase();
        if (["s", "o", "z", "y"].includes(k)) {
          e.preventDefault();
          if (k === "s") save();
          else if (k === "o") file.current?.click();
          else undo(k === "y" || e.shiftKey ? "redo" : "undo");
        }
      } else if (e.key === "Delete" && selection.length) remove();
      else if (!e.altKey) {
        const k = Object.entries({ ...shortcuts, ...JSON.parse(s.keys) }).find(
          ([, v]) => v === e.key.toLowerCase(),
        )?.[0];
        if (k) equip(k);
        else if (e.key === "f") Z(100);
        else if (e.key === "?") choose("help");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  function remove() {
    commit({
      cells: d.cells.map((b, i) =>
        selection.includes(i) && !b?.locked ? null : b,
      ),
    });
    cancel();
  }
  function editBee(p: Partial<Traits> & { locked?: boolean }) {
    if (
      !picked ||
      sel === undefined ||
      (picked.locked && p.locked === undefined)
    )
      return;
    const cells = d.cells.slice();
    cells[sel] = { ...picked, ...p };
    commit({ cells });
  }
  function add(r: Pattern | string) {
    equip("select");
    if (typeof r === "string") {
      T("add");
      C(r);
    } else R(r);
  }
  const recent = (code: string) =>
    [code, ...w.recent.filter((v) => v !== code)].slice(0, 12);
  function pathAt(r: Pattern, i: number) {
    const possible = r.paths.filter((p) => p.includes(i));
    return (
      possible.find((p) => p[Math.floor(p.length / 2)] === i) ??
      possible[0] ??
      []
    );
  }
  function see(r: Pattern) {
    equip("select");
    if (r === look) return;
    V(r);
    const p = matching.candidates.find((a) => a.r === r)?.p ?? pathAt(r, 22);
    J(p);
  }
  function putCombo(reuse?: boolean) {
    if (!place) return;
    try {
      const plan = placement(
        d,
        place,
        spot,
        reuse ?? s.reuse !== "new",
        traits,
      );
      if (plan.optional && reuse === undefined && s.reuse === "ask") {
        choose("reuse");
        return;
      }
      commit({ cells: plan.cells, priority: plan.priority });
      close();
      cancel();
    } catch (e) {
      say((e as Error).message);
    }
  }
  function stroke(i: number) {
    const a = action.current;
    if (!a?.paint || a.seen.has(i)) return;
    a.seen.add(i);
    const c = a.paint.slice(),
      b = c[i];
    if (tool === "brush") {
      if (b) return;
      if (info(brush).rarity === "Event" && c.some((x) => x?.code === brush)) {
        say(t("Event bee already present", "Ця бджола вже є"));
        return;
      }
      c[i] = bee(brush, traits);
    } else if (!b) return;
    else if (tool === "lock") c[i] = { ...b, locked: a.value };
    else if (b.locked) {
      say(t("Locked", "Заблоковано"));
      return;
    } else if (tool === "erase") c[i] = null;
    else if (tool === "gift") c[i] = { ...b, gifted: a.value };
    else if (tool === "level") c[i] = { ...b, level: traits.level };
    else if (tool === "mut")
      c[i] = { ...b, mutation: traits.mutation, amount: traits.amount };
    a.paint = c;
    Y(c);
  }
  function press(i: number) {
    if (tool === "pan") return;
    if (menu || look) {
      cancel();
      return;
    }
    if (place) {
      if (!paused) {
        const path = pathAt(place, i);
        J(path);
        L(!!path.length);
      } else cancel();
      return;
    }
    const b = d.cells[i];
    if (tool === "add") {
      if (b) {
        say(
          t(
            "Choose an empty slot or use Replace",
            "Виберіть порожню комірку або Заміна",
          ),
        );
        return;
      }
      const c = d.cells.slice();
      c[i] = bee(brush, traits);
      if (commit({ cells: c }, { recent: recent(brush) })) equip("select");
      return;
    }
    if (tool === "place") {
      A([i]);
      choose("pickCombo");
      return;
    }
    if (tool === "replace") {
      if (b?.locked) return;
      A([i]);
      choose("replace");
      return;
    }
    if (tool === "sample") {
      if (b) {
        C(b.code);
        H(stampTraits(b));
        equip("brush");
      }
      return;
    }
    if (paintTool) {
      if (tool !== "brush" && !b) return;
      action.current = {
        start: i,
        from: [],
        value: tool === "gift" ? !b?.gifted : !b?.locked,
        moved: false,
        paint: d.cells,
        seen: new Set(),
      };
      stroke(i);
      return;
    }
    let from = selection.includes(i) ? selection : [i];
    if (tool === "combo") {
      const existing = matching.active.find(
        (a) => a.p.join() === selection.join(),
      );
      if (existing && !selection.includes(i)) {
        const to = translate(
          selection,
          selection[Math.floor(selection.length / 2)]!,
          i,
        );
        try {
          commit({
            cells: move(d.cells, selection, to),
            priority: [keyOf(existing.r, to), ...d.priority].slice(0, 125),
          });
          A([]);
        } catch {
          say(t("Locked or outside hive", "Заблоковано або поза вуликом"));
        }
        return;
      }
      const hit = matching.active.find((a) => a.p.includes(i));
      if (hit) {
        from = hit.p;
        A(from);
      } else {
        T("select");
        A(b ? [i] : []);
        return;
      }
    }
    action.current = {
      start: i,
      from,
      moved: false,
      value: false,
      seen: new Set(),
    };
  }
  function over(i: number, drag: boolean) {
    if (place && !paused) {
      J(pathAt(place, i));
      return;
    }
    const a = action.current;
    if (!drag || !a) return;
    if (a.paint) {
      stroke(i);
      return;
    }
    if (a.start !== i) a.moved = true;
    if (a.moved) G(translate(a.from, a.start, i).filter((j) => j >= 0));
  }
  function finish(i: number) {
    const a = action.current;
    action.current = null;
    Y(undefined);
    G([]);
    if (!a || i < 0) return;
    if (a.paint) {
      commit(
        { cells: a.paint },
        tool === "brush" ? { recent: recent(brush) } : {},
      );
      return;
    }
    try {
      if (a.moved && i !== a.start) {
        if (tool === "multi" && !selection.includes(a.start)) {
          const first = slots[a.start]!,
            end = slots[i]!;
          A(
            slots
              .filter(
                ({ x, y }) =>
                  (x - first.x) * (x - end.x) <= 0 &&
                  (y - first.y) * (y - end.y) <= 0,
              )
              .map((p) => p.index),
          );
          return;
        }
        const to = translate(a.from, a.start, i);
        const cells = move(d.cells, a.from, to);
        const hit = matching.active.find((x) => x.p.join() === a.from.join());
        commit({
          cells,
          ...(hit
            ? { priority: [keyOf(hit.r, to), ...d.priority].slice(0, 125) }
            : {}),
        });
        A(tool === "multi" ? to : []);
        return;
      }
      if (tool === "multi") {
        A(
          selection.includes(i)
            ? selection.filter((j) => j !== i)
            : [...selection, i],
        );
        return;
      }
      if (tool === "combo") return;
      if (sel !== undefined && sel !== i) {
        commit({ cells: move(d.cells, [sel], [i]) });
        A([]);
      } else A(sel === i || !d.cells[i] ? [] : [i]);
    } catch {
      say(t("Locked or outside hive", "Заблоковано або поза вуликом"));
    }
  }
  const warning = (indices: number[]) =>
    indices.length
      ? t("Replaces ", "Заміна ") +
        indices
          .map((j) => slots[j]!.id + " " + info(d.cells[j]!.code).name)
          .join(", ")
      : "";
  let replaced: number[] = [];
  let shown = paint ?? d.cells,
    valid = false;
  if (place && spot.length)
    try {
      const proposal = placement(d, place, spot, s.reuse !== "new", traits);
      shown = proposal.cells;
      replaced = proposal.replacements;
      valid = true;
    } catch {
      valid = false;
    }
  if (look && !matching.candidates.some((x) => x.r === look)) {
    shown = d.cells.slice();
    spot.forEach((n, k) => (shown[n] = bee(look.codes[k]!)));
  }
  const toggle = (k: keyof Prefs, label: string) => (
    <label className="row option" key={k}>
      {label}
      <input
        type="checkbox"
        checked={!!s[k]}
        onChange={() => settings({ [k]: !s[k] })}
      />
    </label>
  );
  const views = (
    <>
      {toggle("ids", t("Slot IDs", "Номери комірок"))}
      {toggle("outlines", t("Combo outlines", "Контури комбінацій"))}
      {toggle("levels", t("Bee levels", "Рівні"))}
      {toggle("gifts", t("Gifted outlines", "Обдарованість"))}
      {toggle("colors", t("Mutation colors", "Кольори мутацій"))}
      {toggle("dots", t("Canvas grid", "Сітка"))}
    </>
  );
  const library = (combo: boolean) => (
    <Library
      {...{
        combo,
        t,
        wide,
        see,
        add,
        f: d,
        preview: look,
        matches: matching,
        recent: w.recent,
        favs: w.favorites,
      }}
      close={() => P("")}
      expand={() => X(!wide)}
      star={(k) =>
        update({
          favorites: w.favorites.includes(k)
            ? w.favorites.filter((v) => v !== k)
            : [...w.favorites, k],
        })
      }
    />
  );
  const beeLibrary = useMemo(
    () => library(false),
    [d, wide, w.recent, w.favorites, look, s.uk],
  );
  const comboLibrary = useMemo(
    () => library(true),
    [d, wide, w.recent, w.favorites, look, s.uk],
  );
  const menuButton = (k: string, n: string, child: ReactNode) => (
    <div className="menu">
      <button aria-expanded={menu === k} onClick={() => U(menu === k ? "" : k)}>
        {n}
      </button>
      {menu === k && <div className="popup stack">{child}</div>}
    </div>
  );
  const item = (label: string, go: () => void) => (
    <button
      onClick={() => {
        U("");
        go();
      }}
    >
      {label}
    </button>
  );
  const fileMenu = (
    <>
      {item(t("New hive", "Новий вулик"), () =>
        newDoc(create(false, s.newName.trim() || t("New hive", "Новий вулик"))),
      )}
      {item(t("Open project", "Відкрити проєкт"), () => file.current?.click())}
      {item(t("Save project", "Зберегти проєкт") + " · ." + s.format, () =>
        save(),
      )}
      {item(
        s.format === "json" ? "Export .bssc" : t("Export JSON", "Експорт JSON"),
        () => save(s.format === "json" ? "bssc" : "json"),
      )}
      {item(t("Export image", "Експорт зображення"), () => choose("export"))}
      {item(t("Recently closed", "Нещодавно закриті"), () => choose("trash"))}
    </>
  );
  const more = (
    <>
      {item(t("Project details", "Опис проєкту"), () => choose("details"))}
      {item(t("Duplicate hive", "Дублювати вулик"), () =>
        newDoc({
          ...d,
          name: d.name.slice(0, 108) + " · 2",
          id: crypto.randomUUID(),
          undo: [],
          redo: [],
        }),
      )}
      {item(t("History", "Історія"), () => choose("history"))}
    </>
  );
  const extras = (
    <>
      {item(t("Snapshots", "Знімки"), () => choose("snap"))}
      {item(t("Compare", "Порівняти"), () => choose("compare"))}
      {item(t("Bonuses", "Бонуси"), () => choose("bonus"))}
    </>
  );
  const log =
    t("Changelog", "Журнал змін") +
    (w.read !== version && s.updates !== "off" ? " ●" : "");
  const help = (
    <>
      {item(t("Help", "Довідка"), () => choose("help"))}
      {item(t("Settings", "Налаштування"), () => choose("settings"))}
      {item(log, () => choose("log"))}
    </>
  );
  const current = tools.find((a) => a[0] === tool);
  const label =
    place?.name ??
    look?.name ??
    (tool === "add"
      ? "+ " + info(brush).name
      : current
        ? t(current[2], current[3])
        : "");
  const config = () => choose("tool");
  const message =
    note ||
    (place
      ? valid
        ? warning(replaced) || place.name
        : t("Choose an unlocked position", "Виберіть вільну позицію")
      : look
        ? look.name + " · " + t("Tap to dismiss", "Торкніться, щоб закрити")
        : selected !== undefined
          ? slots[selected]!.id + " · " + info(picked!.code).name + " Bee"
          : selection.length
            ? t("Selected", "Вибрано") + " · " + selection.length
            : tool !== "select"
              ? label
              : "");
  return (
    <div
      className={
        "app " +
        s.theme +
        (s.theme === "System" &&
        matchMedia("(prefers-color-scheme:light)").matches
          ? " day"
          : "") +
        (s.compact ? " compact" : "") +
        (wide ? " wide" : "") +
        (s.contrast ? " contrast" : "") +
        (s.reduce ? " still" : "") +
        (s.top ? " top" : "")
      }
      style={
        {
          "--gold": s.accent,
          "--left": s.left
            ? Math.min(34, (Math.max(265, s.left) * 100) / window.innerWidth) +
              "vw"
            : undefined,
          "--right": s.right
            ? Math.min(36, (Math.max(332, s.right) * 100) / window.innerWidth) +
              "vw"
            : undefined,
          fontSize: (s.font * s.scale) / 100,
        } as CSSProperties
      }
      onPointerDown={(e) => {
        if (!(e.target as Element).closest(".menu")) U("");
      }}
    >
      <input
        hidden
        ref={file}
        type="file"
        accept=".json,.bssc"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            if (f.size > 8000000) throw Error();
            const data = decode(await f.text());
            I(data);
            choose("import");
          } catch (err) {
            if (
              err instanceof Error &&
              err.message === "Unsupported empty-slot lock"
            ) {
              say(
                t(
                  "This file locks empty slots. Unlock them in the original editor before exporting.",
                  "Файл містить заблоковані порожні комірки. Розблокуйте їх перед експортом.",
                ),
              );
              return;
            }
            say(
              t(
                "Invalid or unsupported file. Hive unchanged.",
                "Непідтримуваний файл. Вулик не змінено.",
              ),
            );
          }
        }}
      />
      <header>
        <b className="logo">
          <span>⬢</span> bsscomb
        </b>
        <nav className="desktop">
          {menuButton("file", t("File", "Файл"), fileMenu)}
          {menuButton(
            "edit",
            t("Edit", "Зміни"),
            <>
              {item(t("Undo", "Скасувати"), () => undo("undo"))}
              {item(t("Redo", "Повторити"), () => undo("redo"))}
              {more}
              {extras}
            </>,
          )}
          {menuButton("view", t("View", "Вигляд"), views)}
          {menuButton(
            "tools",
            t("Tools", "Інструменти"),
            tools.map(([k, icon, en, uk]) => (
              <button key={k} onClick={() => equip(k)}>
                {icon} {t(en, uk)}
              </button>
            )),
          )}
          {help}
        </nav>
        <small className="desktop">{version}</small>
        <small className="save" role="status">
          {status === "saved"
            ? t("Saved locally", "Збережено")
            : status === "paused"
              ? t("Autosave off", "Автозбереження вимкнено")
              : status === "saving"
                ? t("Saving…", "Збереження…")
                : t("Unsaved · export a copy", "Не збережено · експортуйте")}
        </small>
        {status === "error" && db && (
          <button onClick={() => W({ ...w })}>↻</button>
        )}
        <div className="grow" />
        <small className="desktop matches">
          {matching.active.length} {t("active", "активні")}
        </small>
        <button
          title={t("Undo", "Скасувати")}
          disabled={!d.undo.length}
          onClick={() => undo("undo")}
        >
          ↶
        </button>
        <button
          title={t("Redo", "Повторити")}
          disabled={!d.redo.length}
          onClick={() => undo("redo")}
        >
          ↷
        </button>
        <div className="mobile">
          {menuButton(
            "mobile",
            "☰",
            <>
              {fileMenu}
              {more}
              {extras}
              {help}
            </>,
          )}
        </div>
      </header>
      <div className="tabs">
        {w.docs.map((doc) => (
          <div className={doc === d ? "active" : ""} key={doc.id}>
            <button
              onClick={() => {
                equip("select");
                update({ active: doc.id });
              }}
            >
              {doc.name}
            </button>
            <button
              title={t("Close hive", "Закрити вулик")}
              onClick={() => {
                const docs = w.docs.filter((x) => x !== doc);
                if (!docs.length) docs.push(create());
                equip("select");
                update({
                  docs,
                  active: doc === d ? docs[0]!.id : d.id,
                  trash: [doc, ...w.trash].slice(0, 20),
                });
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button
          title={t("New hive", "Новий вулик")}
          onClick={() =>
            newDoc(
              create(false, s.newName.trim() || t("New hive", "Новий вулик")),
            )
          }
        >
          +
        </button>
        <div className="grow" />
        <div className="desktop">{extras}</div>
      </div>
      <main>
        <aside className={"bees " + (panel === "bees" ? "show" : "")}>
          {beeLibrary}
        </aside>
        <section className={s.grid ? "lines" : s.dots ? "dots" : ""}>
          <div className="bar">
            {rename ? (
              <form
                className="flex grow"
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = String(
                    new FormData(e.currentTarget).get("name"),
                  ).trim();
                  if (name) {
                    commit({ name });
                    N(false);
                  }
                }}
              >
                <input
                  name="name"
                  aria-label="Hive name"
                  maxLength={80}
                  defaultValue={d.name}
                  autoFocus
                />
                <button>✓</button>
              </form>
            ) : (
              <div className="flex grow">
                <h2>{d.name}</h2>
                <button
                  title={t("Rename", "Перейменувати")}
                  onClick={() => N(true)}
                >
                  ✎
                </button>
              </div>
            )}
            <button
              disabled={zoom <= 100}
              onClick={() => Z(Math.max(100, zoom - 25))}
            >
              −
            </button>
            <button title={t("Fit", "Вмістити")} onClick={() => Z(100)}>
              {zoom}%
            </button>
            <button
              disabled={zoom >= 350}
              onClick={() => Z(Math.min(350, zoom + 25))}
            >
              +
            </button>
            <button
              className="desktop"
              title={t("Full screen", "На весь екран")}
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.querySelector(".app")?.requestFullscreen?.()
              }
            >
              ⛶
            </button>
            {menuButton("display", menu === "display" ? "⌄" : "☰", views)}
          </div>
          <div className="notice">
            {message && <span>{message}</span>}
            {configurable && (
              <button onClick={config}>
                {tool === "brush"
                  ? info(brush).name
                  : tool === "level"
                    ? "Lv " + traits.level
                    : traits.mutation || t("None", "Немає")}{" "}
                ⌄
              </button>
            )}
            {(selection.length > 0 || look || place || tool === "add") && (
              <button
                title={t("Cancel", "Скасувати")}
                onClick={() => equip("select")}
              >
                ×
              </button>
            )}
          </div>
          <Canvas
            {...{
              cells: shown,
              s,
              zoomBy: (delta) =>
                Z((z) => Math.max(100, Math.min(350, z + delta))),
              pending: matching.candidates.filter(
                (c) => !matching.active.some((a) => a.key === c.key),
              ),
              active: matching.active,
              selection,
              preview: moving.length ? moving : spot,
              tool,
              t,
              zoom,
              press,
              over,
              finish,
              selected,
              valid,
              pause: paused,
              edit: () => choose("bee"),
              del: remove,
              lock: () => editBee({ locked: !picked?.locked }),
              confirm: () => putCombo(),
              again: () => L(false),
              cancel: () => {
                if (place || look || tool === "add") equip("select");
                else cancel();
              },
              right: () =>
                place || look || tool === "add"
                  ? equip("select")
                  : configurable
                    ? config()
                    : cancel(),
            }}
          />
          <div className="rail">
            {tools.map(([k, , en, uk]) => (
              <button
                key={k}
                title={t(en, uk)}
                aria-label={t(en, uk)}
                data-tip={t(en, uk)}
                aria-pressed={tool === k && !place && !look}
                onContextMenu={(e) => {
                  e.preventDefault();
                  equip(k);
                  if (["brush", "level", "mut"].includes(k)) config();
                }}
                onClick={() => {
                  if (tool === k && configurable) config();
                  else equip(k);
                }}
              >
                <ToolIcon name={k} />
              </button>
            ))}
          </div>
        </section>
        <aside className={"combos " + (panel === "combos" ? "show" : "")}>
          {comboLibrary}
          <small className="foot">
            {t(
              "Estimated bonuses · archive rules",
              "Орієнтовні бонуси · архівні правила",
            )}
          </small>
        </aside>
      </main>
      <nav className="mobile bottom">
        <button aria-pressed={panel === "bees"} onClick={() => P("bees")}>
          {t("Bees", "Бджоли")}
        </button>
        <button aria-pressed={!panel} onClick={() => P("")}>
          {t("Hive", "Вулик")}
        </button>
        <button aria-pressed={panel === "combos"} onClick={() => P("combos")}>
          {t("Combos", "Комбінації")} · {matching.active.length}
        </button>
      </nav>
      {modal && (
        <Dialog
          large={modal === "export" || modal === "compare" || modal === "log"}
          anchor={
            modal === "replace" || modal === "bee" || modal === "pickCombo"
              ? sel
              : undefined
          }
          close={close}
          title={
            (
              {
                details: t("Project details", "Опис проєкту"),
                history: t("History", "Історія"),
                pickCombo: t("Place combo", "Додати комбінацію"),
                welcome: t("Welcome to bsscomb", "Вітаємо в bsscomb"),
                summary: t("What’s new", "Що нового"),
                log: t("Changelog", "Журнал змін"),
                recovery: t("Storage unavailable", "Сховище недоступне"),
                reuse: t("Reuse bees?", "Використати наявних бджіл?"),
                tool: label,
                bee: picked ? info(picked.code).name : "",
                replace: t("Replace bee", "Замінити бджолу"),
                settings: t("Settings", "Налаштування"),
                snap: t("Snapshots", "Знімки"),
                compare: t("Compare hives", "Порівняти вулики"),
                trash: t("Recently closed", "Нещодавно закриті"),
                import: t("Open project", "Відкрити проєкт"),
                export: t("Export image", "Експорт зображення"),
                bonus: t("Bonuses · estimates", "Бонуси · орієнтовні"),
                help: t("Quick guide", "Коротка довідка"),
              } as Record<string, string>
            )[modal] ?? ""
          }
        >
          {modal === "details" && (
            <>
              <input
                aria-label={t("Name", "Назва")}
                defaultValue={d.name}
                maxLength={80}
                onBlur={(e) => {
                  if (e.target.value.trim())
                    commit({ name: e.target.value.trim() });
                }}
              />
              <textarea
                maxLength={2000}
                placeholder={t("Description", "Опис")}
                defaultValue={d.description}
                onBlur={(e) => commit({ description: e.target.value })}
              />
            </>
          )}
          {modal === "history" && (
            <>
              {!d.undo.length && t("No earlier edits", "Ще немає змін")}
              {d.undo
                .slice()
                .reverse()
                .map((f, i) => (
                  <div key={i} className="row">
                    {d.undo.length - i} · {f.name} ·{" "}
                    {f.cells.filter(Boolean).length}/50
                    <button
                      onClick={() => {
                        commit(f);
                        cancel();
                        close();
                      }}
                    >
                      {t("Restore", "Відновити")}
                    </button>
                  </div>
                ))}
            </>
          )}
          {modal === "pickCombo" && (
            <>
              <input
                type="search"
                placeholder={t("Search combos", "Пошук комбінацій")}
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              <div className="stack pickerList">
                {patterns
                  .filter((r) =>
                    r.name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        const p = pathAt(r, sel!);
                        add(r);
                        J(p);
                        L(!!p.length);
                        close();
                      }}
                    >
                      {r.name}
                    </button>
                  ))}
              </div>
            </>
          )}
          {modal === "export" && (
            <Suspense fallback={<p>…</p>}>
              <ExportPanel
                {...{ d, w, t, update: (presets) => update({ presets }) }}
              />
            </Suspense>
          )}
          {modal === "recovery" && (
            <>
              <p>
                {t(
                  "Your previous data has been left untouched. Editing is temporary. Download a project before closing.",
                  "Попередні дані збережено без змін. Завантажте проєкт перед виходом.",
                )}
              </p>
              <button onClick={() => location.reload()}>
                {t("Retry", "Повторити")}
              </button>
            </>
          )}
          {modal === "welcome" && (
            <>
              <div className="intro flex">
                <Icon code="B" />
                <div>
                  <h2>
                    {t("Your first hive is ready", "Ваш перший вулик готовий")}
                  </h2>
                  <p>
                    {t(
                      "Pick a bee or use Brush to fill empty slots. Select two bees to swap them.",
                      "Оберіть бджолу або пензель. Виберіть двох бджіл, щоб поміняти їх місцями.",
                    )}
                  </p>
                </div>
              </div>
              <p>
                {t(
                  "Hives stay in this browser. Use File → Save project for a backup.",
                  "Вулики збережено в браузері. Файл → Зберегти проєкт створює резервну копію.",
                )}
              </p>
              <div className="row">
                <button onClick={() => choose("log")}>{log}</button>
                <button className="primary" onClick={close}>
                  {t("Start editing", "До редактора")}
                </button>
              </div>
            </>
          )}
          {modal === "help" && (
            <>
              <p>
                {t(
                  "Select two slots to swap. Drag a group with Multi-select. Use the middle mouse button or Hand to pan when zoomed.",
                  "Оберіть дві комірки для обміну. Перетягуйте групи. Для навігації скористайтесь середньою кнопкою миші.",
                )}
              </p>
              <p>
                {t(
                  "Right-click a tool or tap it twice to configure. Escape cancels a preview. Ctrl+Z undoes a stroke. Ctrl+S downloads a backup.",
                  "Права кнопка миші або подвійний дотик відкриває параметри. Escape скасовує перегляд. Ctrl+Z скасовує дію. Ctrl+S зберігає копію.",
                )}
              </p>
              <small>
                {t(
                  "Archive data from Hive Combos. Bonus values are estimates.",
                  "Архівні дані Hive Combos. Бонуси орієнтовні.",
                )}
              </small>
            </>
          )}
          {(modal === "log" || modal === "summary") && (
            <Updates
              t={t}
              summary={modal === "summary"}
              read={w.read}
              all={() => M("log")}
            />
          )}
          {modal === "settings" && (
            <>
              <label className="row">
                Language · Мова
                <select
                  value={s.uk ? "uk" : "en"}
                  onChange={(e) => settings({ uk: e.target.value === "uk" })}
                >
                  <option value="en">English</option>
                  <option value="uk">Українська</option>
                </select>
              </label>
              <label className="row">
                {t("Update notifications", "Сповіщення")}
                <select
                  value={s.updates}
                  onChange={(e) => settings({ updates: e.target.value })}
                >
                  <option value="major">
                    {t("Major updates only", "Лише значні")}
                  </option>
                  <option value="all">
                    {t("All updates", "Усі оновлення")}
                  </option>
                  <option value="off">{t("Disabled", "Вимкнено")}</option>
                </select>
              </label>
              <label className="row">
                {t("Reuse bees", "Використання бджіл")}
                <select
                  value={s.reuse}
                  onChange={(e) => settings({ reuse: e.target.value })}
                >
                  <option value="ask">{t("Ask first", "Запитувати")}</option>
                  <option value="old">{t("Use old", "Наявні")}</option>
                  <option value="new">{t("Add new", "Нові")}</option>
                </select>
              </label>
              <label className="row">
                {t("Theme", "Тема")}
                <select
                  value={s.theme}
                  onChange={(e) => settings({ theme: e.target.value })}
                >
                  <option>Midnight</option>
                  <option>Graphite</option>
                  <option>Forest</option>
                  <option>Plum</option>
                  <option>Light</option>
                  <option>System</option>
                </select>
              </label>
              <label className="row">
                {t("Accent", "Акцент")}
                <input
                  type="color"
                  value={s.accent}
                  onChange={(e) => settings({ accent: e.target.value })}
                />
              </label>
              <Preferences
                s={s}
                update={settings}
                t={t}
                labels={Object.fromEntries(
                  tools.map(([k, , a, b]) => [k, t(a, b)]),
                )}
              />
              {toggle("compact", t("Compact cards", "Компактні картки"))}
              {views}
              <button
                onClick={() => {
                  settings(prefs);
                  H(defaults);
                  C("B");
                  Z(100);
                }}
              >
                {t("Reset all settings", "Скинути налаштування")}
              </button>
            </>
          )}
          {modal === "reuse" && (
            <>
              <p>
                {t(
                  "Unused bees in this hive match the combo. Use them instead of adding new bees?",
                  "У вулику є вільні бджоли для цієї комбінації. Використати їх?",
                )}
              </p>
              {place && (
                <small>
                  {warning(
                    placement(d, place, spot, false, traits).replacements,
                  ) &&
                    t("Add New · ", "Нові · ") +
                      warning(
                        placement(d, place, spot, false, traits).replacements,
                      )}
                </small>
              )}
              <div className="row">
                <button className="primary" onClick={() => putCombo(true)}>
                  {t("Use old", "Використати наявних")}
                </button>
                <button onClick={() => putCombo(false)}>
                  {t("Add New", "Додати нових")}
                </button>
              </div>
            </>
          )}
          {(modal === "tool" || modal === "bee") && (
            <TraitsForm
              key={modal}
              {...{
                t,
                value: modal === "bee" ? picked! : traits,
                disabled: modal === "bee" && !!picked?.locked,
                apply:
                  modal === "bee" ? editBee : (p) => H({ ...traits, ...p }),
              }}
            />
          )}
          {(modal === "replace" || (modal === "tool" && tool === "brush")) && (
            <>
              <input
                type="search"
                placeholder={t("Find a bee", "Пошук бджоли")}
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              <div className="picker">
                {species
                  .filter((b) =>
                    b.name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((b) => (
                    <button
                      key={b.code}
                      aria-pressed={modal === "tool" && brush === b.code}
                      onClick={() => {
                        if (modal === "tool") {
                          C(b.code);
                          return;
                        }
                        const c = d.cells.slice();
                        c[sel!] = bee(b.code, traits);
                        if (commit({ cells: c }, { recent: recent(b.code) })) {
                          close();
                          cancel();
                        } else {
                          close();
                          Q("");
                        }
                      }}
                    >
                      <Icon code={b.code} />
                      {b.name}
                    </button>
                  ))}
              </div>
            </>
          )}
          {modal === "import" && pending && (
            <>
              <p>{pending.docs.map((x) => x.name).join(", ")}</p>
              <button
                className="primary"
                onClick={() => {
                  equip("select");
                  update({
                    docs: [...w.docs, ...pending.docs],
                    active: pending.docs[0]!.id,
                    favorites: [
                      ...new Set([...w.favorites, ...pending.favorites]),
                    ],
                  });
                  close();
                }}
              >
                {t("Open in new tabs", "Відкрити у нових вкладках")}
              </button>
            </>
          )}
          {modal === "snap" && (
            <>
              <button
                disabled={d.snapshots.length >= 100}
                onClick={() => {
                  const name = prompt(
                    t("Snapshot name", "Назва знімка"),
                    d.name,
                  );
                  if (name?.trim())
                    put({
                      ...d,
                      snapshots: [
                        { ...frame(d), name: name.trim().slice(0, 80) },
                        ...d.snapshots,
                      ],
                    });
                }}
              >
                {t("Create snapshot", "Створити знімок")}
              </button>
              {d.snapshots.map((f, i) => (
                <div key={i} className="row">
                  {f.name}
                  <button
                    onClick={() => {
                      put({
                        ...change(d, { ...f, name: d.name }),
                        snapshots: [frame(d), ...d.snapshots].slice(0, 100),
                      });
                      cancel();
                      close();
                    }}
                  >
                    {t("Restore", "Відновити")}
                  </button>
                  <button onClick={() => newDoc({ ...create(), ...f })}>
                    ＋
                  </button>
                </div>
              ))}
            </>
          )}
          {modal === "trash" &&
            (!w.trash.length ? (
              <p>{t("No closed hives", "Немає закритих вуликів")}</p>
            ) : (
              w.trash.map((x) => (
                <div className="row" key={x.id}>
                  {x.name}
                  <button
                    onClick={() => {
                      equip("select");
                      update({
                        active: x.id,
                        docs: [...w.docs, x],
                        trash: w.trash.filter((y) => y !== x),
                      });
                      close();
                    }}
                  >
                    {t("Restore", "Відновити")}
                  </button>
                </div>
              ))
            ))}
          {modal === "compare" && (
            <>
              <select value={compare} onChange={(e) => K(e.target.value)}>
                <option value="">
                  {t(
                    "Choose another hive or snapshot",
                    "Виберіть вулик або знімок",
                  )}
                </option>
                {w.docs
                  .filter((x) => x !== d)
                  .map((x) => (
                    <option value={x.id} key={x.id}>
                      {x.name}
                    </option>
                  ))}
                {d.snapshots.map((x, i) => (
                  <option key={i} value={"s" + i}>
                    ◷ {x.name}
                  </option>
                ))}
              </select>
              <div className="compare">
                {[
                  d,
                  w.docs.find((x) => x.id === compare) ??
                    d.snapshots[Number(compare.slice(1))],
                ].map(
                  (x, i) =>
                    x &&
                    (!i || compare) && (
                      <div key={i}>
                        <h2>{x.name}</h2>
                        <small>
                          {x.cells.filter(Boolean).length} · ★{" "}
                          {x.cells.filter((b) => b?.gifted).length} ·{" "}
                          {resolve(x).active.length} {t("combos", "комб.")}
                        </small>
                        <svg viewBox="0 0 414 927">
                          <BoardArt
                            cells={x.cells}
                            active={resolve(x).active}
                            settings={s}
                          />
                        </svg>
                      </div>
                    ),
                )}
              </div>
            </>
          )}
          {modal === "bonus" && (
            <>
              <h3>{t("Hive bonuses", "Бонуси вулика")}</h3>
              {species
                .filter((b) =>
                  d.cells.some((x) => x?.code === b.code && x.gifted),
                )
                .map((b) => (
                  <div className="row" key={b.code}>
                    {b.name}
                    <strong>{b.bonus}</strong>
                  </div>
                ))}
              <h3>{t("Combo bonuses", "Бонуси комбінацій")}</h3>
              {matching.active.map(({ r }) => (
                <div key={r.id}>
                  {r.name}
                  <p>
                    <strong>{r.effect}</strong>
                  </p>
                </div>
              ))}
              {!matching.active.length && "—"}
            </>
          )}
        </Dialog>
      )}
    </div>
  );
}
function stampTraits(b: Traits) {
  return {
    level: b.level,
    gifted: b.gifted,
    mutation: b.mutation,
    amount: b.amount,
  };
}
function TraitsForm({
  t,
  value: v,
  apply,
  disabled,
}: {
  t: T;
  value: Traits;
  apply: (p: Partial<Traits>) => void;
  disabled: boolean;
}) {
  return (
    <fieldset disabled={disabled} className="stack">
      <label className="row">
        {t("Gifted", "Обдарована")}
        <input
          type="checkbox"
          checked={v.gifted}
          onChange={() => apply({ gifted: !v.gifted })}
        />
      </label>
      <label className="row">
        {t("Level", "Рівень")}
        <input
          type="number"
          min="1"
          max="25"
          value={v.level}
          onChange={(e) =>
            apply({
              level: Math.min(25, Math.max(1, Math.round(+e.target.value))),
            })
          }
        />
      </label>
      <label className="row">
        {t("Mutation", "Мутація")}
        <select
          value={v.mutation}
          onChange={(e) =>
            apply({
              mutation: e.target.value,
              amount: e.target.value ? v.amount || 1 : 0,
            })
          }
        >
          {mutations.map((m) => (
            <option key={m} value={m}>
              {m || t("None", "Немає")}
            </option>
          ))}
        </select>
      </label>
      {v.mutation && (
        <label className="row">
          {t("Amount", "Значення")}
          <input
            type="number"
            min="0"
            max="10000"
            step=".1"
            value={v.amount}
            onChange={(e) =>
              apply({ amount: Math.min(10000, Math.max(0, +e.target.value)) })
            }
          />
        </label>
      )}
    </fieldset>
  );
}
