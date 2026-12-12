# Development handoff

Read this alongside [the roadmap](ROADMAP.md). Confirm the current branch, remote dev tip and open PRs before starting. GitHub is authoritative for merge status.

## Current state

| Stage    | State   | Evidence                                                                                                                                                                                                |
| -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planning | Merged  | [PR #3](https://github.com/Stempyx3D/bsscomb/pull/3), [106 decisions](DECISIONS.md) and [audit](AUDIT.md)                                                                                               |
| M0       | Merged  | [PR #4](https://github.com/Stempyx3D/bsscomb/pull/4), [46cd835](https://github.com/Stempyx3D/bsscomb/commit/46cd8357912626b94abdeaabe0f2031c10110b98), [verification and screenshots](milestones/M0.md) |
| M1       | Next    | [Catalog audit](GAME_DATA.md), [coordinates](HIVE_ENGINE.md) and [legacy imports](DATA_MODEL.md)                                                                                                        |
| M2–M16   | Planned | [Milestone gates](ROADMAP.md)                                                                                                                                                                           |

The app currently provides a keyboard-accessible readiness screen. The standalone prototype remains separate. M0 verified the browser shell at 360 and 1366 CSS pixels. There are no physical-device benchmarks yet.

## Next action

Start feature/hive-core from updated dev after workspace setup. Verify the [archive fixtures](DEVELOPMENT.md#regression-checks-for-the-archived-data), retain source provenance and test legacy imports without changing saved data. Live activation, stacking and asset redistribution remain unverified. Obtain owner selection of an interactive design before production UI in M2.

## Updating this record

Update this file in each milestone PR with its branch, scope, local checks, limitations, blockers and next action. Link detailed evidence under milestones/. Mark work in review while the PR is pending. Record the PR and resulting squash SHA in the merge report, then reconcile this table in the next change. Avoid a new PR solely to record its own SHA. Use [independent review](DEVELOPMENT.md#independent-review) before merging.
