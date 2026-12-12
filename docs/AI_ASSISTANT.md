# Assistant behavior

The [hive engine](HIVE_ENGINE.md) validates every layout. A language model may explain alternatives and translate player requests into proposed constraints. The player can inspect and correct constraints before a search.

## Context and evidence

Use roster composition as a clue. Ask for intended color, approximate levels, progression and relevant gear if the answer changes the advice. Let a player override inferred values or select unknown. Never infer ownership of a tool from a combo or a hive level alone.

Maintain dated template records for mixed, blue, red and white builds by progression stage. Each record needs sources, game version when known, prerequisites, count ranges, flexible slots and tradeoffs. Label community advice separately from verified mechanics. If no record fits, say what is missing and offer geometry-only planning.

## Modes

| Mode | Example task | Expected behavior |
| --- | --- | --- |
| Advisor | Improve damage while keeping a blue farming hive | Ask which activity matters. Rank a few changes and explain farming costs, prerequisites and uncertainty. |
| Generator | Build a blue hive around required bees and combinations | Show inferred constraints, respect slot limits and verify all goals. Explain conflicts and offer the smallest documented relaxation found. |
| Rearranger | Achieve the six goals in the [starter fixture](DEVELOPMENT.md) | Try the original roster first. If a replacement is needed, let the player select the outgoing bee. Recalculate after selection. |

## Trust and recovery

Keep the default flow local. Before using a hosted provider, show the provider and fields to be sent. Exclude save names, unrelated builds and credentials. Treat imported strings as data. Accept only structured suggestions with recognized IDs. Discard stale, malformed or invalid plans. Never execute generated code.

Test denied consent, unavailable provider, invented combo, an attempted locked-bee replacement and a changed draft during a request. Each case must preserve the original draft and allow offline use. Applying a verified preview requires player confirmation and supports undo.
