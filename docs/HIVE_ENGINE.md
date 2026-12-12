# Hive engine contract

## Matching

Use integer coordinates. For columns A through E indexed 0 through 4 and rows 1 through 10, set x to the column index and y to 2 × row + (column index mod 2). Thus A1 is (0,2), B1 is (1,3) and B2 is (1,5). Serialize by descending row and ascending column.

Normalize each catalog variant to offsets from one occupied anchor. Translate the anchor to each valid slot. Reject off-board cells and compare every required bee. Preserve orientation unless another catalog entry explicitly supplies a transformation. Deduplicate by variant ID and sorted occupied slots. Report matched placements separately from distinct combo names. Keep overlap as geometry until a verified stacking rule exists.

For one recipe, sum the positive deficits between required and owned counts by species. Two Music required and one available gives a deficit of one. Zero deficit is a roster check only. Locks, shape and competing goals can still prevent a solution.

The legacy drawing uses downward y. Convert with y = 21 − legacyY, negating relative vertical offsets exactly once. For index i, column = i mod 5 and row = 10 − floor(i / 5). A10, B10 and E1 map to (0,20), (1,21) and (4,2).

## Activation and constraints

Keep geometry, activation and planning feasibility separate. A hit is Active only when all verified conditions hold. Show Conditional for a known unmet prerequisite and Unverified for missing evidence or unknown player data. A non-hit can be Rearrangeable after a witness layout, Missing bees with explicit counts, or Infeasible after proof. A timed-out search remains undecided. List conflicting requirements. Never sum overlaps, duplicate bonuses or caps without a verified rule.

Position locks fix a slot, replacement locks preserve identity through moves, attribute locks preserve configured values and full locks combine all three. Show the specific lock blocking an action. A position lock alone permits a separately authorized replacement in place, with inherited slot constraints. Never allow a replacement to discard a locked attribute silently. Standard rejects illegal event duplicates. Sandbox flags exceptions and retains its mode on export.

See [search policy](SOLVER.md) and [catalog](GAME_DATA.md).

## Search contract

Inputs include the draft revision, roster with stable bee IDs, available slots, locks, required counts, combo goals and approved substitutions. A fully locked slot preserves its exact bee and attributes. Preserve empty slot count for rearrangement.

1. Generate legal placements per goal. For a named goal, allow any of its recorded variants unless the player selected one.
2. Search the most constrained goal first. Intersect assignments by slot. Shared slots must agree on species and count once toward inventory. Enforce event uniqueness and pinned identities.
3. First search with the original roster. If needed, report candidate deficits and ask the player which bee IDs may be replaced. Never silently relax a lock or remove a required bee.
4. Minimize replacements, then swaps. Show the actual swap sequence. Use a stable tie break. Claim optimality only with a proof. Distinguish timeout, cancellation, infeasibility and a valid candidate with unknown optimality.
5. Replay the proposed moves and run the matcher again. Reject mismatches and stale revisions. Preview changes, gained and lost matches, then apply as one undoable action on confirmation.

## Regression cases

Run [starter fixtures](DEVELOPMENT.md), corner clipping, odd and even column shifts, duplicate species with different attributes, competing locks, compatible and conflicting overlaps, repeated variants and an exhausted time budget. A failed or canceled search must leave every saved build intact.
