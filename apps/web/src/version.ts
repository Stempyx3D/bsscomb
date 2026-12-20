export const alphaVersion = "0.2.5";
export const releaseLabel = "Alpha " + alphaVersion;
export const releaseEntry = [
  alphaVersion,
  "Autosave recovery and smoother mobile zoom",
  "Відновлення чернеток і плавніше масштабування на телефоні",
  [
    [
      0,
      "If a local save fails, use Retry or download the current hive as a .bssc file. After a reload, choose Restore draft if your browser kept a recovery copy.",
      "Якщо не вдалося зберегти зміни, натисніть «Повторити» або завантажте поточний вулик у файлі .bssc. Якщо браузер зберіг копію, після перезавантаження сторінки натисніть «Відновити чернетку».",
    ],
    [
      1,
      "Autosave retries temporary failures after 1, 3 and 9 seconds. If another tab saved a different version, choose Keep both to open the two hives in separate tabs.",
      "Після тимчасової помилки редактор повторює спробу збереження через 1, 3 і 9 секунд. Якщо в іншій вкладці збережено іншу версію, натисніть «Зберегти обидві», щоб відкрити вулики в окремих вкладках.",
    ],
    [
      4,
      "Pinch to zoom more smoothly on full hives. The hive stays in place when you lift your fingers after dragging to the edge.",
      "Масштабування двома пальцями стало плавнішим навіть у повному вулику. Якщо перетягнути вулик до краю й відпустити пальці, він залишиться на місці.",
    ],
  ],
  ["20 Dec 2026", "20 груд. 2026"],
] as const;

export const release024 = [
  "0.2.4",
  "Smoother full hives and 204 Test Realm combos",
  "Плавніша робота з повним вуликом і 204 комбінації Test Realm",
  [
    [
      0,
      "Try four new combos from the community Test Realm catalog — Lobflation, Cool Catchers, Dazzling Drain and Fleeting Marks.",
      "Спробуйте чотири нові комбінації з каталогу спільноти Test Realm — Lobflation, Cool Catchers, Dazzling Drain і Fleeting Marks.",
    ],
    [
      1,
      "Updated 14 bonus descriptions. Sleepy-Time Tea, Buzz Buds and Honey Buds now bend left. Your bees stay in place when you open an older hive.",
      "Оновлено описи 14 бонусів. У комбінаціях Sleepy-Time Tea, Buzz Buds і Honey Buds верхня бджола тепер зміщена ліворуч. У збережених вуликах бджоли залишаються на своїх місцях.",
    ],
    [
      4,
      "Drag bees, pan the canvas and paint Gifted borders more smoothly in full hives. Drag previews reuse level labels and check only affected combo paths.",
      "У повних вуликах тепер плавніше перетягувати бджіл, рухати полотно й позначати обдарованих бджіл пензлем. Під час перетягування редактор зберігає позначки рівнів і перевіряє лише ті комбінації, яких стосується зміна.",
    ],
  ],
  ["20 Dec 2026", "20 груд. 2026"],
] as const;

export const release023 = [
  "0.2.3",
  "200 Test Realm combos",
  "200 комбінацій Test Realm",
  [
    [
      0,
      "Explore 75 new combos. Search by name or HC ID and check rewards separately from hive bonuses.",
      "Перегляньте 75 нових комбінацій. Шукайте за назвою чи кодом HC та переглядайте нагороди окремо від бонусів вулика.",
    ],
    [
      1,
      "Updated hive bonuses, Gifted requirements and mutations. Placement keeps matching mutation rolls.",
      "Оновлено бонуси вулика, вимоги до обдарованих бджіл і мутацій. Розміщення зберігає значення відповідних мутацій.",
    ],
    [
      1,
      "Flower Power now needs a Gifted Baby Bee in the center. Older hives keep their Shy Bee. Stored copies of the old combo return to Inventory as five bees.",
      "Тепер у центрі Flower Power потрібна обдарована Baby Bee. У старих вуликах залишається Shy Bee. Збережена стара комбінація стає п’ятьма окремими бджолами в інвентарі.",
    ],
    [
      4,
      "Dragging, panning and zooming now update once per frame on phones and computers.",
      "Перетягування, переміщення полотна й масштабування тепер оновлюються раз за кадр на телефонах і комп’ютерах.",
    ],
    [
      4,
      "Editing a bee reuses unchanged hive slots and combo cards. Hidden Catalog tabs wait until you open them to load their lists.",
      "Під час редагування бджоли незмінені комірки та картки комбінацій не перемальовуються. Списки на прихованих вкладках каталогу завантажуються під час відкриття.",
    ],
  ],
  ["18 Dec 2026", "18 груд. 2026"],
] as const;

