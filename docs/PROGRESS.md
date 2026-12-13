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

## Next action

Review the Alpha 0.1.0 candidate against dev. Verify CI before merging. Production hosting, release tags and deployment are separate owner decisions. Physical device testing is deferred.

## Canvas navigation (in review)

`feature/canvas-pan` follows [#13](https://github.com/Stempyx3D/bsscomb/pull/13). Drag the background with any tool to pan. Select also accepts drags from empty slots. Shift-drag with Select or Multi-select keeps the selection rectangle. Pan uses the configured sensitivity and leaves zoom and edits unchanged.

After phone feedback on [#14](https://github.com/Stempyx3D/bsscomb/pull/14), two fingers move the hive from any slot with any tool. Changing the distance between the fingers zooms around their midpoint. The second contact cancels an unfinished stroke. One finger still edits bees.

Build, typecheck, lint, unit and browser smoke suites passed locally for the initial version. The updated `smoke/pan.spec.ts` covers mouse, one-finger drags, two-finger movement and pinch. Physical phone retesting remains open. Require independent review and CI before merging into dev.

## Updating this record

Update this file in each milestone PR with its branch, scope, local checks, limitations, blockers and next action. Link detailed evidence under milestones/. Mark work in review while the PR is pending. Record the PR and resulting squash SHA in the merge report, then reconcile this table in the next change. Avoid a new PR solely to record its own SHA. Use [independent review](DEVELOPMENT.md#independent-review) before merging.
