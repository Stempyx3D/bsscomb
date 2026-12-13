# Local editor architecture

The production target is a static React and TypeScript application built by Vite in the existing pnpm workspace. The private preview uses the approved [Alpha 0.13](milestones/M2.md) layout, extracted styles, a JavaScript interaction module and a separate face asset chunk. React mounts the static structure once. The controller owns dynamic content. The original HTML remains a test reference. Verify asset rights before any public deployment.

## Boundaries

- The UI translates pointer, keyboard and touch input into the same commands. Render an accessible SVG board and derive export graphics from the same scene. Keep hover, pan and unfinished placement previews separate from committed data.
- The deterministic core validates commands against a versioned catalog, preserves instance IDs and locks, and derives matches and bonuses. It has no React, storage or network dependency.
- Editor state groups each committed operation into one reversible history entry. Recompute derived selectors from the committed state. Keep batches atomic and cancel previews without a write.
- A browser adapter stores versioned records using Dexie and IndexedDB. The prototype uses localStorage. Its private keys are not a production migration contract. Move builds between them via validated files.
- Bundle English and Ukrainian release notes with the app. Cache versioned static assets for offline restart. Keep the last working version available until an upgrade is ready. Flush pending edits and checkpoint data before migration or reload.

## Deployment

Serve static files over HTTPS. No sign-in, application server, remote database, provider secrets or player telemetry are required. Use separate origins for previews and releases. A different origin cannot read an existing workspace. Offer file export before a site move.
