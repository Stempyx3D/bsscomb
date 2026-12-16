# BSScomb Alpha 0.2.0 — UI & Interaction Overhaul Specification

## 0. Core Constraints & Engineering Rules
- **Git Workflow:** Create and switch to a new branch called `ui-overhaul` so `main` stays untouched.
- **In-Place Editing Only:** Edit the existing repository components and stylesheets directly. Do **not** generate a standalone chat HTML prototype, do **not** rewrite the page from scratch, and do **not** replace the existing `bsscomb.pages.dev` dark theme, colors, fonts, header, or hive canvas visual identity.
- **Visual Direction (Q8 — B):** Preserve the existing visual identity while modernizing spacing, icons, panels, controls, and animations. (A full visual redesign is planned for a future iteration.)
- **Responsive Design (Q9 — B):** Design desktop and mobile simultaneously using responsive layouts (no artificial PC/Mobile toggle needed).
- **Zero Canvas Shift:** Floating panels, detail popups, and tool settings must overlay the canvas independently and must **never** shift or rescale the hive canvas.

---

## 1. Workspace Structure & File Menu

### 1.1 Three-Panel Layout (Desktop)
- **Left Panel — Catalog** (consistently named **Catalog** everywhere, replacing "Library"): Bees, Beequips, Combos, search & filters, Grid / Rows view toggle.
- **Center — Canvas:** Hive, floating toolbar, contextual properties, zoom and navigation, selection and dragging.
- **Right Panel — Inventory:** Stored (default), Analytics, Grid / Rows view toggle.

### 1.2 File Menu
Establish a clear distinction between saving editable projects and exporting finished hives:
- **New Project**
- **Open Project** (`.bssc`)
- **Save Project** (`.bssc`)
- **Save Project As** (`.bssc`)
- **Import JSON** (`.json`)
- **Export JSON** (`.json`)
- **Export Image** → **PNG / SVG**

### 1.3 `.bssc` Project File Persistence
- `.bssc` is an editable BSScomb project file (analogous to `.blend` or `.psd`), not a final hive image.
- Maintain **backward compatibility** with existing `.bssc` projects.
- Must preserve:
  - Hive layout and individual bee identities
  - Levels, mutations, and gifted statuses
  - Equipped Beequips and their individual stats
  - Combo memberships and configurations
  - Locked bees
  - Stored inventory (independent inventory per hive — **Q7 — A**)
  - Project name and format version

---

## 2. Catalog (Left Panel)

### 2.1 Shared Catalog Rules
- **3 Categories:** `1 - Bees`, `2 - Beequips`, `3 - Combos`.
- **View Modes (Grid & Rows):**
  - **Grid** is the default view (3-column square grid).
  - **Toggle button:** Displays a grid icon (no "grid" title inside the icon) with the text `"grid"` to the left of it. Clicking it switches the icon to a card icon and changes the text to the left to `"rows"`, switching the list to **Rows (Cards)** view.
- **Remove `+` Button:** Remove the `+` icon from all catalog items (inconvenient).
- **Information Hierarchy:**
  - **Desktop Hover:** Compact tooltip with key summary info.
  - **Click (Q1 — C):** Opens the detailed floating information panel **only**. Clicking a catalog item does **not** automatically activate Brush or change the Brush selection; Eyedropper must be active to sample it.
- **Detailed Floating Panel:**
  - Pops up next to the left panel, overlaying the canvas without shifting or rescaling it.
  - Structure must match the **exact structure the original game uses** for bees, beequips, and combos.
  - Closes when clicking the canvas background, clicking another item, or clicking the cross (`X`) button on the panel.

### 2.2 Bees Category
- Keep existing search and filters as they are.
- Keep collapsible rarity categories ordered top-to-bottom: **Common → Rare → Epic → Legendary → Mythic → Event**.
- **Grid Mode:** Square tile containing just the bee's face inside. Favorite star in the **top-right corner** of the square.
- **Rows (Card) Mode:** Bee's face on the **left** side of the card, bee's name as the title, color and hive bonus under the title (similar to current site), favorite star on the **right** side of the card. No `+` icon.
- **Desktop Hover Tooltip (Grid):** Bee's name on top; color and hive bonus underneath.
- **Drag-and-Drop:** User can drag a bee from either Grid or Rows view directly onto the hive to place it.

### 2.3 Beequips Category
- Same **Grid** (default) and **Rows (Cards)** toggle.
- **Data Architecture:** Separate Beequips into three distinct layers because two identical Beequip types can have different randomized stats, potential, and wax modifications:
  - **Catalog Beequip:** Template containing possible stats, potential, wax modifications, equipment restrictions, and equip limits.
  - **Inventory Beequip:** Individual item instance with its own configured properties.
  - **Equipped Beequip:** That same individual item instance assigned to a bee.
