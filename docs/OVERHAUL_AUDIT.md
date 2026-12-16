# BSScomb overhaul QA handoff

Scope is the [overhaul specification](OVERHAUL_SPEC.md) through Slice 4B on `ui-overhaul`. The staged implementation spans the approved Slices 1–4A and the final equipment interactions. No release or merge is implied.

## Verification method

A line-by-line automated scan indexed 26,949 lines across 53 application, package, script, workflow and test files, including CSS and JSON. The review traced the spec-related handlers, state transitions, styles and tests below. It did not independently certify every source line or revalidate the game tables against a live game client. Historical HTML designs, binary assets, dependencies and build output are outside the runtime audit. The archive has its own catalog validation.

Paths below are relative to `apps/web/src` unless indicated. Line numbers refer to the Slice 4B revision.

| Spec | Implementation reviewed | Verification and limits |
| --- | --- | --- |
| 0, 1.1 | `App.tsx`, `style.css`, `studio.js` panel and tool positioning | Desktop and bottom sheets share one board. Existing theme, header, board geometry and camera remain in place. Geometry tests cover docked, mobile, fitted and zoomed views. |
| 1.2, 1.3 | `studio.js` project8, clean8, openInput, save8, image8 and File menu. `persistence.ts` translateFile. `workspace.ts` decode. `inventory.js` readRoster, projectFrame, workspaceFrame | Version 3 preserves per-hive Inventory, IDs, traits, locks, preferred and active combo membership, snapshots and project name. Older v1 and v2 have import paths. Combo requirements come from the recipe plus individual traits. JSON export omits stored Inventory. Use .bssc for editable projects. |
| 2.1, 2.2 | `studio.js` bindView, catalog, showBee, openProfile and pickup handlers | Grid, Rows, favorites, rarity sections, search, click-only detail, Eyedropper exception, desktop hint, mobile hold and placement covered by Slice 1 and 3 tests. |
| 2.3 | `beequips.json`, `beequipTemplates.js`, `beequipIcons.js`, `beequipCatalog.js`, `equipment.js`, `equipmentView.js` | 41 types and 288 stat, ability and hive-bonus records. Both sources share the same eligibility function. All 41 were dragged over the starter hive in Chromium. Each produced 45 dimmed slots and five occupied states. On the first starter bee 17 types were eligible and 24 blocked. Escape cleared every drag. |
| 2.4 | `studio.js` makePlan, showCombo, comboPlans, donorsFor, plannedFrame | Catalog drags exclude locked and active members. Reuse retains identity and rolls. When a required mutation invalidates equipment it returns to storage. |
| 3.1 | `studio.js` picker, choose, editProfile, openProfile. `equipmentView.js` edit | Beequip badge and bee detail link open the instance editor. X discards unapplied edits. Apply updates one ID. Unequip returns that exact item. Locked equipment is read-only. |
| 3.2, 3.3 | `studio.js` startGesture, gestureMove, confirmBreak, storeDrag, endGesture. `inventory.js` deposit | Single and grouped movement, hold, previews, warnings, locks and storage covered by Slice 3 tests. A moved bee keeps its gear on the hive. Storing it detaches gear. |
| 3.4, 4 | `studio.js` levelLayer, sample, paintBee, positionPanel, tools, paintAt, endPaint | Nine tools. Brush and Eyedropper omit equipment. Levels and bee edits return invalid equipment within the same Undo step. Highlight strokes only affect slot polygons during drag. |
| 5 | `inventoryView.js`, `inventory.js`, `studio.js` commitInventory and analysis | Stored sections, Grid and Rows, single and bulk deletion, individual editing, undo, per-hive round trips. Analytics calculations and image export unchanged. |
| 6 | `studio.js` lift, movePickup, cancelPickup, dropPickup and touch listeners. `equipmentView.js` hover | Emulated touch tests cover vertical scrolling, hold, sheet collapse, pinned rejection message, badge taps and re-equipping from Inventory. Real hardware remains a QA step. |
| 7 | `smoke/slice1.spec.ts` through `smoke/slice4b.spec.ts` at repository root | Delivery follows the owner's updated sequence. Canvas and Combos shipped in Slice 3 and equipment in 4A and 4B. |

