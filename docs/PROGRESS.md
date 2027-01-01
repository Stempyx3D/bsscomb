# Development handoff

## Combo catalog review, 1 January 2027

Compared the 204 layouts, Gifted slots and mutation requirements against [BSS Tools](https://bss-tools.com/hive-combos). Keep placements and saved IDs unchanged. The [December 25 change history](https://bss-tools.com/hive-combos/changelog) lists Melody granting +20% Bubble Pollen for Hyper Pop and a limit of 10 concurrent Fire Bees from Hot Potato. [Output Lag](https://outputlag.com/guides/bee-swarm-hive-combos/) also reports the Melody bonus. [BSSMeta](https://bssmeta.org/guides/hive-combos) lists +10% and omits the summon limit. These are community reports pending in-game verification. Check both languages in the live catalog. No archive or save changes.

## Alpha 0.2.8 empty-cell picker hotfix

Following [#51](https://github.com/Stempyx3D/bsscomb/pull/51), keep the search picker visible even when a bee has been copied. Focus the target cell while the clipboard is populated so Ctrl+V can paste directly, and preserve native text shortcuts when the search input is focused. No project format or release version change. Regression coverage in smoke/update028.spec.ts. Pending independent review and Verify.

## Alpha 0.2.8 pending review, 31 December 2026

Based on [#49](https://github.com/Stempyx3D/bsscomb/pull/49). Duplicate the current project in a new numbered tab. The editor clipboard carries species, level, Gifted state and mutation across tabs. Escape exits paste targeting. Updated tool shortcuts, mobile hints, canvas and EN/UK notes. The mobile dismissal shield now uses native click to avoid activating a control underneath.

Check smoke/update028.spec.ts, smoke/release.spec.ts and smoke/slice1.spec.ts alongside Verify. The production canonical URL, static guide, robots and sitemap are separate from release notes. Search indexing remains external and requires owner access for Search Console inspection. No project format change.

## Alpha 0.2.7 shared outlines pending review, 27 December 2026

Show overlapping dashed outlines for pending combos sharing a missing mutation. Draw one round radiation button per bee above the outlines. Different required types share a white icon with a question mark. The preview leaves active ownership and planning totals unchanged. This supersedes the M? presentation below.

## Alpha 0.2.7 held hive shortcuts pending review, 27 December 2026

Hold Ctrl+1 or Ctrl+2 to cycle through open hives. Ctrl+Alt+Left and Ctrl+Alt+Right work the same way when the browser reserves number shortcuts. Native repeat events are limited to one switch per 150 ms. A fresh press always switches immediately. The tab geometry test waits for the scheduled scroll before checking the same pixel tolerance.

## Alpha 0.2.7 mutation choice indicator pending review, 27 December 2026

The shared M chooser shipped through [#45](https://github.com/Stempyx3D/bsscomb/pull/45) and [#46](https://github.com/Stempyx3D/bsscomb/pull/46). The white M? now signals different eligible types before tapping. A single type keeps its colored M even when multiple combos need it. Completed combos reserve their slots. See the Flow State, Brilliant Blend and Epic Jugglers cases in `smoke/mutationMarkers.spec.ts`.

## Alpha 0.2.7 type-only mutations pending review, 27 December 2026

This supersedes the numeric default below. Choose one of the existing 11 types, including distinct flat and percentage variants. A shared bee has one M. When eligible combos require different mutations, choose the combo and type before applying. The selected path takes priority. Active combos and locks remain protected. M still asks before replacing another type. Combo matching is unchanged.

New mutations omit `amount`. The current reader accepts older JSON and BSSC projects and preserves existing numeric metadata on unchanged bees, including snapshots and inventory. Changing or clearing the type drops its old amount. No conversion of the source file is required. Earlier builds that require a number may reject newer exports. Run the legacy round trips with `playwright test smoke/slice2.spec.ts -g legacy` after building the web app.

## Alpha 0.2.7 pending review, 27 December 2026

Reserve active slots before drawing incomplete combos. Prefer the selected placement, then fewer missing requirements, then catalog order. When only favorite outlines are visible, consider favorites first. Conflicting suggestions remain available in combo details with a warning before bulk repair.

Click or tap M, or use Enter or Space, to set only the marked bee’s missing mutation at 1%. Replacing a different roll requires confirmation. Existing compatible rolls, Gifted status and locks are preserved. Use Undo to restore a previous roll. No save migration. Check the path coverage tests in testRealm.test.js and the desktop and mobile cases in mutationMarkers.spec.ts.

## Alpha 0.2.6 release candidate, 27 December 2026

Publish the English and Ukrainian changelog for [the editor and Beesmas update](https://github.com/Stempyx3D/bsscomb/pull/39) promoted in [PR #40](https://github.com/Stempyx3D/bsscomb/pull/40). Keep Alpha 0.2.5 in the searchable history. Verify both languages, the unread indicator and the desktop and mobile changelog comparisons with the release and readiness smoke suites. No save format changes.

## Hive editing and Beesmas catalog pending review, 27 December 2026

Based on dev 6c82f93. Drag a catalog bee to Brush, click the hive name to edit, and click the canvas to save. Search species by gifted bonus or combo and combos by member. Mobile navigation starts with Catalog. Ctrl+1 and Ctrl+2 cycle hives when delivered by the browser. Ctrl+Alt+Left and Ctrl+Alt+Right also work. Middle-click closes a tab through the existing recovery list. Image export reads the selected hive independently of the editor.

Compared [December 22 and 25 changes](https://bssmeta.org/guides/hive-combos) with [the live list](https://outputlag.com/guides/bee-swarm-hive-combos/) and checked placement against [individual bee coordinates](https://beeswarm.live/hive-combos). Community sources, not direct in-game verification. The 204 IDs and indexes stay stable. Old Rock Star inventory groups unpack to individual bees. Obsolete diamond placements lose priority without losing their members.

Run the catalog check, unit tests, build, then Playwright workflow, slice3 and readiness suites. Test browser-reserved shortcuts in the installed app and the browser separately.

## Alpha 0.2.5 release candidate, 20 December 2026

[PR #37](https://github.com/Stempyx3D/bsscomb/pull/37) includes autosave recovery and mobile zoom improvements. The English and Ukrainian changelogs retain Alpha 0.2.4. Run the release and autosave smoke tests after building. Check a full hive on a physical phone before drawing conclusions about frame rates.

## Autosave recovery pending review, 20 December 2026

Branch `fix/autosave-recovery` targets dev without a version change. Temporary write failures retry after 1, 3 and 9 seconds. Retry always checks the stored revision. Keep both combines divergent hives as separate tabs, preserving undo stacks and snapshot ownership. An unreadable workspace stays protected. The IndexedDB format is unchanged.

When available, localStorage holds a separate recovery draft per page after failures. Restore draft merges it with the open workspace. Later leaves it on the device. When storage is unavailable or full, keep the tab open and use Save .bssc for each affected hive before closing. After a build, run `corepack pnpm exec playwright test smoke/autosave.spec.ts` to exercise failures, reloads and conflicting tabs.

The same branch previews touch zoom with a CSS transform and commits SVG sizing when the gesture ends. In a Chromium phone viewport with 50 gifted bees, the 12-move pinch test recorded 11 layout passes before the change and zero during both zoom directions after it. This excludes the final resize. Check physical Android and iOS devices for frame pacing. Run `corepack pnpm exec playwright test smoke/pan.spec.ts smoke/release.spec.ts` after building.

## Alpha 0.2.4 release candidate, 20 December 2026

[PR #35](https://github.com/Stempyx3D/bsscomb/pull/35) combines the two performance changes below with the 204-combo catalog. English and Ukrainian release notes retain Alpha 0.2.3 in the changelog. Verify the upgrade summary, the Performance update filter and the previous entry before promotion from dev to main.

## Performance overhaul v3 and Test Realm refresh pending review, 20 December 2026

Branch `performance-overhaul-v3` includes the full-hive drag fix below and targets dev at 9ee74f7. Alpha 0.2.3 is unchanged. The browser can reuse painted content during pan gestures. Gift strokes update borders in place and keep live combo contours. Release performs a full refresh. Changes that preserve species counts reuse recipe shortages.

The [community database](https://hive-combos.mixante.workers.dev/) now lists 204 combinations. The observation date does not establish the time of an official update. All 200 previous IDs retain their indexes, names, rewards, levels and gifted and mutation requirements. Added Lobflation, Cool Catchers, Dazzling Drain and Fleeting Marks (HC503–506). Updated bonus descriptions for HC302, HC341, HC343, HC390, HC428, HC432, HC433, HC441, HC456, HC460, HC466, HC476, HC485 and HC494. The [catalog](../data/combinations/test-realm.json) records the exact layouts and rewards. HC372, HC395 and HC458 now bend left. Their stored member order stays stable. Importing a retired vertical layout preserves bees and drops obsolete placement priority.

Run `corepack pnpm test`, `corepack pnpm build` and `corepack pnpm exec playwright test`. Check HC505 with four gifted bees, old column layouts, gift painting across occupied slots and one-step undo. Validate touch pan and pinch on hardware before making device-specific performance claims.

## Full-hive drag performance pending review

Branch `fix/full-hive-lag` targets dev at 9ee74f7. The board keeps level labels, unchanged outlines and equipment mounted. Preview and live frames share the slot index, including trait changes and canceled moves. Combo priority and ownership are resolved afresh. Marquee selection reads slot bounds before applying classes. Successful moves skip a redundant intermediate redraw.

The full-hive test in `smoke/release.spec.ts` imports 50 gifted bees, previews several swaps, commits one and undoes it while checking label values and identity. Run after a production build with `corepack pnpm exec playwright test -g "full gifted hive"`. For a manual comparison, drag across adjacent occupied slots in a mixed gifted hive with full previews enabled. Check preview levels, combos, cancellation and undo at normal speed and 4× CPU throttling. Physical phone performance still needs verification.

## Performance overhaul v2 pending review, 20 December 2026

Branch `performance-overhaul-v2` targets dev and keeps Alpha 0.2.3. Combos, Stored and History use measured rows and overscan. Small fixed Bees and Beequips grids use browser paint skipping and keep all keyboard targets mounted. Try End, Home, clearing a search at the bottom and switching Grid/Rows. Performance settings control effects, previews, motion, diagnostics and the undo limit. Automatic mode uses browser hardware hints and viewport size. FPS measures animation callbacks while visible.

Local saves now keep per-hive undo and redo in IndexedDB records. Multi-hive workspaces also separate hive data. The editor reads legacy saves and checkpoints the original record under `studio13.before-parts` on migration. The previous revision and its records remain available for recovery. Older builds cannot reliably read the split layout. Use a separate preview origin and save each hive as a .bssc file before switching builds. Do not downgrade a live origin without restoring the checkpoint or exporting current edits first.

Run `corepack pnpm test`, `corepack pnpm build` and `corepack pnpm exec playwright test` with Chromium. The new performance tests check bounded mounting, scroll navigation, persisted overrides and independent undo after reload. Check real phone scrolling, large saves and offline upgrades before release. The existing diagnostic benchmark below measures synchronous work only.

## Alpha 0.2.3 performance update pending review, 20 December 2026

Run `corepack pnpm build` and then `node scripts/performance.mjs` with Playwright Chromium installed. The script uses local previews and disposable browser contexts. It measures synchronous event handling plus a forced layout with one warmup and 20 samples per action. The phone profile uses a 390 × 844 viewport and 4× CPU throttling. The 20-tab case adds 19 empty hives and returns to the starter hive. The numbers exclude paint, input delivery, asynchronous saves and network time. They are diagnostic, not pass/fail thresholds or physical-device measurements.

The editor retains SVG slots, defers hidden catalog panes and indexes resolved combos by slot. Drag previews, pan and wheel zoom coalesce within a frame. Undo snapshots reuse packed data without changing the stored format or delaying saves. Regression coverage is in `smoke/slice3.spec.ts`. Verify full-hive drags, long history and real phone frame times before making release claims.

## Alpha 0.2.3 Test Realm catalog pending review, 18 December 2026

The editor uses a local snapshot of [Mixante](https://hive-combos.mixante.workers.dev/) in `data/combinations/test-realm.json`. This community dataset is provisional. It does not establish live game behavior. The pinned archive remains the baseline. No network access is needed in the app.

- 200 oriented layouts, including 75 additions (HC428–HC502). The first 125 retain their indexes and IDs. Limit Breakers, The Handsome and The Three Kings have new names. Both Quick Converters are searchable by HC ID.
- 63 require Gifted members, 53 require a mutation and 17 require both. All list level 1. Rewards are separate from hive bonuses. No Beequip or numeric mutation threshold is listed. Apply the mutation category to every member. Accept equivalent flat and percent rolls and default to percent on placement. Convert Rate maps to the editor’s Convert amount.
- Cells use the first slot as origin. Subtract its column and doubled height from each slot, adding one to doubled rows in even columns before subtraction. Gifted codes cover all copies of each marked species in this snapshot.
- HC356 now requires a Gifted Baby center. Import keeps existing Shy centers and drops obsolete membership. Stored legacy groups become five individual bees. Back up a project before opening it in a newer editor. Older builds lack the new IDs.
- Run the standard tests for placement, archived IDs, current requirements, translation coverage, legacy imports and catalog search. Existing overlap rules remain provisional.

## Alpha 0.2.2 pending review

Keep mobile bee details visible during keyboard and viewport changes. The phone tests in `smoke/slice3.spec.ts` cover both double-tap and pencil entry, level editing and reopening the same bee.

## Alpha 0.2.1 pending review

Keep the new hive button beside the tabs and visible during overflow. Carry the [Alpha 0.2.0 release fixes](https://github.com/Stempyx3D/bsscomb/pull/22) for HTML escaping and offline test assets into dev. See the tab geometry and release checks in `smoke/slice1.spec.ts` and `smoke/release.spec.ts`.

Read this alongside [the roadmap](ROADMAP.md). Confirm the current branch, remote dev tip and open PRs before starting. GitHub is authoritative for merge status.

## Current state

| Stage    | State     | Evidence                                                                                                                                                                                                                                 |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planning | Merged    | [PR #3](https://github.com/Stempyx3D/bsscomb/pull/3), [106 decisions](DECISIONS.md) and [audit](AUDIT.md)                                                                                                                                |
| M0       | Merged    | [PR #4](https://github.com/Stempyx3D/bsscomb/pull/4), [46cd835](https://github.com/Stempyx3D/bsscomb/commit/46cd8357912626b94abdeaabe0f2031c10110b98), [verification and screenshots](milestones/M0.md)                                  |
| M1       | Merged    | [#6](https://github.com/Stempyx3D/bsscomb/pull/6), [f9c568d](https://github.com/Stempyx3D/bsscomb/commit/f9c568de4ffb10e76c98749da7c89183d05515ee), [evidence](milestones/M1.md)                                                         |
| M2       | Merged    | [#8](https://github.com/Stempyx3D/bsscomb/pull/8) and [#9](https://github.com/Stempyx3D/bsscomb/pull/9), [c39ebcf](https://github.com/Stempyx3D/bsscomb/commit/c39ebcf094880b3ea595b7c424a9a794178a0e28), [Alpha 0.13](milestones/M2.md) |
| M3–M8    | In review | [Integrated editor preview and remaining gates](milestones/editor.md)                                                                                                                                                                    |

## Alpha 0.1.0 release candidate

[Editor changes #13](https://github.com/Stempyx3D/bsscomb/pull/13) and [canvas navigation #14](https://github.com/Stempyx3D/bsscomb/pull/14) merged into dev at [ba40f4c](https://github.com/Stempyx3D/bsscomb/commit/ba40f4ccce8b410d8b445c57b3a335cad890f3f6) and [0df3142](https://github.com/Stempyx3D/bsscomb/commit/0df3142359b8e9f1a6746bee5cf4c3dc80da8edf). The [PR #14 checks](https://github.com/Stempyx3D/bsscomb/actions/runs/49116941414) passed. Independent Chromium touch tests covered all 13 tools, fast swipes and pinching. The owner confirmed two-finger movement on a physical phone. Broader device and accessibility testing remains open.

## Cloudflare Pages reload fix (in review)

[PR #16](https://github.com/Stempyx3D/bsscomb/pull/16) merged and Alpha 0.1.0 reached Pages. A first visit worked, but a subsequent navigation failed with `ERR_FAILED`. Branch `fix/pages-offline-reload` caches the scope URL directly under a new cache key. Activation retires the old shell without clearing player storage.

Locally, the old worker failed the redirect regression. The fixed build passed the same test, including offline reload, and a separate Chromium upgrade from the old worker preserved an edited hive. Run `corepack pnpm build` and `corepack pnpm exec playwright test smoke/upgrade.spec.ts` to repeat the redirect test.

## Alpha 0.2.0 · Slice 1 preview

The [ui-overhaul branch](https://github.com/Stempyx3D/bsscomb/tree/ui-overhaul) is awaiting owner review against [Slice 1](OVERHAUL_SPEC.md#7-incremental-implementation-slices). Catalog contains the bee browser, the existing combo panel and a Beequip placeholder. Inventory opens on an empty Stored view with the existing analytics available. Only empty, unlocked slots accept Catalog drops until inventory exists. No project schema or release label changed.

Run `corepack pnpm build` and `corepack pnpm test:smoke`. The visual checks compare the unchanged header, hive art at a common size and dialogs with the archived design. The new tests measure the actual canvas and SVG position, dimensions and scroll at fit and 125% zoom, including tool settings and emulated touch. Verify hold-to-drag and vertical scrolling on a phone before starting Slice 2. Base stats and ability summaries are for display only. The profile uses existing face art and gifted bonus estimates.

## Alpha 0.2.0 Slice 2 in review

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) follows the approved Slice 1 on `ui-overhaul` and targets `dev`. Stored is part of each hive, history frame and snapshot. Use **Store from hive** to move an unlocked bee, attached item or matched combo into storage. On the starter hive, choose Basic Squad before removing any of its members. **New Beequip** records an individual item with manually entered stats, potential and wax. Catalog templates and game-specific eligibility rules are deferred. Drag a stored bee or combo onto free slots, or an item onto an unlocked bee with a free equipment slot. A stored bee retains its equipment in this slice. The canvas drop zone and automatic unequipping remain in Slice 4.

File saves a version 3 `.bssc` with stable recipe and member IDs. Versions 1 and 2 still open in new tabs. Missing older inventories start empty. Use Save Project As to retain an original backup. JSON transfers the layout and on-hive traits only. The browser workspace key is unchanged and the existing previous-save checkpoint remains in use.

Run `corepack pnpm build` then `corepack pnpm exec playwright test smoke/slice2.spec.ts` for targeted coverage of inline and bulk delete, Undo and Redo, identity, tab isolation, equipment, combo members, older inputs, malformed snapshots and emulated phone gestures. Verify the [preview](https://ui-overhaul.bsscomb.pages.dev/) with real phone downloads and existing saves before the next slice.

## Canvas sizing and equipped Beequips

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) keeps the toolbar, selection caption and hive tabs stable as space changes. Scroll the tab strip to reach more hives. Catalog searches share one size. The desktop menu starts 80 px after the logo. Gifted, mutation and its value share one row.

Beequip requirements show square bee faces. Click the bottom-center item on a bee to inspect or unequip it, or drag it clear of the hive to store it. Edit individual rolls in Inventory. The optional Equipped Beequips layer embeds artwork in both SVG and PNG exports. The Detailed hive preset enables it. No project migration is needed.

After building, run `corepack pnpm exec playwright test smoke/slice1.spec.ts smoke/slice4b.spec.ts smoke/readiness.spec.ts` for resizing, tab overflow, export and touch coverage. Physical phone verification and independent review remain pending.

## Catalog and hive editor follow-up

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) adds SVG favorites, compact Catalog and hive details, Beequip requirement portraits and a single-row canvas toolbar with local file and image shortcuts. With Select, click a bee for actions and double-click or use the pencil to edit. Valid fields save on change and support Undo. Project fields and equipment rolls remain unchanged. Run the Chromium suite and check the narrow toolbar and double tap on a physical phone before approval.

## Panel and toolbar QA revisions

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) continues from `e1c840c`. Compact Catalog and Inventory panels use the owner's screenshot references. The magnifier opens extended filters. The item count opens Inventory actions. At narrow canvas widths the zoom button opens the same scale controls. The title and other buttons stay on the top row. Locked cells show a vector padlock beside their coordinate. Combo placement remains available on hover, keyboard focus and touch.

The [artwork manifest](../apps/web/beequip-sources.json) matches the 41 existing IDs. See [build and offline behavior](../apps/web/src/assets/beequips/README.md). Confirm artwork rights and physical device behavior before release. Review the current checks before merging.

## Alpha 0.2.0 Slice 4B in review

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) continues from approved Slice 4A (`fc1eee2`). The [QA handoff](OVERHAUL_AUDIT.md) maps the specification to code and checks, lists pending verification and gives exact PNG paths. Catalog and Inventory now share live compatibility checks and swap behavior. Equipped items can be edited or returned to storage. Lowering a level below the requirement returns the item with a notice and one-step Undo. Project format and Analytics are unchanged. Local validation passed 32 unit tests and 53 Chromium tests. Physical-device QA and independent review remain pending. No merge or release.

## Alpha 0.2.0 Slice 4A in review

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) continues on `ui-overhaul` from approved Slice 3 (`583db5a`). The Beequip Catalog includes 41 templates and 288 stat, ability and hive bonus records. [Sprite paths and data sources](../apps/web/src/assets/beequips/README.md) include the Bottle Cap limit discrepancy. No game PNGs are bundled. Inventory and attached gear keep independent v3 identities and stat rolls, with template lookup by normalized name. Custom names remain valid. No project migration, canvas eligibility, new drag behavior or analytics change.

Run `corepack pnpm test`, then `corepack pnpm build` and `corepack pnpm exec playwright test smoke/slice4a.spec.ts` for the focused checks. Verify the ranges, phone scrolling and sprite replacements before the next slice. Independent review remains pending.

## Alpha 0.2.0 Slice 3 in review

[Draft PR #20](https://github.com/Stempyx3D/bsscomb/pull/20) continues on `ui-overhaul` from approved Slice 2 (`f88faec`). The owner's Slice 3 request explicitly includes the canvas interactions in section 3 and the Combos catalog in section 2.4 alongside the tools in section 4. Full Beequip game data, restrictions, graphics and analytics remain deferred. The version 3 file format is unchanged.

Select handles Shift, Alt and marquee gestures. On a phone use Multi, Box and Clear. Tap a bee to edit, tap an active outline for combo details or use the combo link inside a bee profile. Move immediately to drag one bee, or hold a member for 350 ms to move its whole combo. Release over the marked canvas margin to store it. All storage paths now separate attached Beequips. Undo restores the assignment together with the original hive. An occupied Catalog drop stores the displaced bee. Brush defaults to skipping occupied slots. Its override replaces unlocked bees and returns equipment to storage. Advanced can preserve the target's stats. Eyedropper copies only the species and editable stats into Advanced, using project defaults for Catalog entries.

Run `corepack pnpm build` and `corepack pnpm test:smoke` for regression coverage. [Slice 3 interaction tests](../smoke/slice3.spec.ts) cover properties, brush modes, locked targets, selection, warning choices, identity and equipment, combo holds and emulated phone gestures. The visual comparison dismisses the new popup before checking selected hive art. Earlier swap tests use a drag and check the same IDs and Undo history. Check the [preview](https://ui-overhaul.bsscomb.pages.dev/) on a physical phone and desktop before proceeding.

## Next action

Review the fix and verify repeated reloads, offline reopen and saved edits on a Pages preview before approving promotion to main. Check an affected browser again after deployment. Keep the [release checklist](milestones/alpha-0.1.0.md#before-public-deployment) open for any outstanding checks.

## Updating this record

Update this file in each milestone PR with its branch, scope, local checks, limitations, blockers and next action. Link detailed evidence under milestones/. Mark work in review while the PR is pending. Record the PR and resulting squash SHA in the merge report, then reconcile this table in the next change. Avoid a new PR solely to record its own SHA. Use [independent review](DEVELOPMENT.md#independent-review) before merging.
