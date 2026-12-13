# Placement and optimization

> Historical proposal outside the current product. See the [local editor decision](decisions/2026-12-13-local-editor.md).

M7 ships local rearrangement only. M9 adds generation and approved substitutions. M10 supplies real profile budgets. Use the [engine contract](HIVE_ENGINE.md) for coordinates and replay validation.

## Input and result

Bind each job to a draft revision, catalog digest, roster, available cells, mode, player facts, lock set, goal priorities, allowed replacements, objectives, seed, result limit and time budget. Distinguish geometric goals from active-bonus goals. Unknown activation cannot certify the latter.

Return candidates with layouts, identity-preserving move sequences, replacements, cost assumptions, achieved and lost goals, warnings and proof status. Distinguish proven optimal, valid incumbent, proven infeasible, unknown at timeout and canceled. A heuristic failure never proves impossibility. Report time, seed and engine version for reproduction.

## Ranking

Required and Forbidden constrain legality. High, Medium and Low use ordered preferences. Ignore has no weight. Avoid penalizes a hit. Reject contradictory hard goals explicitly. After legality and hard goals, default minimal-change ordering is fewer replacements, fewer lost high-priority combos, greater optional value, fewer moves and lower expected resource cost. Break ties reproducibly by IDs. Preserve the roster exactly in rearrange-only mode.

Offer combination hunter, maximum distinct coverage, efficiency, budget, generation and custom presets alongside rearrangement and minimal changes. Let players reorder soft objectives. Normalize weights with explicit units. Exclude unknown scores and disclose omissions. Never convert expected Royal Jelly, honey, treats, tickets, eggs or berry use into guaranteed costs. Respect hard spending limits during any modeled sequence.

## Execution

Precompute placements and reject conflicts early. Branch on the tightest remaining goal, prune by feasible inventory and optimistic score bounds. Count compatible overlaps once. Preserve required duplicates. Prefer candidates with different placements or costs over equivalent permutations of interchangeable bees. Compare with exhaustive small cases before trusting pruning.

Stream incumbents from a worker. Offer quick 1–3 s, balanced 5–15 s, thorough 30–60 s, deep up to 5 min and custom budgets. Check cancellation between batches. Reject messages from stale jobs. If needed terminate and recreate the worker. A server job requires explicit consent.

Preview the outgoing IDs, alternatives and losses. Rejecting any edit reruns search with new constraints. Verify replay and final facts independently, snapshot and apply as one undoable action. Label planner swaps separately from verified game actions.
