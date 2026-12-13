export const alphaVersion = "0.1.0";
export const releaseLabel = "Alpha " + alphaVersion;
export const releaseEntry = [
  alphaVersion,
  "Local hive editor",
  "Локальний редактор вуликів",
  [
    [
      0,
      "Place a combo to apply required gifts and mutations in one edit.",
      "Під час розміщення комбінації потрібні бджоли автоматично отримають обдарованість і мутації.",
    ],
    [
      1,
      "Drag with two fingers over any slot to move the hive with any tool. Pinch to zoom. With a mouse, drag the background.",
      "Перетягуйте вулик двома пальцями з будь-якої комірки незалежно від інструмента. Зводьте або розводьте пальці, щоб змінити масштаб. Мишею перетягуйте фон.",
    ],
    [
      1,
      "Reload updates independently in each tab. Your hive stays in this browser.",
      "Оновлюйте кожну вкладку окремо. Ваш вулик зберігається в цьому браузері.",
    ],
    [
      2,
      "Reset restores five gifted Basic Bees with Ability Rate in A1–E1.",
      "Скидання повертає в A1–E1 п’ять обдарованих бджіл Basic із мутацією частоти здібностей.",
    ],
  ],
] as const;
