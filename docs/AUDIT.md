# Planning audit · December 12, 2026

> Historical record. The [local editor decision](decisions/2026-12-13-local-editor.md) overrides conflicting recommendations.

Scope is the confirmed requirements, archived HTML and intended architecture. This is a desk review with an independent fixture calculation. No production application, device benchmark, live game verification or provider approval is claimed.

## Reconciled design issues

| Finding | Resolution | Verify |
|---|---|---|
| Old plan started at hive-core | Bootstrap in M0, then extract core in M1 | Fresh checkout and CI |
| Earlier PRD deferred all search | Ship strict rearrangement in M7. Defer replacements to M9. | MVP runs without a provider |
| Legacy SVG coordinates point down | Convert once to upward coordinates as in [matcher](HIVE_ENGINE.md) | Anchor B10 and test opposite vertical order |
| Species counts alone lose mutations | Track distinct IDs and independent locks | Swap two Music instances with different rolls |
| Inventory was confused with feasibility | Count deficits separately from placement witnesses and verified activation | Test impossible locks, timeout and unknown gear |
| Legacy inputs exceed the two documented exports | Preserve alias, grid, sparse map and backup adapters in [records](DATA_MODEL.md) | Invalid batch leaves library unchanged |
| Sync could overwrite offline drafts | Compare base revisions, deduplicate retries and preserve both sides | Replay lost acknowledgement after competing writes |
| Hosting budgets conflict with deep search | Browser worker first. Benchmark before adding WASM or remote service. | Measure cancellation and search quality |
| AI and cloud dependencies conflict with guest access | No service imports in core. Keep local features functional with network disabled. | Offline reopen after installation |

## Archive evidence

Against the [prototype digest](../materials/README.md), a separate Python calculation read the shape triples as data, reversed vertical offsets, rebuilt each starter roster and translated patterns from each occupied anchor. It reproduced 46 codes, 125 entries and starter match counts 4, 4, 5, 6, 0. The blue starter has 6 unmatched zero-deficit patterns and 15 with deficit one. The six requested names matched the fixture. These counts concern the snapshot. Preserve them as automated fixtures in M1 and M4.

## Remaining gates

- At the time of this audit, scaffolding was ready to start and application CI was pending. [M0 verification](milestones/M0.md) now covers the shell and PR checks. See [current progress](PROGRESS.md) for the next task. Changing rulesets needs separate approval.
- M1 and M8 must verify game data and permission to publish assets. Avoid new distribution of unverified assets. Owner selects the M2 prototype before production UI.
- Before enforcing performance budgets, baseline actual devices. Treat solver optimality and numerical honey projections as unproven without evidence.
- Before accounts or AI, review SMTP delivery, audience eligibility, privacy, isolation, retention, licensing, quotas and actual cost. Zero recurring spend is a target. Keep services disabled when gates fail.
- Personal keys and profile information must stay outside public bundles and synced credentials. Review sharing abuse controls before public listings. No production or security changes are authorized by this audit.
