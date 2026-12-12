# Working on bsscomb

Read [docs](docs/README.md), the [roadmap](docs/ROADMAP.md), [audit](docs/AUDIT.md) and relevant [decisions](docs/DECISIONS.md). Begin implementation with [M0](docs/M0.md). Planning documents describe target behavior. Check what actually exists before running commands.

## Authorized workflow

- Check status, branch, upstream and local instructions. Preserve unrelated work. Start from updated dev on a focused feature/, fix/, docs/, refactor/ or test/ branch. Never push directly to protected branches.
- Within assigned scope, implement, install necessary project dependencies, test, correct issues, update documentation, commit, push and open a PR targeting dev. Review the actual diff, base, head SHA, comments and checks.
- Squash-merge into dev only under the owner's applicable authorization after all applicable checks pass, no unresolved issues remain and GitHub permits the merge. Recheck if the head changes. No CI on a docs-only change calls for manual verification. Missing applicable implementation checks are a blocker. Report the PR and verified resulting commit.
- Never merge into main without explicit owner confirmation for that release. Never bypass branch protection. Obtain permission before changing security settings, spending money or performing destructive production operations. Discuss changes to confirmed architecture first. These instructions grant no credentials or extra permissions.

## Engineering rules

Keep materials/ frozen. Keep the deterministic core independent of UI, services and AI. Validate imports and solver results before mutating drafts. Preserve roster identities, locks and JSON compatibility. Snapshot before migrations and optimization. External processing needs opt-in. Never commit credentials, private exports or databases.

Test relevant behavior and [budgets](docs/TESTING.md). Document new commands, assumptions and migration paths. Report results, skipped checks and remaining risks. Do not claim live mechanics, asset clearance or completed milestones without evidence.
