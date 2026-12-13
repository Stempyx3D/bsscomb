# Hive engine contract

## Matching

Use integer coordinates. For columns A through E indexed 0 through 4 and rows 1 through 10, set x to the column index and y to 2 × row + (column index mod 2). Thus A1 is (0,2), B1 is (1,3) and B2 is (1,5). Serialize by descending row and ascending column.

Normalize each catalog variant to offsets from one occupied anchor. Translate the anchor to each valid slot. Reject off-board cells and compare every required bee. Preserve orientation unless another catalog entry explicitly supplies a transformation. Deduplicate by variant ID and sorted occupied slots. Report matched placements separately from distinct combo names. Keep overlap as geometry until a verified stacking rule exists.

For one recipe, sum the positive deficits between required and owned counts by species. Two Music required and one available gives a deficit of one. Zero deficit is a roster check only. Locks, shape and competing goals can still prevent a solution.

The legacy drawing uses downward y. Convert with y = 21 − legacyY, negating relative vertical offsets exactly once. For index i, column = i mod 5 and row = 10 − floor(i / 5). A10, B10 and E1 map to (0,20), (1,21) and (4,2).

## Activation and constraints

Keep raw matches for diagnostics. Apply gifted and mutation requirements per instance. Unknown requirements stay unverified. An unmet prerequisite is shown separately from missing species. A selected placement cannot consume a cell already used by another active combo. Count Courage at most once per hive even when two disjoint shapes match. Keep selection deterministic across reload and export. These are editor policies pending live verification.

Show separate gifted hive bonuses and active combo effects. Never sum duplicate effects without a supported rule. Preserve locked instances during moves and exclude them from reuse. Reject out-of-bounds and locked destinations before committing any changes.

## Regression cases

Test repeated species with different traits, mirrored layouts, two disjoint Courage patterns, competing shapes, a missing required mutation, a gifted prerequisite, locked reuse and cancellation. Compare raw matches to the M1 fixtures independently of active counts.
