# Local editor release checks

Branch `feature/local-release-checks` targets dev at c855291. Keep the Alpha 0.13 artwork and workspace. No public deployment or accounts.

## Local data

Reset and the starter preset use the first-launch layout. Only A1–E1 contain gifted level 17 Basic Bees with +1% Ability Rate. Reset clears locks and combo priorities in the current hive. Undo restores the previous layout.

- Occupied cells receive independent IDs retained through JSON export, undo and swaps. Older files without IDs remain readable.
- Each successful changed workspace write keeps one prior version in the same IndexedDB transaction. Invalid workspace content with a readable revision can recover that version. The replacement transaction retains the damaged record. An unreadable database or invalid revision still requires manual recovery. Export JSON regularly because clearing site data removes all local copies.
- A failed write warns the user even on narrow screens. The tests simulate a transaction abort, not hardware failure or an actual full disk.
- Verified a saved edit across a local upgrade from the previous dev build to this build. Older 0.13 tabs may need one online reload. For Alpha 0.1.0, save edits and close dialogs before accepting the update in each tab. Other editor tabs can stay open. The two-tab test exercises an offline reload with a changed cache key under the production content policy.

## Catalog and language

Compared [community combo listings](https://dachazeyna.com/bss/combos) against 125 archived species sequences. Gift requirements on 31 recipes and mutation requirements on 16 agree, with four requiring both. Preserve the original entries for Wishful Wealth and Timmy's Wish and flag conflicting reports (The Handsome and The Three Kings). Do not infer live geometry, trigger rules, stacking or equipment requirements from the comparison.

The [gifted reference](https://beeswarmsimulatorwiki.com/wiki/gifted-bee/index.html) supports the main numerical bonuses and counting each gifted species once. Enhanced morph details remain provisional. All 46 gifted bonus descriptions and 125 combo effects have Ukrainian strings. English proper names remain searchable. Check remaining dynamic dialog copy and exported text wrapping with native speakers.

The owner confirmed use of community assets. Keep the source attribution and [archive provenance](../../materials/README.md). Independent redistribution terms have not been verified.

## Reproduction and limits

Run `corepack pnpm install --frozen-lockfile`, then `corepack pnpm` with format:check, lint, typecheck, test and build. Install Playwright browsers before test:smoke. The compatibility job runs the release cases on Firefox and WebKit. Check CI for results. The production preview is the test target.

Run `node scripts/measure.mjs chromium chrome msedge` with the corresponding local browsers installed. Twelve erase and undo cycles per viewport measured time from a synthetic erase click until the second animation frame on Windows. Observed ranges in milliseconds on the starter hive follow.

| Browser  | 1366 x 800 | 390 x 844 |
| -------- | ---------: | --------: |
| Chromium |      43–67 |     25–49 |
| Chrome   |      42–67 |     23–44 |
| Edge     |      40–72 |     21–41 |

Phone sizes use desktop hardware with touch emulation. These figures exclude hardware input latency. Test large projects, physical devices, screen readers and sustained editing separately. The controller still uses the Alpha slot model.

## Static hosting

For a [Cloudflare Pages build](https://developers.cloudflare.com/pages/configuration/build-configuration/), use the repository root, pinned Node and pnpm, `corepack pnpm build` and output `apps/web/dist`. The build includes a manifest, icons, service worker and [response headers](https://developers.cloudflare.com/pages/configuration/headers/). Verify HTTPS, cache headers, asset paths, downloads, sharing and offline reopen on the deployment origin before publishing. Site data belongs to each origin. Transfer local work to a new domain by JSON export and import.
