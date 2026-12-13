# Local editor preview

Branch `feature/local-hive-editor` starts at [dev c39ebcf](https://github.com/Stempyx3D/bsscomb/commit/c39ebcf094880b3ea595b7c424a9a794178a0e28). Review this as an integrated candidate across M3–M8. Leave each milestone open until its exit checks are independently verified.

[Desktop](editor-desktop.png) · [Phone viewport](editor-mobile.png) · [Alpha 0.13](M2.md)

## Try it

Run `corepack pnpm build` then `corepack pnpm exec vite preview apps/web`. Visit the printed loopback address. The worker caches a successful production build. After the first load, try reloading offline on the same origin. A new worker waits for existing clients to close. The development server does not install this worker.

- Start editing the five gifted Basic Bees. Select two slots or use the arrow keys and Enter. Right-click a configurable tool or activate it twice. Drag to paint, gift or erase. Undo the stroke. Drag a selected group or active combo to move it.
- Add a combo, pick its location and use the checkmark. Test the reuse choice with an unlocked bee outside any active combo. The model applies the required traits to the preview. Check the preview before confirming replacements.
- Use File to download projects or images. Both .bssc and JSON carry the same version 2 envelope with frame, snapshots and favorites. Version 1 standalone projects and legacy builds use separate input adapters. Imports open in new tabs after confirmation. Rejected input should leave existing tabs intact.
- Compare tabs and snapshots. Restore a snapshot or a recently closed hive. Use Settings to adjust language, defaults, control bindings and appearance. Export regularly. Browser origin, privacy mode and site-data clearing affect access to local saves.

## Implementation and checks

The app imports the M1 coordinates, typed catalog, bounded JSON reader and legacy previews. Trait requirements and gifted values in rules.ts are transcribed from the approved reference and keyed to the archive order. Keep the sequence guard and review these estimates against live data before release. Original vector faces substitute for the archived images.

The preview uses the browser IndexedDB API directly. Dexie remains a planned adapter. The first database version keeps a workspace revision under one key. A transaction checks the revision before writing so another tab cannot silently overwrite a newer revision. On conflict export work, close the stale tab, reload the current tab and import the backup separately. A failed load leaves the previous database in place. There is no production migration from prototype localStorage.

Local checks used Node 24.12.0, pinned pnpm and dependencies from an identical lockfile. Run the [verification commands](../DEVELOPMENT.md#verification). Unit checks include overlapping moves, locks, every archived pattern, reuse, serializing projects, escapes and single Courage activation. Chromium covers keyboard, touch emulation, conflicts, offline reload, project import and PNG/SVG downloads. Package coverage excludes web components.

## Release checks still open

- Measure real phones and laptops, keyboard and screen reader behavior, supported browsers, large projects, storage quota failures and upgrades across two production builds.
- Verify catalog evidence, localized content and remaining Alpha interaction differences. The history starts with the first production candidate. Design iterations are not app releases.
- Review asset and data permissions before publishing. No accounts, telemetry, deployment or external services were added.
