# Release gates

Track merge status in [progress](PROGRESS.md). Each gate requires reproducible evidence. Scope follows the [local editor decision](decisions/2026-12-13-local-editor.md).

| Stage | Exit evidence |
| --- | --- |
| M0 | [Workspace and readiness screen](milestones/M0.md), merged in [#4](https://github.com/Stempyx3D/bsscomb/pull/4). |
| M1 | [Catalog, identity and legacy import previews](milestones/M1.md), merged in [#6](https://github.com/Stempyx3D/bsscomb/pull/6). |
| M2 | Review and merge [Alpha 0.13](milestones/M2.md), interaction states, product boundaries and the production handoff. |
| M3 | Responsive editor shell, catalog, starter hive, accessible SVG board, tools, identity-preserving moves, traits, locks and undo/redo. |
| M4 | Combo library, predicate checks, editable placements, overlap resolution, explanations and separate bonuses pass fixtures. |
| M5 | Local tabs, snapshots, comparison, recovery, migrations and validated .bssc and JSON round trips survive restart. |
| M6 | PNG and SVG exports match previews. Verify dimensions, appearance, stats and independent bonus sections offline. |
| M7 | English and Ukrainian, settings, welcome, release history and update preferences pass keyboard, touch and storage tests. |
| M8 | Verify offline restart, controlled upgrades, recovery, device performance, data provenance, accessibility and asset permissions. |
| v0.1.0 | Release the local editor only after the checks and owner approval for main. |

Split stages into small reviewed changes. Start persistence fixtures alongside editor state work. Apply accessibility and translation conventions from the first component. No milestone triggers publication automatically.
