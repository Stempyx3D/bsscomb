# Local editor architecture

The production target is a static React and TypeScript application built by Vite in the existing pnpm workspace. The current readiness screen and M1 packages are the starting point. Use [Alpha 0.13](milestones/M2.md) for interaction and visual review. Keep its inline scripts and embedded assets outside the app bundle.

## Boundaries

- The UI translates pointer, keyboard and touch input into the same commands. Render an accessible SVG board and derive export graphics from the same scene. Keep hover, pan and unfinished placement previews separate from committed data.
- The deterministic core validates commands against a versioned catalog, preserves instance IDs and locks, and derives matches and bonuses. It has no React, storage or network dependency.
- Editor state groups each committed operation into one reversible history entry. Recompute derived selectors from the committed state. Keep batches atomic and cancel previews without a write.
- A browser adapter stores versioned records using Dexie and IndexedDB. The prototype uses localStorage. Its private keys are not a production migration contract. Move builds between them via validated files.
- Bundle English and Ukrainian release notes with the app. Cache versioned static assets for offline restart. Keep the last working version available until an upgrade is ready. Flush pending edits and checkpoint data before migration or reload.

## Deployment

Serve static files over HTTPS. No sign-in, application server, remote database, provider secrets or player telemetry are required. Use separate origins for previews and releases. A different origin cannot read an existing workspace. Offer file export before a site move.
