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

## Next action

Review `docs/alpha-0.1.0-handoff` for the [release notes](milestones/alpha-0.1.0.md), bilingual in-app changelog and status updates. After integration, recheck the latest dev head against main. Keep the release in draft until [staging checks](milestones/alpha-0.1.0.md#before-public-deployment) and owner approval. No production release or tag has been made.

## Updating this record

Update this file in each milestone PR with its branch, scope, local checks, limitations, blockers and next action. Link detailed evidence under milestones/. Mark work in review while the PR is pending. Record the PR and resulting squash SHA in the merge report, then reconcile this table in the next change. Avoid a new PR solely to record its own SHA. Use [independent review](DEVELOPMENT.md#independent-review) before merging.
