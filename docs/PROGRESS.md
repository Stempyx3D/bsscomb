# Development handoff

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

## Next action

Review the fix and verify repeated reloads, offline reopen and saved edits on a Pages preview before approving promotion to main. Check an affected browser again after deployment. Keep the [release checklist](milestones/alpha-0.1.0.md#before-public-deployment) open for any outstanding checks.

## Updating this record

Update this file in each milestone PR with its branch, scope, local checks, limitations, blockers and next action. Link detailed evidence under milestones/. Mark work in review while the PR is pending. Record the PR and resulting squash SHA in the merge report, then reconcile this table in the next change. Avoid a new PR solely to record its own SHA. Use [independent review](DEVELOPMENT.md#independent-review) before merging.
