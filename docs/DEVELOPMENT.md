# bsscomb development plan

bsscomb helps Bee Swarm Simulator players plan hives, compare combinations and understand the tradeoffs of changing bees.

## Getting started

Open [Honeycomb Night](../materials/Honeycomb-Night.html) locally in a browser. The standalone prototype needs no installation. Use **Builds** to switch presets and **Import** to load a JSON file. Download a library backup before switching browser profiles or moving files. The repository has no application build commands yet.

For a new checkout, run `git clone -b dev https://github.com/Stempyx3D/bsscomb.git`. Create topic branches from `dev` and return them to `dev` by pull request. Promote stable releases from `dev` to `main` after review, test and build checks, a browser smoke test, and a save compatibility check.

## First Codex task

Start on `feature/hive-core`. Extract the versioned catalog, slot geometry, recipe matching and import validation into a typed, UI-independent TypeScript module. Add automated tests and document how to run them. Keep the prototype intact. Leave paid services and AI out of this milestone.

### Regression checks for the archived data

- Load 46 species, 50 slots and 125 pattern entries. Distinct geometries may have the same display name. Give them distinct IDs.
- Array order is A10 through E10, then A9 through E9, down to A1 through E1. B and D are higher by half a row. Match the recorded orientation. Do not silently rotate or mirror patterns.
- Blue hive has 19 Buoyant, 9 Tadpole and 4 Music. Expect 4 matched patterns, another 6 accessible by rearrangement alone and 15 requiring a single additional bee. Verify duplicate requirements as multisets.
- The five starters in order have 4, 4, 5, 6 and 0 matches. The six-combo preset includes Battle Momentum, Blue Team Go!, Emboldening Song, Hyper Pop, The Infants and Unexpected Surprise.
- Round-trip version 1 JSON with the original case-sensitive species codes and hyphen for empty slots. Import version 2 library backups with draft and builds. Handle repeated imports, an unknown species, duplicate event bees, storage denial and malformed JSON without losing data.
- These are snapshot tests. Verify new live-game rules separately and record evidence before updating fixtures.

## Subsequent milestones

1. Migrate the dark editor, hex faces, swap controls, preview, undo, named saves and exports. React and TypeScript with IndexedDB are proposed. Verify laptop and narrow layouts, reload and backup recovery.
2. Add optional player context for levels, gifted status, mutations, equipment, SSA, playstyle, bee count limits and locked slots. Ask when progression or color is uncertain. A missing field means unknown.
3. Implement a deterministic optimizer. Respect locked bees and required combinations, minimize user-approved replacements, then minimize swaps. Return infeasibility reasons and alternatives. Evaluate a local solver before adding a service. Python with OR-Tools is one candidate.
4. Curate dated, sourced progression guides and common mixed, blue, red, white and specialized hive templates. Distinguish observed mechanics from community suggestions and explain uncertainty.
5. Add an optional assistant. Keep the provider replaceable. If using hosted models, keep credentials server-side and validate structured requests and results. The base editor and rules must remain usable offline.

### Assistant modes

| Mode | Inputs | Expected result |
| --- | --- | --- |
| Advisor | Current hive, progression, gear and goal | Prioritized recommendations with tradeoffs and missing information |
| Generator | Color, level, slot count, required bees and combos | Feasible compositions with differences and constraints checked |
| Rearranger | Current roster, required patterns and locks | Try moves first. If replacements are necessary, let the player choose which bees can go. |

Always preview the resulting layout, changes, gained and lost combinations. Apply only after confirmation. Never rely on a language model to establish legality, stacking or honey gains.