- **Grid Mode:** Square tile with the Beequip's icon inside.
- **Desktop Hover Tooltip (Grid):** Beequip's name, hive bonus, applicable bees, required level, equip limit, color, and stats.
- **Drag-and-Drop onto Hive Canvas:**
  - **Green:** Can equip (compatible & empty Beequip slot).
  - **Red:** Incompatible (e.g., bee level is lower than the Beequip's required level, wrong bee type/color, or hive equip limit reached). Hovering over an incompatible bee explains **why**.
  - **Orange:** Compatible, but the bee already has a Beequip equipped.
  - **Dimmed:** Empty hive slot.
- **Placement Behavior (Q5 — C):** Equip immediately on drop and allow editing its properties afterward.
- **Game Data & 1:1 Assets (Dedicated Slice):** Research and integrate all Beequips in the game with their complete rules/data. Beequips must have their exact 1:1 in-game look (using source assets when provided, or clean illustrated placeholders until exact sprites are supplied).

### 2.4 Combos Category
- Same **Grid** (default) and **Rows (Cards)** toggle.
- **Desktop Hover Tooltip (Grid):** Combo's name, required bees, gifted and mutation requirements, and hive bonus.
- **Drag-and-Drop:** Dragging a combo onto the hive places it; if there is a free bee already on the hive that is not used in any active combos, reuse it (as currently programmed).

---

## 3. Canvas & Hive Interactions

### 3.1 Direct Click Interactions
- **Click empty hive comb:** Opens a bee search bar (same as the Brush/paint tool) to choose and place a bee.
- **Click occupied bee:** Opens its editable detailed info window (matching the original game's exact structure) where the user can edit stats directly. Includes an **Apply** button at the bottom and a cross (`X`) button in the top-right corner.
- **Click equipped Beequip or active Combo:** Opens its detailed info popup window (same structure as clicking it in Catalog; editable for Beequip instances).
- **Click empty canvas background:** Closes open property/detail windows and deselects any active selection.
- **Escape key:** Cancels the current interaction, closes open popups, and clears selection.

### 3.2 Dragging, Swapping, Combos & Locked Bees
- **Placement Preview:** Show a transparent placement preview while dragging bees and combos so the user can see the resulting arrangement before releasing the mouse.
- **Single Bee Drag:** Immediate drag moves or swaps the bee with another bee or slot (as currently programmed).
- **Dropping a Catalog Bee on an Occupied Slot (Q2 — B):** Automatically moves the previous bee into **Inventory** (along with its unequipped Beequip, if any).
- **Combo Movement (Q4 — A):**
  - **Immediate drag** on a combo member moves **only that single bee** (triggering the combo-break warning if moved out of its combo).
  - **Holding LMB for 350 ms** on a combo member (with a visible hold-progress indicator) grabs and moves the **entire combo**, swapping places with the bees at the target location.
- **Dragging Outside the Hive to Inventory (Q3 — C):**
  - While dragging a bee or combo, display a **temporary Inventory drop zone** around the hive.
  - **Single bee moved out:** Only that single bee goes to Inventory (not the whole combo).
  - **Whole combo moved out:** The entire combo goes to Inventory.
  - **Equipped Beequips:** Any Beequip equipped on a moved bee unequips from the bee and also moves to Inventory.
- **Locked Bees:**
  - Locked bees cannot change positions, be overridden by Brush, or be moved to Inventory.
  - If a user attempts to swap another bee with a locked bee, the locked bee stays put and the dragged bee bounces back to its original spot.

### 3.3 Multi-Selection (Integrated into Select Tool)
- `Shift + LMB click`: Add bee(s) to selection.
- `Shift + LMB click and drag`: Draw a rectangular selection marquee box to select multiple bees.
- `Alt + LMB click`: Deselect the clicked bee from selection.
- Dragging selected bees moves them together along the hive.
- **Combo-Break Warning:** If swapping selected bees with bees that belong to an active combo, show a warning modal:
  - **No:** Cancels the move action.
  - **Yes:** Swaps the bees and breaks the affected combos.

### 3.4 Required Bug Fixes
- Fix the bug that highlights the borders of the canvas with white and highlights the bees' levels.
- Fix the toolbar / tool settings panel so opening settings never shifts or rescales the canvas.
- Change the settings button icon from a checkmark icon to an **SVG gear/settings icon**.

---

## 4. Toolbar & Tools

- **Independent Floating Toolbar:** Fixed position and dimensions; opening tool settings must never affect the canvas camera or scale.
- **Removed Tools:** `Multi-select`, `Replace`, `Place Combo`, `Move Combo`.
- **Kept Tools:** `Select` (expanded), `Eyedropper` (improved), `Brush` (Simple & Advanced), `Levels`, `Gifted`, `Mutation`, `Lock`, `Eraser`, `Pan`.
- **Eyedropper:**
  - Selecting a bee card/grid tile in Catalog or clicking a bee on the hive sets it as the active bee for Brush.
  - Copies **mutations, gifted status, and level** to Brush.
  - **Never** copies Beequips.
- **Brush:**
  - **2 Modes:** **Simple** (current behavior, just paints the bee) and **Advanced**.
  - Clicking tool settings displays a checkmark/checkbox labeled **"advanced"**. When checked, options for **gifted status, levels, and mutations** appear so the user can configure properties painted onto bees.
  - Remember the last Advanced configuration when switching back to Simple mode.
  - **Replace Integration (Q6 — C):** Integrate property preservation (replacing bees while preserving existing levels, gifted status, and mutations) into Advanced Brush.
  - **Override Button:** Placed specifically **to the right of the settings button**. Icon button to override existing unlocked bees when painting. **Unchecked/off by default**. Never overrides locked bees.
  - Bee search bar remains the same.
  - Beequips cannot be configured in Brush settings.

---

## 5. Inventory (Right Panel)

- **Tabs:** **Stored** (opened by default) and **Analytics** (unchanged for this iteration; Beequip analytics calculations and export integration are deferred to a future iteration).
- **Ownership (Q7 — A):** Every hive has its own independent inventory, persisted inside `.bssc`.
- **Stored Tab:**
  - 3 collapsible sections with item counts: **Bees**, **Beequips**, **Combos**.
  - 2 view modes: **Grid** and **Rows (Cards)** toggle.
  - Dragging items back onto the hive.
  - Individual property editing for stored items.
  - Undo support for inventory operations.
- **Single-Item Delete:**
  - Grid item: bin icon in the **top-right** corner.
  - Row card: bin icon on the **right** side.
  - Clicking the bin icon transforms that tile/card in place into an `"Are you sure"` confirmation with **Cancel** and **Delete** buttons.
- **Bulk Multi-Select Delete:**
  - Desktop: Holding an item enables multi-select mode so the user can select multiple items.
  - Clicking Delete opens a centered warning modal showing the counts of **bees, beequips, and combos** to be removed, with **Cancel** and **Delete** buttons.

---

## 6. Mobile Touch Support (Q9 — B)

- **Layout:** Full-screen hive canvas with Catalog and Inventory as slide-up **bottom sheets** (switched via compact bottom tabs). Overlay popups must never rescale the canvas.
- **Scrolling vs. Dragging Lists:** Normal vertical swipe scrolls Catalog/Inventory lists. A short hold (~250 ms) + drag picks up an item and **auto-collapses the bottom sheet** to reveal the hive for dropping.
- **No Touch Hover Tooltips:** Skip hover tooltips on touch; tapping an item opens its detail sheet directly (users can switch to Rows view for quick stats while browsing).
- **Beequip Incompatibility Banner:** While dragging a Beequip on touch, display Red-slot incompatibility reasons in a **pinned status banner at the top of the canvas** so the user's finger does not cover the text.
- **Select Tool Touch Chips:** When Select is active on mobile, show compact toggle chips: **`Multi`** (tap any bee to add/remove), **`Box`** (1-finger drag draws the selection marquee), and **`Clear`** (replaces `Esc`).
- **Inventory Bulk Delete:** Add an explicit **`Select`** toggle button in the Inventory header so bulk selection never conflicts with hold-to-drag.
- **Pan, Zoom & Combo Hold:** 1-finger drag on a bee moves it; 350 ms hold on a combo bee (progress ring offset above the finger) moves the whole combo; 2-finger pinch/drag (or empty-canvas drag / Pan tool) pans and zooms.

---

## 7. Incremental Implementation Slices

1. **Slice 1 (Shell, Catalog Bees, Mobile Shell & Layout Fixes):** Rename panels to Catalog/Inventory with tabs; Bees 3-column Grid/Rows toggle, top-right star, hover tooltip, overlay detail popup, drag-to-hive, remove `+`; responsive mobile bottom-sheet shell; fix toolbar scale bug, swap settings checkmark for SVG gear icon, fix canvas white-border / bee-level highlight bug.
2. **Slice 2 (Inventory, `.bssc` Persistence & File Menu):** Stored/Analytics tabs, collapsible Bees/Beequips/Combos with counts, Grid/Rows toggle, drag-to-hive, individual property editing, inline delete confirmation, hold/Select bulk delete modal, inventory Undo, `.bssc` backward-compatible persistence, updated File menu.
3. **Slice 3 (Toolbar & Tools):** Remove Multi-select/Replace/Place Combo/Move Combo; expand Select (Shift+click, Shift+drag box, Alt+click, Esc, mobile Multi/Box/Clear chips); Eyedropper (copies stats, never Beequips); Brush (Simple + Advanced remembering config, Replace preservation, Override button to the right of settings, off by default).
4. **Slice 4 (Canvas, Combos & Locked Bees):** Empty comb bee search, editable in-game-style bee popup (Apply/X), transparent placement preview, 350 ms combo hold-drag with progress ring, single-bee vs. combo-break warning modal, locked-bee bounce-back, temporary Inventory drop zone, unequipping Beequips on store.
5. **Slice 5 (Full Beequips Dataset, Assets & Combos Catalog):** Full Beequips game data + 1:1 icons/assets, Green/Red/Orange/Dimmed drag highlighting + incompatibility reasons (desktop hover + mobile top banner), immediate equip + post-equip editing, Combos catalog Grid/Rows + hover/click popups + free-bee reuse on placement.