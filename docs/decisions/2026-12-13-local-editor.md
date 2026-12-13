# December 13, 2026 — Local editor and Alpha 0.13

The owner selected the [standalone design](../milestones/M2.md) as the implementation reference. Keep the existing repository, M0 workspace and M1 domain code. Keep pnpm and the existing toolchain. Preserve the archive as a regression fixture.

Players open the editor directly, keep work in their browser and exchange files themselves. The basic workflow must remain usable without registration, a remote database, an AI provider or a solver. Static hosting serves the app and release notes. No player data needs to leave the device.

## Effect on the original decisions

- U1–U3 retain the responsive board, manual editing, stable identities and evidence requirements. Alpha 0.13 governs interactions, including English and Ukrainian. Separate raw pattern matches from active combos.
- U4–U5 and service-dependent parts of U6–U7 are retired from the delivery plan. Remove automatic optimization, assistant features, remote profiles, cloud recovery, sync and public sharing from acceptance criteria. File export and an explicit OS share action remain available.
- U6–U7 retain validated imports, local recovery, IndexedDB, React, TypeScript, Vite and SVG. Add a dependency only with a feature that needs it.
- U8 retains reviewed PRs to dev, explicit main approval and release checks. The [revised gates](../ROADMAP.md) replace the old M7 solver gate and retire M9–M16. Reintroducing any of that scope requires a new decision.

Design versions, application versions, file schemas and game-data revisions evolve independently. A design snapshot does not change a saved file or verify game mechanics.
