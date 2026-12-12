# bsscomb development plan

bsscomb helps Bee Swarm Simulator players plan hives, compare combinations and understand the tradeoffs of changing bees.

## Getting started

Use Node.js 24.12.0 from `.node-version`. Its bundled Corepack reads the pnpm 10.33.0 pin from package.json. Run these commands from the repository root. In Windows PowerShell use `corepack.cmd` if script execution is restricted.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the Vite URL. Press Tab to focus the help question and Enter to toggle the answer. Stop the server with Ctrl+C. The shell needs no accounts, environment variables or network services.

## Verification

```sh
corepack pnpm exec playwright install chromium --only-shell
corepack pnpm format:check
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm test:smoke
```

On Linux runners add `--with-deps` to the browser installation. Repeat installation after Playwright upgrades if the executable is missing. If the frozen install fails, verify the Node and pnpm pins and that both manifests match the committed lockfile. Run the build again after edits. Smoke tests serve `apps/web/dist` on loopback port 4173 and require the port to be free. Find screenshots under `test-results/`.

## Archived prototype

Open [Honeycomb Night](../materials/Honeycomb-Night.html) locally in a browser. The standalone prototype needs no installation. Use **Builds** to switch presets and **Import** to load a JSON file. Download a library backup before switching browser profiles or moving files.

For a new checkout, run `git clone -b dev https://github.com/Stempyx3D/bsscomb.git`. Create topic branches from `dev` and return them to `dev` by pull request. Promote stable releases from `dev` to `main` after review, test and build checks, a browser smoke test, and a save compatibility check.

## Implementation order

Start with [M0](M0.md) on feature/project-bootstrap. After merge, create feature/hive-core from updated dev for M1. Preserve the archive. Implement typed data and import boundaries before the editor and full matcher. Use [release gates](ROADMAP.md) for the sequence.

## Regression checks for the archived data

- Load 46 species, 50 slots and 125 pattern entries. Distinct geometries may have the same display name. Give them distinct IDs.
- Array order is A10 through E10, then A9 through E9, down to A1 through E1. B and D are higher by half a row. Match the recorded orientation. Do not silently rotate or mirror patterns.
- Blue hive has 19 Buoyant, 9 Tadpole and 4 Music. Expect 4 matched patterns, another 6 with sufficient inventory considered individually before locks and 15 requiring a single additional bee. Verify duplicate requirements as multisets.
- The five starters in order have 4, 4, 5, 6 and 0 matches. The six-combo preset includes Battle Momentum, Blue Team Go!, Emboldening Song, Hyper Pop, The Infants and Unexpected Surprise.
- Round-trip version 1 JSON with the original case-sensitive species codes and hyphen for empty slots. Import version 2 library backups with draft and builds. Handle repeated imports, an unknown species, duplicate event bees, storage denial and malformed JSON without losing data.
- These are snapshot tests. Verify new live-game rules separately and record evidence before updating fixtures.

## Delivery

Local runs use fixtures. PR previews isolate untrusted changes. The shared development deployment tracks dev. Production follows explicitly approved releases from main. Use separate runtime secrets and databases. Tie deployments to commits and catalog versions. Retain the previous deployable build and data recovery point. Never reuse production credentials for preview tests.

Each PR describes scope, commands and results, skipped checks, visual evidence when appropriate and recovery implications. Link milestone evidence in [the roadmap](ROADMAP.md). Follow [agent rules](../AGENTS.md).