export const release022 = [
  "0.2.2",
  "Mobile bee editor",
  "Редагування бджіл на телефоні",
  [
    [
      2,
      "Double-tap a bee or tap its pencil to view stats and edit it. The editor stays open when the keyboard appears.",
      "Двічі торкніться бджоли або натисніть олівець, щоб переглянути й змінити її характеристики. Редактор залишається відкритим, коли з’являється клавіатура.",
    ],
  ],
  ["17 Dec 2026", "17 груд. 2026"],
] as const;

export const release021 = [
  "0.2.1",
  "Hive tabs",
  "Вкладки вуликів",
  [
    [
      2,
      "The + button stays next to the last hive. When tabs fill the row, scroll through them while the button stays in view.",
      "Кнопка + тепер поруч з останнім вуликом. Коли вкладки заповнюють рядок, їх можна прокручувати, а кнопка залишається на екрані.",
    ],
  ],
  ["16 Dec 2026", "16 груд. 2026"],
] as const;

export const release020 = [
  "0.2.0",
  "Catalog, Inventory and Beequips",
  "Каталог, інвентар і спорядження бджіл",
  [
    [
      0,
      "Browse bees, Beequips and combos in one Catalog. Switch between Grid and Rows, search or filter by favorites.",
      "Переглядайте бджіл, спорядження та комбінації в одному каталозі. Перемикайтеся між сіткою й списком, шукайте або показуйте лише обране.",
    ],
    [
      0,
      "Each hive has its own Inventory. Drag bees, combos and Beequips there to save them for later.",
      "Кожен вулик має власний інвентар. Перетягуйте туди бджіл, комбінації та спорядження, щоб використати їх пізніше.",
    ],
    [
      0,
      "Choose from 41 Beequips. Drag one over the hive to see which bees can wear it. Turn on Equipped Beequips to show them in PNG and SVG exports.",
      "Вибирайте серед 41 предмета спорядження. Перетягніть предмет на вулик, щоб побачити, кому він підходить. Під час експорту в PNG або SVG можна показати спорядження на бджолах.",
    ],
    [
      0,
      "Shift-click bees or drag with Shift to select a group. Press Delete to remove selected bees. Undo restores the whole group.",
      "Утримуйте Shift і клацайте бджіл або виділіть групу рамкою. Клавіша Delete видаляє вибраних бджіл. Скасувати видалення можна однією дією.",
    ],
    [
      1,
      "Click a bee for quick actions. Double-click to edit its level, Gifted status and mutation. Changes save automatically.",
      "Клацніть бджолу для швидких дій. Двічі клацніть, щоб змінити рівень, обдарованість і мутацію. Зміни зберігаються автоматично.",
    ],
    [
      1,
      "Use the folder button to open JSON or .bssc projects and the share button to export an image. On phones, close Catalog or Inventory by tapping the hive or pulling the panel down.",
      "Кнопка з папкою відкриває проєкти JSON і .bssc, а кнопка поширення експортує зображення. На телефоні торкніться вулика або потягніть панель униз, щоб закрити її.",
    ],
    [
      2,
      "Dropping a combo now asks whether to reuse available bees or add new ones, unless you saved a preference.",
      "Коли ви перетягуєте комбінацію, редактор запитує, чи використати вільних бджіл, чи додати нових, якщо вибір ще не збережено в налаштуваннях.",
    ],
    [
      2,
      "Opening more hive tabs no longer shifts the canvas. Choose Help → Keyboard shortcuts to open Keybindings directly.",
      "Нові вкладки вуликів більше не зміщують полотно. Пункт «Гарячі клавіші» в довідці відкриває відповідну вкладку налаштувань.",
    ],
  ],
  ["16 Dec 2026", "16 груд. 2026"],
] as const;

export const release010 = [
  "0.1.0",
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
  ["13 Dec 2026", "13 груд. 2026"],
] as const;
