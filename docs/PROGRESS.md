# Development handoff

Read this alongside [the roadmap](ROADMAP.md). Confirm the current branch, remote dev tip and open PRs before starting. GitHub is authoritative for merge status.

## Current state

| Stage    | State     | Evidence                                                                                                                                                                                                |
| -------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planning | Merged    | [PR #3](https://github.com/Stempyx3D/bsscomb/pull/3), [106 decisions](DECISIONS.md) and [audit](AUDIT.md)                                                                                               |
| M0       | Merged    | [PR #4](https://github.com/Stempyx3D/bsscomb/pull/4), [46cd835](https://github.com/Stempyx3D/bsscomb/commit/46cd8357912626b94abdeaabe0f2031c10110b98), [verification and screenshots](milestones/M0.md) |
| M1       | Merged    | [#6](https://github.com/Stempyx3D/bsscomb/pull/6), [f9c568d](https://github.com/Stempyx3D/bsscomb/commit/f9c568de4ffb10e76c98749da7c89183d05515ee), [evidence](milestones/M1.md)                        |
| M2       | In review | [Alpha 0.13 design and walkthrough](milestones/M2.md)                                                                                                                                                   |
| M3–M8    | Planned   | [Local editor gates](ROADMAP.md)                                                                                                                                                                        |

The app currently provides a keyboard-accessible readiness screen. The standalone prototype remains separate. M0 verified the browser shell at 360 and 1366 CSS pixels. There are no physical-device benchmarks yet.

## Next action

Review docs/alpha-0-13-local-editor against dev. Verify the frozen file digest and [desktop and mobile checks](milestones/M2.md). Keep draft [#8](https://github.com/Stempyx3D/bsscomb/pull/8) separate. After M2 merges, start M3 with Select, starter hive and undo. Validate mechanics and artwork before release.

## Updating this record

Update this file in each milestone PR with its branch, scope, local checks, limitations, blockers and next action. Link detailed evidence under milestones/. Mark work in review while the PR is pending. Record the PR and resulting squash SHA in the merge report, then reconcile this table in the next change. Avoid a new PR solely to record its own SHA. Use [independent review](DEVELOPMENT.md#independent-review) before merging.
