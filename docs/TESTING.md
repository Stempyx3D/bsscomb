# Verification plan

## PR checks

Use pnpm with a pinned lockfile on a clean runner. Check formatting, ESLint, strict TypeScript, Vitest, integration tests, validated game data, production build and relevant Playwright smoke tests as each component becomes available. Run for PRs to dev and main. Report missing suites as pending scope, never as passing tests. Keep check names stable. Only the owner may authorize changes to required checks.

| Module | Target line coverage |
|---|---|
| Core and matcher | 95% each |
| Solver | 90% |
| Import and export | 95% |
| Storage, migrations and sync | 90% each |
| Backend | 85% |
| UI components | 75% |

Measure separately once implemented. Use Storybook to exercise loading, empty, dense, offline and error states. Coverage does not replace assertions.

## Regression strategy

Use [archived fixtures](DEVELOPMENT.md), boundary placements, odd columns, shared slots, disabled cells, event uniqueness, same-species identity swaps and unknown conditions. Use fast-check for thousands of seeded boards in scheduled runs. Keep minimized failures. Use an independent small-board enumerator and replay checker. Compare against CP-SAT when available. Exercise exhausted budgets separately from proofs. Run scheduled dependency, knowledge integrity and performance checks.

Before release run desktop and mobile end-to-end tests, install, offline restart, recovery after interrupted updates, migrations, comparison, keyboard navigation, sign-out and sync when present. Review security, data provenance and asset rights. Attach results, failures, owner sign-off and rollback plan to the release PR.

## Measurement

| Operation | Initial target |
|---|---|
| Desktop / mobile interaction | 60 / 30–60 FPS |
| Placement feedback and combo recalculation | Each under 50 ms |
| Cached tab switch | Under 100 ms |
| Local save | Under 200 ms |
| Cached startup | Under 1 s |
| Cancel response | Under 250 ms |
| Quick / balanced search | 1–3 / 5–15 s budget |

Before enforcing numbers record phone and laptop models, OS, browser, build, power state, warmup and fixture. Use repeat runs and report median and p95 for latency, dropped frames for interaction and candidate quality at each search deadline. Measure actual devices separately from viewport emulation. A search budget is not a guarantee of optimality.
