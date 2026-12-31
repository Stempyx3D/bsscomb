export const alphaVersion = "0.2.8";
export const releaseLabel = "Alpha " + alphaVersion;
export const releaseEntry = [
  alphaVersion,
  "Copy hives and bees, and work across a wider canvas",
  "Копіювання вуликів і бджіл та ширше полотно",
  [
    [
      0,
      "Use Duplicate hive beside the folder to open an independent, numbered copy in a new tab.",
      "Кнопка «Дублювати вулик» біля папки відкриває незалежну нумеровану копію в новій вкладці.",
    ],
    [
      0,
      "Select a bee and press Ctrl+C. Select a cell in any hive and press Ctrl+V to paste its species, level, Gifted status and mutation type. Locks and Beequips stay behind.",
      "Виберіть бджолу й натисніть Ctrl+C. Виберіть комірку в будь-якому вулику й натисніть Ctrl+V, щоб вставити вид, рівень, обдарованість і тип мутації. Блокування й спорядження не копіюються.",
    ],
    [
      1,
      "Start with Select (V). Use I for Eyedropper, P or B for Brush, L for Levels, G for Gifted, M for Mutation, S for Lock, E for Eraser and H for Pan. Hold Space to pan temporarily.",
      "Починайте з вибору (V). I — піпетка, P або B — пензель, L — рівні, G — обдарованість, M — мутація, S — замок, E — гумка, H — переміщення. Утримуйте пробіл для тимчасового переміщення.",
    ],
    [
      1,
      "Mobile tooltips show shortcuts once you use a keyboard. The hive extends behind the floating toolbar, with a soft top edge when zoomed in.",
      "На мобільних пристроях підказки показують клавіші після використання клавіатури. Вулик займає всю ширину під панеллю інструментів, а верхній край плавно розмивається при збільшенні.",
    ],
  ],
  ["31 Dec 2026", "31 груд. 2026"],
] as const;
export const release027 = [
  "0.2.7",
  "One-tap mutations and clearer combo outlines",
  "Мутації одним дотиком і чіткіші контури комбінацій",
  [
    [
      1,
      "Hold Ctrl+1 to cycle backward through open hives or Ctrl+2 to cycle forward. If your browser uses those shortcuts, hold Ctrl+Alt+← or Ctrl+Alt+→.",
      "Утримуйте Ctrl+1, щоб гортати відкриті вулики назад, або Ctrl+2, щоб гортати вперед. Якщо ці клавіші використовує браузер, утримуйте Ctrl+Alt+← або Ctrl+Alt+→.",
    ],
    [
      0,
      "Tap the round radiation icon to apply a mutation to one bee. Its color shows the required type. A white icon with a question mark lets you choose between combos that need different mutations.",
      "Натисніть круглу кнопку зі знаком радіації, щоб застосувати мутацію до однієї бджоли. Колір показує потрібний тип. Білий значок зі знаком питання дає змогу вибрати між комбінаціями, які потребують різних мутацій.",
    ],
    [
      1,
      "An empty mutation slot updates immediately after your choice. Confirm before replacing a different mutation. Undo restores the previous one. Gifted status stays unchanged.",
      "Якщо мутації немає, вибір застосовується одразу. Заміну іншої мутації потрібно підтвердити. Скасування дії поверне попередню мутацію. Статус обдарованості не змінюється.",
    ],
    [
      1,
      "Choose from all 11 mutation types without entering a number in the hive, Brush or Inventory. Attack, Gather and Convert each keep separate flat and percentage types.",
      "У вулику, пензлі й інвентарі можна вибрати один з 11 типів мутацій без введення числа. Для атаки, збору й переробки збережено окремі фіксовані та відсоткові типи.",
    ],
    [
      1,
      "Older .json and .bssc files still open. Saved mutation values stay hidden and survive export until you change or remove the mutation.",
      "Старі файли .json і .bssc можна відкривати й надалі. Числові значення приховані та зберігаються під час експорту, доки ви не зміните або не видалите мутацію.",
    ],
    [
      2,
      "When two incomplete combos need a mutation on the same bee, both dashed outlines appear together. Active combos keep their slots. Open a combo in Catalog to see which other combos use its slots.",
      "Якщо двом незавершеним комбінаціям потрібна мутація на одній бджолі, обидва пунктирні контури видно одночасно. Активні комбінації зберігають свої комірки. Відкрийте комбінацію в каталозі, щоб побачити, які інші комбінації займають її комірки.",
    ],
    [
      2,
      "Mutation markers move aside for slot labels and locks. Locked bees stay unchanged.",
      "Позначки мутацій більше не закривають номери комірок і значки замка. Заблоковані бджоли залишаються без змін.",
    ],
  ],
  ["27 Dec 2026", "27 груд. 2026"],
] as const;

export const release026 = [
  "0.2.6",
  "Beesmas combos and faster hive editing",
  "Комбінації Beesmas і швидше редагування вуликів",
  [
    [
      0,
      "Drag a bee from Catalog onto Brush to start painting with it.",
      "Перетягніть бджолу з каталогу на «Пензель», щоб малювати нею у вулику.",
    ],
    [
      0,
      "Press Ctrl+1 for the previous hive or Ctrl+2 for the next. If your browser uses those keys, try Ctrl+Alt+← or Ctrl+Alt+→. Middle-click a hive tab to close it.",
      "Натисніть Ctrl+1, щоб перейти до попереднього вулика, або Ctrl+2, щоб перейти до наступного. Якщо ці клавіші використовує браузер, спробуйте Ctrl+Alt+← або Ctrl+Alt+→. Щоб закрити вкладку вулика, натисніть на неї коліщатком миші.",
    ],
    [
      0,
      "Choose a hive next to PNG and SVG in Export image. The hive you’re editing stays open.",
      "У вікні експорту зображення виберіть вулик поруч із кнопками PNG і SVG. У редакторі залишиться відкритим поточний вулик.",
    ],
    [
      1,
      "Updated 26 Beesmas combos. Rock Star now uses a Buoyant Bee in place of one Music Bee. Hyper Pop requires Energy mutations. Older hives keep their bees.",
      "Оновлено 26 комбінацій Beesmas. У Rock Star замість однієї Music Bee тепер потрібна Buoyant Bee. Для Hyper Pop потрібні мутації Energy. У раніше збережених вуликах усі бджоли залишаються на місці.",
    ],
    [
      1,
      "Find bees by name, combo or hive bonus. Search combos by bee name too. Hive highlighting now matches the search results.",
      "Шукайте бджіл за назвою, комбінацією або бонусом вулика, а комбінації — також за назвою бджоли. Підсвічування у вулику відповідає результатам пошуку.",
    ],
    [
      1,
      "Click the hive name to edit it, then click the canvas to save. On mobile, Catalog and Hive have swapped places in the bottom bar.",
      "Натисніть на назву вулика, щоб змінити її, а потім на полотно, щоб зберегти зміни. На телефоні кнопки «Каталог» і «Вулик» на нижній панелі помінялися місцями.",
    ],
  ],
  ["27 Dec 2026", "27 груд. 2026"],
] as const;

export const release025 = [
  "0.2.5",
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
