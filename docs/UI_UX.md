# Editor interaction contract

Before production UI, compare at least two interactive layouts using the same dense hive and phone viewport. Exercise selecting a species, tracing overlapping combos and undoing a swap. Record the owner's choice, screenshots, typography, spacing, colors, density, breakpoints and motion tokens. Respect reduced motion and visible focus.

## Desktop and phone

Desktop has resizable, collapsible catalog and inspector panes around a zoomable board. Preserve proportions in fullscreen. Tabs retain independent drafts, zoom, selection and undo. Mobile uses bottom navigation and tool sheets. Keep the selected slot visible above sheets, with explicit Apply and Cancel. Preserve a non-drag path and a text label for each control.

| Intent | Operation and feedback |
|---|---|
| Place | Drag or arm a catalog tool and tap repeatedly. Escape clears the tool. Arrow keys navigate slots, Enter confirms and Escape cancels. |
| Swap | Drag between slots or select two slots. Reject prohibited edits before changing either slot. |
| Inspect | Right click, double click or open Properties on touch. Shift-select or toggle multiselect for bulk edits. Show mixed values and change only specified fields. |
| Find | Filter by name, rarity, color, ability, token or combo. Show quantity, favorites, recent picks and hover or focus details. |
| Inspect patterns | Toggle all active, selected, wanted, missing or hidden. Hover or focus previews temporarily. Use distinct outlines, labels and a list to select shared cells. |
| Compare | Highlight changes or unchanged cells between revisions. On mobile switch synchronized views at the same focus. Show gains, losses, unknowns and cost assumptions. |

Layer SVG background, slot boundaries, clipped full-hex art, gifted and level indicators, mutation and beequip badges, combo borders, focus and preview. Avoid clipping shared edges. Provide a readable alternative list. Changing labels, density, accent or overlay colors must preserve contrast. Export only chosen layers. Strip private notes and remote references. Test PNG and self-contained SVG at multiple scales.

Standard enforces known restrictions. Sandbox permits marked violations with warnings. A future layout may unlock extra slots in a separate draft. Never present it as the current roster. Imported screenshot recognition in M16 produces a review grid with uncertain cells before saving.
