# Alpha 0.13 interaction contract

Use the [interactive reference and walkthrough](milestones/M2.md). Keep the hive visible during direct editing. Desktop uses the bee catalog on the left, canvas and tool rail in the center, and combo library on the right. Phone uses a single work area with switchable panels and tool explanations above the icon. The expanded library scrolls without overlapping rows.

## Editing

- Select is the default. Show the selected coordinate and name. Selecting a second slot swaps immediately. With Select only, show lock on the left, delete on the right and edit above the cell. On phones put the side actions at the canvas edges. Trait edits take effect immediately. Close by cross or canvas tap.
- Rename via pencil and checkmark. Keep zoom, fit and fullscreen distinct. The display menu toggles slot IDs and outlines. Middle-drag pans the canvas.
- Catalog cards have a favorite and centered add control. Brush fills empty slots. Eyedropper samples a bee and equips Brush. Eraser clears by stroke. A gifting stroke takes its target state from the first bee. Level and mutation use the configured value. Right-click opens tool settings on desktop. Provide a visible touch equivalent.
- Replace opens a searchable picker anchored to the slot. A selected group can be dragged directly. Combo selection on an unrelated bee falls back to Select. Move the selected shape together and return displaced bees to vacated cells. Preserve locks and reject an invalid move atomically.
- Gifted bees have a gold edge. Combo outlines connect along the inset perimeter. Draw levels above the outlines at lower left. Color the number by mutation and include text equivalents.

## Combos and exports

Cards show the shape, name, recipe, effect, availability and status. The magnifier toggles the canvas preview. Tapping the canvas dismisses it. Add starts placement. Pick a valid destination, then confirm with the checkmark or reposition with Move. Cancel via cross, background, Escape or secondary click. Never require manual selection of extra bees. Offer **Use old** or **Add New** only for eligible unused bees when prompting is enabled. The mutation indicator uses the required mutation color.

Export preview supports aspect ratio, width, background, presets, zoom and independent content toggles. Show species icons, names, counts and gold gifted bonuses with a dash for absent values. Show combo effects in gold below active titles. Omit empty sections and flow long lists into additional space without clipping. Verify the output against the preview.

## Updates

Place Changelog immediately after Settings, before version and save status. Use the compact menu on phones. Provide search, change-type filter and selectable releases. Welcome and summaries dismiss via button, Escape or backdrop. Major updates only is the default. Feature releases open a summary since last viewed. Patches show an unread dot. All updates opens either kind. Disabled suppresses prompts and the dot. Manual history stays available.
