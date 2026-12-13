# Working on bsscomb

Read [docs](docs/README.md), the [roadmap](docs/ROADMAP.md), [audit](docs/AUDIT.md) and relevant [decisions](docs/DECISIONS.md). Read [the handoff](docs/PROGRESS.md) before choosing a task and verify it against GitHub. The [local editor decision](docs/decisions/2026-12-13-local-editor.md) supersedes conflicting planning documents. Planning documents describe target behavior. Check what actually exists before running commands.

## Authorized workflow

- Check status, branch, upstream and local instructions. Preserve unrelated work. Start from updated dev on a focused feature/, fix/, docs/, refactor/ or test/ branch. Never push directly to protected branches.
- Within assigned scope, implement, install necessary project dependencies, test, correct issues, update documentation, commit, push and open a PR targeting dev. Review the actual diff, base, head SHA, comments and checks.
- The implementing Codex session uses Git and GitHub CLI, never the desktop or interactive browser for GitHub operations. Headless Playwright tests are allowed. If authentication or writes fail, preserve work and report the blocker. Do not change permissions.
- Hand off the PR number, base, exact head SHA, checks and remaining risks. The implementing session stops before merging. A separate reviewer uses the [review procedure](docs/DEVELOPMENT.md#independent-review) in a fresh context. Record evidence even when there are no findings.
- Only the designated coordinator may squash-merge into dev under the owner's authorization. Require independent review of the current diff, successful applicable checks including Verify / web, no unresolved issues or conversations and GitHub eligibility. Missing checks block the merge. Recheck after changes and report the verified resulting commit. GitHub approval counts do not replace this review.
- Update [progress](docs/PROGRESS.md) alongside milestone work. Preserve history and link evidence. Never mark unmerged work complete.
- Never merge into main without explicit owner confirmation for that release. Never bypass branch protection. Obtain permission before changing security settings, spending money or performing destructive production operations. Discuss changes to confirmed architecture first. These instructions grant no credentials or extra permissions.

## Engineering rules

Preserve existing design snapshots and the original archive byte for byte. Add owner-approved designs in new version folders. Keep the deterministic core independent of UI and storage. Validate imports before mutating drafts. Preserve identities, locks and JSON compatibility. Checkpoint before migrations. Keep player data local. Never commit credentials, private saves or databases.

Test relevant behavior and [budgets](docs/TESTING.md). Document new commands, assumptions and migration paths. Report results, skipped checks and remaining risks. Do not claim live mechanics, asset clearance or completed milestones without evidence.
