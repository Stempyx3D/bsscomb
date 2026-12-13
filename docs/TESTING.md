# Verification plan

## PR checks

Use pnpm with a pinned lockfile on a clean runner. Check formatting, ESLint, strict TypeScript, Vitest, integration tests, validated game data, production build and relevant Playwright smoke tests as each component becomes available. Run for PRs to dev and main. Report missing suites as pending scope, never as passing tests. Keep check names stable. Only the owner may authorize changes to required checks.

| Module | Target line coverage |
|---|---|
| Core and matcher | 95% each |
| Local persistence and migrations | 90% |
| UI components | 75% |

Measure separately once implemented. Use Storybook to exercise loading, empty, dense, offline and error states. Coverage does not replace assertions.

## Regression strategy

Use [archived fixtures](DEVELOPMENT.md), boundary placements, odd columns, shared slots, disabled cells, event uniqueness, same-species identity swaps and unknown conditions. Use fast-check for thousands of seeded boards in scheduled runs. Keep minimized failures. Compare raw matches and resolved bonuses separately. Run the [M2 walkthrough](milestones/M2.md), malformed import, quota failure and backup round-trip cases.

Before release run desktop and mobile end-to-end tests, install, offline restart, recovery after interrupted updates, migrations, comparison, keyboard navigation, release summaries and local recovery. Review security, data provenance and asset rights. Attach results, failures, owner sign-off and rollback plan to the release PR.

## Measurement

| Operation | Initial target |
|---|---|
| Desktop / mobile interaction | 60 / 30–60 FPS |
| Placement feedback and combo recalculation | Each under 50 ms |
| Cached tab switch | Under 100 ms |
| Local save | Under 200 ms |
| Cached startup | Under 1 s |
| Cancel response | Under 250 ms |

Before enforcing numbers record phone and laptop models, OS, browser, build, power state, warmup and fixture. Use repeat runs and report median and p95 for latency, dropped frames for interaction. Measure actual devices separately from viewport emulation.
