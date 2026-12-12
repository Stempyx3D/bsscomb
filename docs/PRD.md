# Hive planner requirements

Approved scope under [Q1–Q106](DECISIONS.md). Start with the [development plan](DEVELOPMENT.md) for milestones and regression data. The [prototype](../materials/Honeycomb-Night.html) preserves the previous editor. The sections below describe intended behavior.

## First usable release

A player can recreate a hive, see which patterns match and compare a new layout without losing the original. No account or AI key is required.

| Task | Acceptance test |
| --- | --- |
| Edit | Add, move, swap and remove bees on a staggered 50-slot board. Undo a swap and verify both original slots. Support click or tap selection alongside drag and keyboard controls. |
| Inspect | In the dark theme, faces fill hexes. Select a combo to trace its exact slots and list missing bees. Overlapping outlines remain individually selectable. Use text in addition to color. |
| Compare | Duplicate a named build, edit the copy and show gains, losses and roster changes. Cancel leaves the source untouched. |
| Save | Reload in the same browser profile and recover draft and named builds. If storage fails, keep the working layout, show an unsaved warning and offer export. |
| Import | Preview a v1 hive or v2 library before applying. Resolve name collisions explicitly. Invalid input leaves draft and library unchanged. Export, clear a test profile and restore the backup. |

Verify the controls at 360 and 1366 CSS pixels wide. No dialog may hide its confirmation controls or require horizontal page scrolling. After initial loading, verify the editor and matcher with networking disabled.

The v0.1 acceptance run also requires multiple tabs, Standard and Sandbox, optional level, gifted status, mutation and lock controls, local roster-preserving search, step previews, snapshots, named versions, PNG and SVG export and installable offline reopen. Verify comparison of changed attributes, positions, species counts and supported bonuses. Unknown bonuses stay unknown. Use English strings behind translation keys. No account prompt may block this path.

Accept mixed, blue, red, white, attack, puffshroom, support and custom builds. A new guest can edit an empty hive immediately. Use a guest profile locally until multi-profile controls arrive. Detailed equipment and inventory editors arrive in M10. See [milestone gates](ROADMAP.md).

## Follow-up releases

1. Extend the [placement solver](SOLVER.md) with approved replacements, priorities and resource budgets. Test the six-combo fixture before introducing AI.
2. Add the [assistant](AI_ASSISTANT.md) with player context and optional online explanations. A player can decline online processing and still calculate layouts.

## Boundaries and decisions

The planner never changes a Roblox account. A geometric match alone does not prove a live bonus or stacking. Cloud sync, accounts and automatic gameplay are outside this release. Before distribution, review asset permissions. Before implementation, review the [proposed architecture](ARCHITECTURE.md) and agree on the initial catalog revision.
