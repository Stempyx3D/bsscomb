# Local editor preview

Branch `feature/local-hive-editor` starts at [dev c39ebcf](https://github.com/Stempyx3D/bsscomb/commit/c39ebcf094880b3ea595b7c424a9a794178a0e28). Review this as an integrated candidate across M3–M8. Leave each milestone open until its exit checks are independently verified.

[Desktop](editor-desktop.png) · [Phone viewport](editor-mobile.png) · [Alpha 0.13](M2.md)

## Interface scale

The Interface scale setting under Appearance changes the editor immediately and remembers the choice in this browser. Desktop 100% uses the larger baseline. Choose 80% to restore the Alpha desktop size. Phone 100% keeps the original phone layout. The old partial scale preference is retired. Canvas zoom and export dimensions remain independent. Keep browser zoom at 100% for the reference view.

## Try it

Run `corepack pnpm build` then `corepack pnpm exec vite preview apps/web`. Visit the printed loopback address. The worker caches a successful production build. After the first load, try reloading offline on the same origin. Each tab can reload independently after the update is installed, edits are saved and dialogs are closed. The development server does not install this worker.

- Start editing the five gifted Basic Bees. Select two slots or use the arrow keys and Enter. Right-click a configurable tool or activate it twice. Drag to paint, gift or erase. Undo the stroke. Drag a selected group or active combo to move it.
- Add a combo, pick its location and use the checkmark. Test the reuse choice with an unlocked bee outside any active combo. The model applies the required traits to the preview. Check the preview before confirming replacements.
- Use File to download projects or images. The editor writes Alpha version 1 JSON for hive backups and .bssc for projects with snapshots and favorites. It also reads the previous candidate’s version 2 projects. Share appears beside Copy PNG in the File menu under Export image when the browser supports sharing the selected file type.
- Compare tabs and snapshots. Restore a snapshot or a recently closed hive. Use Settings to adjust language, defaults, control bindings and appearance. Export regularly. Browser origin, privacy mode and site-data clearing affect access to local saves.

## Implementation and checks

The app imports the M1 coordinates, typed catalog, bounded JSON reader and legacy previews. Trait requirements and gifted values in rules.ts are transcribed from the approved reference and keyed to the archive order. Keep the sequence guard and review these estimates against live data before release. The private preview uses the supplied faces from Alpha 0.13. Alpha 0.1.0 is the first release candidate. Older changelog entries describe design iterations.

The preview uses the browser IndexedDB API directly. Dexie remains a planned adapter. A dedicated studio13 key stores the workspace and revision. The previous active record is retained as a backup. A transaction checks the revision before writing so another tab cannot silently overwrite a newer revision. On conflict export work, close the stale tab, reload the current tab and import the backup separately. A failed load leaves the previous database in place. The migration covers the same browser origin. Keep exported backups.

Local checks used Node 24.12.0, pinned pnpm and dependencies from an identical lockfile. Run the [verification commands](../DEVELOPMENT.md#verification). Unit checks cover the domain model and project migration. Chromium compares the rendered UI to the frozen HTML at 1366 x 800 (80% desktop) and 375 x 780 (100% phone) with a 0.03% raster tolerance per view (minimum 100 pixels). It also exercises undo, offline reload, conflicts, downloads and simulated sharing. Package coverage excludes the web UI. The controller still uses Alpha slot state internally. Full migration to the typed command model remains open.

## Release checks still open

- Measure real phones and laptops, keyboard and screen reader behavior, supported browsers, large projects, storage quota failures and upgrades across two production builds.
- Verify catalog evidence, localized content and remaining Alpha interaction differences. The history starts with the first production candidate. Design iterations are not app releases.
- Review asset and data permissions before publishing. No accounts, telemetry, deployment or external services were added.