## Final checks before release

- Test on physical PC and phone, including narrow landscape, zoom, touch scrolling and long-press over the uppermost row. Small badge targets also have a link in the bee popup.
- Confirm game artwork and popup fidelity against the game client. Current illustrations are fallbacks. Check the disputed Bottle Cap limit of 3 against the [data notes](../apps/web/src/assets/beequips/README.md).
- Catalog creates an unconfigured item with zero potential, empty wax and no rolled stats. The editor retains the v3 free-form wax and name/value stat format. It does not generate or enforce game roll distributions. Known names match case-insensitively. Custom names cannot supply template constraints, but still respect empty slots and locks. Old attachments are preserved on open.
- Confirm how the live game treats ability variants. Bomb and Boost match native ability names including upgraded variants. Sync tokens do not qualify. Swapping the same type at the hive limit is allowed because the outgoing copy leaves the hive.
- Review Ukrainian wording. Some equipment strings are English and legacy translation keys for removed tools remain unused. The nine-tool toolbar is tested separately.
- The release label in `version.ts` remains Alpha 0.1.0 pending release approval. Vite warns about the size of the main chunk. Independent review and final QA remain pending.

## Reproduce the equipment round trip

Run `corepack pnpm test`, `corepack pnpm build` and `corepack pnpm test:smoke` from the repository root. The desktop Slice 4B test saves two Bandages with different identities, stats, potential and wax, one stored and one equipped. It reopens the downloaded .bssc in a new tab and compares the entire saved state, swaps from Inventory, unequips, lowers levels by both paths and checks Undo. The phone test uses Chromium touch injection.

## Exact PNG filenames

Place transparent square PNGs in [apps/web/src/assets/beequips](../apps/web/src/assets/beequips/) and rebuild. The manifest uses lowercase IDs and automatically picks up each supplied file. All 41 PNGs are outstanding.

| Beequip | Filename |
| --- | --- |
| Bandage | `bandage.png` |
| Elf Cap | `elf-cap.png` |
| Thimble | `thimble.png` |
| Beesmas Top | `beesmas-top.png` |
| Bottle Cap | `bottle-cap.png` |
| Sweatband | `sweatband.png` |
| Warm Scarf | `warm-scarf.png` |
| Electric Candle | `electric-candle.png` |
| Poinsettia | `poinsettia.png` |
| Single Mitten | `single-mitten.png` |
| Thumbtack | `thumbtack.png` |
| Paperclip | `paperclip.png` |
| Peppermint Antennas | `peppermint-antennas.png` |
| Smiley Sticker | `smiley-sticker.png` |
| Snowglobe | `snowglobe.png` |
| Toy Drum | `toy-drum.png` |
| Bubble Light | `bubble-light.png` |
| Camo Bandana | `camo-bandana.png` |
| Paper Angel | `paper-angel.png` |
| Reindeer Antlers | `reindeer-antlers.png` |
| Whistle | `whistle.png` |
| Bead Lizard | `bead-lizard.png` |
| Kazoo | `kazoo.png` |
| Pinecone | `pinecone.png` |
| Toy Horn | `toy-horn.png` |
| Bang Snap | `bang-snap.png` |
| Beesmas Tree Hat | `beesmas-tree-hat.png` |
| Festive Wreath | `festive-wreath.png` |
| Icicles | `icicles.png` |
| Pink Shades | `pink-shades.png` |
| Beret | `beret.png` |
| Camphor Lip Balm | `camphor-lip-balm.png` |
| Charm Bracelet | `charm-bracelet.png` |
| Pink Eraser | `pink-eraser.png` |
| Snow Tiara | `snow-tiara.png` |
| Demon Talisman | `demon-talisman.png` |
| Lump Of Coal | `lump-of-coal.png` |
| Rose Headband | `rose-headband.png` |
| Candy Ring | `candy-ring.png` |
| Lei | `lei.png` |
| Autumn Sunhat | `autumn-sunhat.png` |
