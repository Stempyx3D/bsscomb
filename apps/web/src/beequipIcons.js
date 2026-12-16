// One original vector per missing sprite. The keys are also the PNG basenames.
const art = {
  bandage: [
    "#efb88c",
    "M3 15 15 3Q21 1 21 9L9 21Q2 22 3 15ZM8 10l6 6m-4-8 6 6",
  ],
  "elf-cap": [
    "#70d798",
    "M3 16Q4 1 17 5L21 11 14 9 18 16ZM3 16H19V20H3ZM20 10v3",
  ],
  thimble: [
    "#b6c9e4",
    "M5 20 7 6Q12 0 17 6L19 20ZM6 16H18M10 9h.3m3 0h.3M10 12h.3m3 0h.3",
  ],
  "beesmas-top": [
    "#ff7379",
    "M3 17H21V20H3ZM6 17 4 5H20L18 17ZM6 12H18M11 8h2",
  ],
  "bottle-cap": [
    "#76baff",
    "M2 12 4 9 4 5 9 5 12 2 15 5 20 5 20 9 22 12 20 15 20 19 15 19 12 22 9 19 4 19 4 15ZM7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
  ],
  sweatband: [
    "#ffa05b",
    "M2 7Q12 3 22 7V17Q12 13 2 17ZM3 10Q12 7 21 10M3 13Q12 10 21 13",
  ],
  "warm-scarf": [
    "#fa7171",
    "M5 5Q12 8 19 5V11L16 12 20 19 14 21 11 13 9 21 4 19 7 12 5 11ZM7 12H16",
  ],
  "electric-candle": [
    "#ffae54",
    "M7 10H17V21H7ZM12 10Q5 9 12 2Q20 9 12 10ZM10 14V17",
  ],
  poinsettia: [
    "#fb627a",
    "M12 2 15 8 22 6 18 12 22 18 15 16 12 22 9 16 2 18 6 12 2 6 9 8ZM10 12h4",
  ],
  "single-mitten": [
    "#85d7f2",
    "M7 20 3 13Q2 8 7 11V7Q10 0 17 5Q21 7 17 20ZM7 17H18",
  ],
  thumbtack: ["#f96662", "M4 20 10 13 5 9 11 8 15 3 21 9 16 13 15 19 10 14Z"],
  paperclip: [
    "#b6c9e4",
    "M15 9 9 15Q7 19 5 15L14 5Q18 1 21 7L10 20Q4 24 2 16L12 5 13 6 4 16Q5 21 9 18L19 7Q18 4 16 6L7 15 14 8Z",
  ],
  "peppermint-antennas": [
    "#ff7e86",
    "M11 21 6 9M13 21 18 9M2 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M14 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 5l2 4m10-4 2 4",
  ],
  "smiley-sticker": [
    "#ffda5c",
    "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 14Q12 19 16 14M9 9v1m6-1v1",
  ],
  snowglobe: [
    "#97e1ff",
    "M4 10a8 8 0 1 0 16 0 8 8 0 1 0-16 0M6 17H18L20 21H4ZM9 13l3-6 3 6Z",
  ],
  "toy-drum": [
    "#f69265",
    "M3 7Q12 2 21 7V18Q12 23 3 18ZM3 7Q12 12 21 7L17 18 12 10 7 18 3 7",
  ],
  "bubble-light": [
    "#77dfbe",
    "M5 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M9 17H15V21H9ZM9 9l2-2",
  ],
  "camo-bandana": [
    "#93b476",
    "M2 7 22 5 19 16 15 14 12 21ZM6 9l4 2 2-3 4 2 3-2",
  ],
  "paper-angel": [
    "#ffe9bb",
    "M9 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 10Q-1 3 4 15L9 14 6 21H18L15 14 20 15Q25 3 12 10Z",
  ],
  "reindeer-antlers": [
    "#d49660",
    "M10 21V16L3 10V5L6 9 7 3 9 12 12 14 15 12 17 3 18 9 21 5 21 10 14 16V21Z",
  ],
  whistle: ["#84d8ee", "M9 6H22V11L15 13Q13 22 5 17Q-2 10 9 6ZM8 11v3M13 7v2"],
  "bead-lizard": [
    "#93d66d",
    "M12 3 16 6 14 9 20 6 16 12 14 13 19 18 13 16 11 21 10 16 5 18 9 13 4 9 10 10 8 6Z",
  ],
  kazoo: ["#ffbb58", "M2 10H22V16H2ZM10 10V5H17V10M6 10V16"],
  pinecone: [
    "#d2a071",
    "M12 2Q29 11 12 22Q-5 11 12 2ZM6 8l6 5 6-5M6 13l6 5 6-5",
  ],
  "toy-horn": ["#ffcb59", "M2 10H9L20 4V20L9 14H2ZM16 7V17"],
  "bang-snap": [
    "#f19770",
    "M4 13 8 6 13 5 16 9 20 10 20 15 13 21 8 19ZM12 6l3-4 3 1",
  ],
  "beesmas-tree-hat": [
    "#63d499",
    "M12 2 18 10H16L21 16H16L22 21H2L8 16H3L8 10H6ZM10 12l3-2",
  ],
  "festive-wreath": [
    "#65d68a",
    "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M8 19l8-3v5l-8-5Z",
  ],
  icicles: ["#81e7ff", "M2 5H22L19 16 16 9 12 22 8 9 5 18Z"],
  "pink-shades": ["#ff8cc9", "M2 8H22L20 16H15L12 11 9 16H4ZM5 12l2-2m9 2 2-2"],
  beret: ["#779fff", "M2 13Q2 6 11 6V3H13V6Q24 8 21 14L17 18H6ZM4 15H20"],
  "camphor-lip-balm": ["#f3849f", "M7 9H17V22H7ZM9 9V4L15 2V9M7 17H17"],
  "charm-bracelet": [
    "#ffd780",
    "M4 10a8 7 0 1 0 16 0 8 7 0 1 0-16 0M7 10a5 4 0 1 0 10 0 5 4 0 1 0-10 0M8 17l4-3 4 3-4 5Z",
  ],
  "pink-eraser": ["#ffa3bd", "M2 14 13 3 22 11 12 21H9ZM8 8l9 8"],
  "snow-tiara": ["#b4e6ff", "M4 18 2 6 8 12 12 3 16 12 22 6 20 18ZM4 15H20"],
  "demon-talisman": [
    "#ff676a",
    "M3 3 9 8 15 8 21 3 20 15 12 22 4 15ZM7 12l3 2m4 0 3-2",
  ],
  "lump-of-coal": [
    "#8693a8",
    "M3 16 6 6 14 3 21 10 19 18 10 21ZM6 6l6 5 9-1m-9 1-2 10",
  ],
  "rose-headband": [
    "#ff7485",
    "M4 20Q-1 3 15 6Q23 8 20 20Q19 8 12 9Q6 8 4 20ZM13 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  ],
  "candy-ring": [
    "#ff8bb9",
    "M6 15a6 6 0 1 0 12 0 6 6 0 1 0-12 0M9 15a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 6 8 2H16L19 6 12 12Z",
  ],
  lei: [
    "#ffa385",
    "M4 5Q12 0 20 5L22 12 18 13 17 18 12 21 7 18 6 13 2 12ZM6 6Q12 2 18 6L16 13 12 16 8 13Z",
  ],
  "autumn-sunhat": [
    "#ffb75d",
    "M6 13Q6 3 12 4Q19 3 18 13Q28 17 12 20Q-4 17 6 13ZM6 13Q12 16 18 13M7 10Q12 13 17 10",
  ],
};
const png = import.meta.glob("./assets/beequips/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});
const cached = import.meta.glob("./assets/beequips/.cache/*.{png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
});
export const beequipIcons = new Map(
  Object.entries(art).map(([id, [color, path]]) => {
    const file = `./assets/beequips/${id}.png`;
    const base = "./assets/beequips/.cache/" + id;
    const src = png[file] ?? cached[base + ".png"] ?? cached[base + ".webp"];
    const fallback = `<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="${color}" fill-rule="evenodd" stroke="#192131" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" d="${path}"/></svg>`;
    return [
      id,
      {
        file,
        badge: src
          ? `<image href="${src}" width="24" height="24"/>`
          : fallback.replace("<svg ", '<svg width="24" height="24" '),
        html: src
          ? `<img class="gearSprite" draggable="false" alt="" src="${src}">`
          : fallback,
      },
    ];
  }),
);
