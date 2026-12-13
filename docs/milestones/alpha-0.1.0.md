# bsscomb Alpha 0.1.0

The editor and navigation changes are on dev through [#14](https://github.com/Stempyx3D/bsscomb/pull/14). Public release is pending. The web package uses the prerelease identifier `0.1.0-alpha.1`. The visible product label is Alpha 0.1.0. Legacy 0.13 and earlier entries describe design iterations. Changelog order follows the release list.

## Changes for players

- Drag the background with a mouse or one finger to move the hive. With Select, you can also start from an empty slot. Shift-drag with Select or Multi-select draws a selection rectangle.
- Drag two fingers together over any slot to pan with any tool. Spread or pinch to zoom. A second finger cancels an unfinished brush stroke.
- Choose + on a combo, click a destination and review the preview. Confirm with ✓ to place the group with the required gifts and mutations. The existing reuse choice still applies. Cancel leaves the hive intact and one Undo restores the previous state.
- Only required species become gifted. Matching mutations retain their amounts. Missing or incompatible mutations receive the required type with amount 1, matching manual repair. Existing levels and bee identities travel with reused bees. Locks block moves or stat changes. Manual editing outside placement remains manual.
- Ukrainian covers the editor, settings, tool hints, reset, exports, history, release notes and automatic setup. Game names, user names, keyboard shortcuts and file formats remain recognizable. Local project and JSON formats are unchanged.
- The offline worker installs the complete shell before activation. Existing editors keep running and can reload independently. An update prompt waits for saved data and closed dialogs. Older 0.13 tabs may need one reload once online. Never clear site storage to update. Explicitly save a .bssc or JSON backup before changing origin.

## Verification

Run `corepack pnpm` with format:check, lint, typecheck, test, build and test:smoke. The desktop and mobile comparisons render the archived reference with the new release text in memory. The archive and pixel thresholds are unchanged. The browser suite checks rollback on incomplete downloads, independent offline reload, Ukrainian labels, automatic setup, cancellation, lock protection, identity and undo.

On Windows, a separate Chromium pass placed each of the 125 patterns at a central cell of an empty hive, checked Active and returned to 50 empty cells with Undo. A two-tab upgrade from the previous 0.13 build preserved a saved edit after an offline reload. These checks validate the bundled catalog and editor rules. They do not establish live game accuracy.

## Before public deployment

Retain the last static build for rollback. Verify the target origin, HTTPS, cache headers and offline launch after staging. The owner verified two-finger panning on a phone. Wider device testing, native-language review, screen readers and [catalog and provenance limits](release-checks.md) remain follow-up items. No account, remote save or telemetry service is required.
