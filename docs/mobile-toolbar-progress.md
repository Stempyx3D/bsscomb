# Mobile panels and toolbar follow-up

Dragging a Catalog combo onto the hive now follows the unused-bee setting. Ask lists eligible bees and slot IDs, Use old reuses matching bees, and Add new creates replacements. Locked bees and active combos are protected. Unique Event bees cannot be duplicated.

The desktop toolbar opens as one compact column with Select active by default. All nine tools and the collapse arrow share the same spacing without group dividers. Phone layouts and saved tool preferences are unchanged.

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) adds mobile dismissal by tapping the exposed canvas or pulling the Catalog or Inventory handle down. Toolbar icons now compensate for SVG padding. Legendary and Event bees use the reference colors scaled to 90% saturation and 95% value in HSV, `#60f2f1` and `#acf279` respectively. Help → Keyboard shortcuts and the question mark key open Keybindings directly. Check mobile dismissal on a physical phone before approval.

Delete removes selected unlocked bees in one undoable edit. Equipped items return to Inventory.
