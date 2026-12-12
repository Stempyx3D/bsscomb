# Working on bsscomb

## Branches

- Use `dev` for integration and as the base for new work. Check the current branch and working tree before editing.
- For independent changes, branch from an up-to-date `dev` using `feature/<topic>`, `fix/<topic>` or `docs/<topic>`. Target `dev` in pull requests.
- Reserve `main` for tested releases promoted from `dev`. Do not push routine work to `main`. GitHub may suggest it as the default PR target.
- Keep unrelated changes intact. Never store API keys, personal exports or local databases in Git.

## Project context

Read [the development plan](docs/DEVELOPMENT.md) before starting a milestone. The HTML file in `materials/` is a frozen reference for the migration. Build new application code outside that folder.

## Engineering checks

- Preserve existing JSON imports. Make migrations reversible and reject invalid files before changing the active draft.
- Keep hive rules independent from rendering and AI providers. Validate every proposed arrangement with the same deterministic matcher used by the editor.
- For placement changes, test count preservation, coordinates, duplicates, event uniqueness, overlap and impossible constraints. Show replacements before applying them.
- Keep the planner usable without credentials or network access. Send only the required data to optional external providers after user opt-in.
- Run relevant tests and build checks. Report commands, results, remaining risks and any checks you could not run. Update docs when adding commands or changing behavior.
