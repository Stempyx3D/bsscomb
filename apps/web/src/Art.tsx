import { info, slots, type Board, type Pattern } from "./editor";
export const slotPoint = (i: number) =>
  [57 + slots[i]!.x * 75, 52 + (21 - slots[i]!.y) * 43.301] as const;
import type { Prefs } from "./workspace";
import { mutationColors } from "./rules";
export const palette = [
  "#76dfff",
  "#ff9fc3",
  "#b29afe",
  "#ff936d",
  "#8aefb7",
  "#ffc05f",
];
export const tone = (r: Pattern) => palette[r.i % palette.length]!;
const hex = "50,0 25,43.301 -25,43.301 -50,0 -25,-43.301 25,-43.301";
export function Face({ code, scale = 90 }: { code: string; scale?: number }) {
  const b = info(code),
    i = b.i,
    ink =
      b.color === "Blue"
        ? "#244576"
        : b.color === "Red"
          ? "#732837"
          : "#201b30";
  const color = {
    Common: "#e4a367",
    Mythic: "#cdafff",
    Event: "#87e6cc",
    Legendary: "#a3dcff",
    Epic: "#ffda73",
    Rare: "#f5f6ff",
  }[b.rarity];
  return (
    <g fill={ink}>
      <polygon points={hex} fill={color} />
      <g
        transform={"scale(" + scale / 90 + ")"}
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      >
        {[1, -1].map((d) => (
          <g key={d} transform={"scale(" + d + " 1)"}>
            {i % 4 === 0 ? (
              <path d="M8 -5 Q15 -18 22 -5" />
            ) : (
              <ellipse
                cx="15"
                cy="-6"
                rx={2 + (i % 4)}
                ry={4 + (i % 5)}
                fill={ink}
              />
            )}
            {i % 3 === 0 && <path d="M8 -18 L22 -23" />}
            {i % 3 === 2 && (
              <path
                d="M22 6 l4 2"
                stroke={b.color === "Red" ? "#ff5941" : "#ef8694"}
              />
            )}
          </g>
        ))}
        <path
          d={
            [
              "M-12 10Q0 26 12 10",
              "M-10 11L0 20 10 11",
              "M-12 13Q-6 21 0 12Q6 21 12 13",
              "M-6 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0",
              "M-9 14H9",
            ][i % 5]
          }
        />
      </g>
      {i !== 1 && (
        <text y="-26" fontSize="14" fontWeight="900" textAnchor="middle">
          {b.name.slice(0, 2)}
        </text>
      )}
    </g>
  );
}
export function Icon({ code }: { code: string }) {
  return (
    <svg viewBox="-51 -46 102 92" width="38" height="36" aria-hidden>
      <Face code={code} />
    </svg>
  );
}
export function Shape({ r }: { r: Pattern }) {
  const xy = r.offsets.map((o) => [o.dx * 75, -o.dy * 43.301] as const);
  const xs = xy.map((a) => a[0]),
    ys = xy.map((a) => a[1]);
  return (
    <svg
      width="60"
      height="58"
      viewBox={[
        Math.min(...xs) - 51,
        Math.min(...ys) - 45,
        Math.max(...xs) - Math.min(...xs) + 102,
        Math.max(...ys) - Math.min(...ys) + 90,
      ].join(" ")}
      aria-hidden
    >
      {xy.map(([x, y], i) => (
        <g key={i} transform={"translate(" + x + " " + y + ")"}>
          <Face code={r.codes[i]!} />
        </g>
      ))}
    </svg>
  );
}
// Cancel internal edges, then chain the remaining directed segments into closed paths.
export function contour(indices: number[]) {
  const edges = new Map<string, string>();
  for (const j of indices) {
    const [x, y] = slotPoint(j);
    const pts = hex.split(" ").map((pair) => {
      const [u, v] = pair.split(",").map(Number);
      return x + u! + "," + Number((y + v!).toFixed(3));
    });
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % 6]!;
      edges.set(a + " " + b, b);
    });
  }
  const next = new Map<string, string>();
  for (const [key, b] of edges) {
    const a = key.split(" ")[0]!;
    if (!edges.has(b + " " + a)) next.set(a, b);
  }
  let path = "";
  while (next.size) {
    let a = next.keys().next().value!;
    path += "M" + a;
    while (next.has(a)) {
      const b = next.get(a)!;
      next.delete(a);
      path += "L" + b;
      a = b;
    }
    path += "Z";
  }
  return path;
}
export type Hit = { r: Pattern; p: number[] };
export function BoardArt({
  cells,
  settings: s,
  active,
  focus = [],
  preview = [],
}: {
  cells: Board;
  settings: Prefs;
  active: Hit[];
  focus?: number[];
  preview?: number[];
}) {
  return (
    <>
      {slots.map(({ index: i }) => {
        const b = cells[i];
        return (
          <g
            key={i}
            transform={"translate(" + slotPoint(i).join(" ") + ")"}
            opacity={preview.length && !preview.includes(i) ? 0.32 : 1}
          >
            <polygon
              points={hex}
              fill="#1c2637"
              stroke="#0b101a"
              strokeWidth="3"
            />
            {b ? (
              <g transform="scale(.94)">
                <Face code={b.code} scale={s.face} />
                {s.gifts && b.gifted && (
                  <polygon
                    points={hex}
                    fill="none"
                    stroke="#ffeb38"
                    strokeWidth="5"
                  />
                )}
              </g>
            ) : (
              <polygon
                points={hex}
                fill="none"
                stroke="#354158"
                strokeWidth="2"
                transform="scale(.94)"
              />
            )}
          </g>
        );
      })}
      {s.outlines &&
        !preview.length &&
        active.map(({ r, p }) => (
          <g key={r.id} fill="none" strokeLinejoin="round">
            <path d={contour(p)} stroke="#15192a" strokeWidth="13" />
            <path
              d={contour(p)}
              stroke={tone(r)}
              strokeWidth="7"
              strokeDasharray={
                s.distinct ? ["16 3", "6 4", "20 5 3 5"][r.i % 3] : undefined
              }
            />
          </g>
        ))}
      {slots.map(({ index: i, id }) => {
        const b = cells[i],
          chosen = focus.includes(i) || preview.includes(i);
        return (
          <g
            key={i}
            transform={"translate(" + slotPoint(i).join(" ") + ")"}
            pointerEvents="none"
            fontWeight="900"
            opacity={preview.length && !preview.includes(i) ? 0.35 : 1}
          >
            {chosen && (
              <polygon
                points={hex}
                transform="scale(.92)"
                fill="none"
                stroke={preview.length ? "#ffce60" : "white"}
                strokeWidth="6"
                strokeDasharray={preview.length ? "9 4" : undefined}
              />
            )}
            {(s.ids || chosen) && (
              <g>
                <rect
                  x="-20"
                  y="-39"
                  width="40"
                  height="17"
                  rx="5"
                  fill="#10172a"
                />
                <text y="-26" textAnchor="middle" fontSize="14" fill="white">
                  {id}
                </text>
              </g>
            )}
            {b?.locked && (
              <g fill="#182034" stroke="white" strokeWidth="2">
                <rect x="23" y="-14" width="15" height="13" rx="2" />
                <path d="M26 -14v-4a4.5 4.5 0 0 1 9 0v4" fill="none" />
              </g>
            )}
            {b && s.levels && (
              <text
                x="-37"
                y="23"
                fontSize="20"
                stroke="#231e1a"
                strokeWidth="4"
                paintOrder="stroke"
                fill={
                  s.colors && b.mutation
                    ? mutationColors[b.mutation]
                    : "#fffbee"
                }
              >
                {b.level}
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}
export function Target({ i }: { i: number }) {
  return (
    <polygon
      points={hex}
      transform={"translate(" + slotPoint(i).join(" ") + ")"}
      fill="transparent"
      data-slot={i}
    />
  );
}
