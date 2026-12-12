# Hive planner requirements

Draft for review. Start with the [development plan](DEVELOPMENT.md) for milestones and regression data. The [prototype](../materials/Honeycomb-Night.html) preserves the previous editor. The sections below describe intended behavior.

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

## Follow-up releases

1. Add the [placement solver](HIVE_ENGINE.md) with pinned slots, required bees, a replacement budget and preview. Test the six-combo fixture before introducing AI.
2. Add the [assistant](AI_ASSISTANT.md) with player context and optional online explanations. A player can decline online processing and still calculate layouts.

## Boundaries and decisions

The planner never changes a Roblox account. A geometric match alone does not prove a live bonus or stacking. Cloud sync, accounts and automatic gameplay are outside this release. Before distribution, review asset permissions. Before implementation, review the [proposed architecture](ARCHITECTURE.md) and agree on the initial catalog revision.
