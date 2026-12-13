export const shortcuts: Record<string, string> = {
  select: "v",
  multi: "s",
  replace: "r",
  sample: "i",
  brush: "q",
  combo: "m",
  place: "p",
  level: "b",
  gift: "g",
  mut: "u",
  lock: "l",
  erase: "e",
  pan: "h",
};
const drawings: Record<string, string> = {
  select: "M5 3l15 10-8 1-4 7z",
  multi: "M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4M9 9h6v6H9z",
  replace: "M4 8h16l-4-4m4 12H4l4 4",
  sample: "M14 6l4 4-10 10-5 1 1-5zM12 4l8 8M16 6l3-3a2 2 0 0 1 3 3l-3 3",
  brush: "M10 14l8-11a2 2 0 0 1 3 3L10 17zM10 14c-6-2-4 6-8 6 7 3 11-1 8-6z",
  combo: "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4",
  place: "M9 3l6 3v7l-6 3-6-3V6zM17 12v10m-5-5h10",
  level: "M4 14l8-7 8 7M4 9l8-7 8 7M4 20h16",
  gift: "M12 2l3 7 7 .5-5 5 1 7-6-3.5-6 3.5 1-7-5-5L9 9z",
  mut: "M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10 7L8 3Q12 1 16 3L14 7ZM7 12H2Q2 17 7 20L10 16ZM17 12H22Q22 17 17 20L14 16Z",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  erase: "M3 14l11-11 7 7-11 11H8zM7 10l7 7M10 21h11",
  pan: "M6 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8q0 6-6 6h-1q-3 0-5-3l-4-6q0-3 4-1z",
};
export function ToolIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="1.8"
    >
      <path d={drawings[name]} />
    </svg>
  );
}
