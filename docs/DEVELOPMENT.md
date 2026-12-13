# bsscomb development plan

bsscomb helps Bee Swarm Simulator players plan hives, compare combinations and understand the tradeoffs of changing bees.

## Getting started

Use Node.js 24.12.0 from `.node-version`. Its bundled Corepack reads the pnpm 10.33.0 pin from package.json. Run these commands from the repository root. In Windows PowerShell use `corepack.cmd` if script execution is restricted.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the Vite URL. Press Tab to focus the help question and Enter to toggle the answer. Stop the server with Ctrl+C. The shell needs no accounts, environment variables or network services.

## Workspace

Open the repository root in VS Code. Install the recommended extensions and choose **Use Workspace Version** if prompted for TypeScript. The repository points at the pinned local SDK. An explicit save formats JS and TS (including JSX and TSX) with Prettier and applies ESLint fixes. JSON, JSONC, CSS, HTML and YAML get formatting without lint fixes. Markdown preserves intentional trailing spaces. Treat existing snapshots as read-only.

Git checks out text as LF, including the archived HTML, and preserves binary screenshots. Prettier keeps existing line endings to avoid rewriting older Windows working trees. Existing checkouts can retain CRLF until files are checked out again. For byte-level archive verification use a fresh checkout or hash the committed blob. Never reset local work to fix line endings. Keep personal Codex configuration and other local editor files out of commits.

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

## Design and archived prototype

Review [Alpha 0.13](milestones/M2.md) locally. Keep new versions separate from the M1 data source.

Open [Honeycomb Night](../materials/Honeycomb-Night.html) locally in a browser. The standalone prototype needs no installation. Use **Builds** to switch presets and **Import** to load a JSON file. Download a library backup before switching browser profiles or moving files.

For a new checkout, run `git clone -b dev https://github.com/Stempyx3D/bsscomb.git`. Create topic branches from `dev` and return them to `dev` by pull request. Promote stable releases from `dev` to `main` after review, test and build checks, a browser smoke test, and a save compatibility check.

## Implementation order

Check [progress](PROGRESS.md) and the current dev tip. [M0](milestones/M0.md) shipped in PR #4. [M1](milestones/M1.md) introduces the archive catalog and import previews. Use [release gates](ROADMAP.md) for the sequence.

Run `corepack pnpm catalog` from the root to regenerate the three tracked data files from the frozen archive. Review the diff before committing. Run `node scripts/catalog.mjs --check` for read-only verification. The regular test command runs that comparison, Vitest and V8 coverage with a 95% line minimum per package source file. See `coverage/coverage-summary.json` for individual results.

## Regression checks for the archived data

- Load 46 species, 50 slots and 125 pattern entries. Distinct geometries may have the same display name. Give them distinct IDs.
- Array order is A10 through E10, then A9 through E9, down to A1 through E1. B and D are higher by half a row. Match the recorded orientation. Do not silently rotate or mirror patterns.
- Blue hive has 19 Buoyant, 9 Tadpole and 4 Music. Expect 4 matched patterns, another 6 with sufficient inventory considered individually before locks and 15 requiring a single additional bee. Verify duplicate requirements as multisets.
- The five starters in order have 4, 4, 5, 6 and 0 matches. The six-combo preset includes Battle Momentum, Blue Team Go!, Emboldening Song, Hyper Pop, The Infants and Unexpected Surprise.
- Round-trip version 1 JSON with the original case-sensitive species codes and hyphen for empty slots. Import version 2 library backups with draft and builds. Handle repeated imports, an unknown species, duplicate event bees, storage denial and malformed JSON without losing data.
- These are snapshot tests. Verify new live-game rules separately and record evidence before updating fixtures.

## Independent review

1. The implementer opens a PR to dev and supplies the base and head SHAs, changed paths, local results, limitations and relevant screenshots. Use the [PR checklist](../.github/pull_request_template.md) manually if GitHub does not prefill it.
2. A separate reviewer starts with a fresh context. Read AGENTS.md, the relevant decisions and acceptance criteria. Check the actual diff against the current base before reading the implementation summary. Inspect changed behavior, boundary cases, data loss, credentials, accessibility and test gaps as relevant. Reproduce the highest-risk behavior independently. For workspace changes verify a clean checkout, extension IDs, ignored files, line endings and the archive digest.
3. Record the reviewed base and head, checks performed, findings with file locations, untested risks and a verdict in the PR or linked handoff. Use a comment if the same GitHub account authored the change. Do not self-approve or invent independent evidence. Return defects to the implementer for fixes and regression tests where practical.
4. The coordinator verifies the current head, effective base diff, review threads, comments and Verify / web results. Rerun review after a new head or changed base diff. Wait for missing or pending checks. Only squash into dev once the review is clear and all applicable checks pass. Stop on conflicts or missing permissions. Never bypass protections. Verify the merge SHA on dev. A release into main always needs explicit owner confirmation.

## Delivery

Local runs use fixtures. PR previews isolate untrusted changes. The shared development deployment tracks dev. Production follows explicitly approved releases from main. Keep preview storage isolated by origin. Retain the previous static build and a recovery path for saved data.

Each PR describes scope, commands and results, skipped checks, visual evidence when appropriate and recovery implications. Link milestone evidence in [the roadmap](ROADMAP.md). Follow [agent rules](../AGENTS.md).
