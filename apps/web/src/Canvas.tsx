import { useRef, useState, useLayoutEffect, type PointerEvent } from "react";
import { BoardArt, contour, slotPoint, Target, type Hit } from "./Art";
import { slots, info, type Board } from "./editor";
import type { Prefs } from "./workspace";
import type { T } from "./Library";

export function Canvas({
  cells,
  s,
  pending,
  zoomBy,
  active,
  selection,
  preview,
  tool,
  t,
  zoom,
  press,
  over,
  finish,
  cancel,
  edit,
  del,
  lock,
  pause,
  confirm,
  again,
  valid,
  selected,
  right,
}: {
  cells: Board;
  s: Prefs;
  pending: Hit[];
  zoomBy: (delta: number) => void;
  active: Hit[];
  selection: number[];
  preview: number[];
  tool: string;
  t: T;
  zoom: number;
  press: (n: number) => void;
  over: (n: number, drag: boolean) => void;
  finish: (n: number) => void;
  cancel: () => void;
  edit: () => void;
  del: () => void;
  lock: () => void;
  pause: boolean;
  confirm: () => void;
  again: () => void;
  valid: boolean;
  selected: number | undefined;
  right: () => void;
}) {
  const area = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    pan: boolean;
    l: number;
    top: number;
  } | null>(null);
  const [focus, F] = useState(45);
  function at(e: PointerEvent) {
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-slot]");
    return target ? Number(target.getAttribute("data-slot")) : -1;
  }
  const points = (pause ? preview : selection).map(slotPoint);
  const avg = (k: 0 | 1) =>
    points.reduce((a, p) => a + p[k], 0) / Math.max(1, points.length);

  const width = points.length
    ? Math.max(...points.map((p) => p[0])) -
      Math.min(...points.map((p) => p[0]))
    : 0;
  const [pos, setPos] = useState({ left: 0, top: 0, width: 0, below: false });
  const cx = avg(0),
    cy = avg(1);
  useLayoutEffect(() => {
    const el = area.current!,
      board = svg.current!;
    function size() {
      const a = el.getBoundingClientRect(),
        r = board.getBoundingClientRect(),
        scale = r.width / 414;
      const center = r.x + cx * scale,
        mid = r.y + cy * scale,
        extent = ((width + 105) * scale) / 2;
      const mobile = window.innerWidth <= 960;
      const left = mobile
        ? a.x + 3
        : Math.max(a.x + 3, Math.min(center - extent - 38, a.right - 126));
      const right = mobile
        ? a.right - 3
        : Math.min(a.right - 3, Math.max(center + extent + 38, left + 120));
      setPos({
        left,
        top: Math.max(a.y + 21, Math.min(a.bottom - (pause ? 65 : 22), mid)),
        width: right - left,
        below: mid < a.y + 54,
      });
    }
    const observer = new ResizeObserver(size);
    observer.observe(el);
    observer.observe(board);
    el.addEventListener("scroll", size);
    size();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", size);
    };
  }, [cx, cy, width, pause]);
  return (
    <div
      ref={area}
      onWheel={(e) => {
        if (!e.ctrlKey && !e.metaKey)
          zoomBy(-Math.sign(e.deltaY) * Math.round(s.wheel / 4));
      }}
      className={"canvas " + (tool === "pan" ? "hand" : "")}
      onContextMenu={(e) => {
        e.preventDefault();
        right();
      }}
      onPointerDown={(e) => {
        if (e.button === 2 || (e.target as Element).closest("button")) return;
        const el = area.current!,
          n = at(e),
          pan = e.button === 1 || tool === "pan";
        if (!pan && n < 0) {
          cancel();
          return;
        }
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          pan,
          l: el.scrollLeft,
          top: el.scrollTop,
        };
        if (!pan) {
          F(n);
          press(n);
        }
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d?.pan) {
          area.current!.scrollTo(
            d.l + ((d.x - e.clientX) * s.pan) / 100,
            d.top + ((d.y - e.clientY) * s.pan) / 100,
          );
          return;
        }
        const i = at(e);
        if (i >= 0) over(i, !!d);
      }}
      onPointerCancel={() => {
        drag.current = null;
        cancel();
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        drag.current = null;
        if (!d.pan) finish(at(e));
      }}
    >
      <div className="scale" style={{ width: zoom + "%", height: zoom + "%" }}>
        <div className="board">
          <svg
            ref={svg}
            viewBox="0 0 414 927"
            aria-label={t("Hive", "Вулик")}
            role="group"
          >
            <BoardArt
              cells={cells}
              settings={s}
              active={active}
              focus={selection}
              preview={preview}
            />
            {s.planning &&
              !preview.length &&
              pending
                .filter(
                  (x) => !active.some((y) => x.p.some((j) => y.p.includes(j))),
                )
                .map((x) => (
                  <path
                    key={x.r.id + x.p.join("-")}
                    d={contour(x.p)}
                    fill="none"
                    stroke="#efae5e"
                    strokeWidth="3"
                    strokeDasharray={s.dashes ? "7 5" : undefined}
                  />
                ))}
            {slots.map(({ id, index: i }) => {
              const b = cells[i],
                name =
                  id +
                  " · " +
                  (b
                    ? info(b.code).name +
                      " · " +
                      b.level +
                      (b.gifted ? " ★" : "") +
                      " " +
                      b.mutation +
                      (b.locked ? " 🔒" : "")
                    : t("Empty", "Порожньо"));
              return (
                <g
                  key={i}
                  tabIndex={i === focus ? 0 : -1}
                  role="button"
                  aria-label={name}
                  aria-pressed={selection.includes(i)}
                  onFocus={() => F(i)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      press(i);
                      finish(i);
                      return;
                    }
                    const d: Record<string, number> = {
                      ArrowUp: -5,
                      ArrowDown: 5,
                      ArrowLeft: -1,
                      ArrowRight: 1,
                    };
                    const j = i + d[e.key]!;
                    if (slots[j]) {
                      e.preventDefault();
                      F(j);
                      svg.current
                        ?.querySelector<SVGGElement>('[data-slot="' + j + '"]')
                        ?.parentElement?.focus();
                      over(j, false);
                    }
                  }}
                >
                  <title>{name}</title>
                  <Target i={i} />
                </g>
              );
            })}
          </svg>
          {(pause || selected !== undefined) && points.length > 0 && (
            <div
              className="handles"
              style={{ left: pos.left, top: pos.top, width: pos.width }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              {pause ? (
                <>
                  <button
                    className="left yes"
                    disabled={!valid}
                    title={t("Confirm", "Підтвердити")}
                    onClick={confirm}
                  >
                    ✓
                  </button>
                  <button
                    className="left move"
                    title={t("Move", "Перемістити")}
                    onClick={again}
                  >
                    ✥
                  </button>
                  <button
                    className="right danger"
                    title={t("Cancel", "Скасувати")}
                    onClick={cancel}
                  >
                    ×
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="left"
                    title={t("Lock / unlock", "Заблокувати / розблокувати")}
                    onClick={lock}
                  >
                    {cells[selected!]?.locked ? "🔓" : "🔒"}
                  </button>
                  <button
                    className="above"
                    style={{
                      left: Math.max(
                        20,
                        Math.min(
                          pos.width - 20,
                          (svg.current?.getBoundingClientRect().left ?? 0) +
                            (cx *
                              (svg.current?.getBoundingClientRect().width ??
                                0)) /
                              414 -
                            pos.left,
                        ),
                      ),
                      transform: pos.below
                        ? "translate(-50%,30%)"
                        : "translate(-50%,-130%)",
                    }}
                    title={t("Edit bee", "Змінити бджолу")}
                    onClick={edit}
                  >
                    ✎
                  </button>
                  <button
                    className="right danger"
                    title={t("Delete", "Видалити")}
                    onClick={del}
                  >
                    <svg
                      width="19"
                      height="20"
                      viewBox="0 0 20 20"
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="1.7"
                    >
                      <path d="M2 5h16M7 5V2h6v3M4 5l1 13h10l1-13M8 8v7M12 8v7" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
