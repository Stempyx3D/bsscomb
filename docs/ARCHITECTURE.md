# Architecture

M0 bootstraps a pnpm workspace. M1 starts the typed core. Selected stack under Q75–Q90. Separate adapters keep the local planner usable without a server.

## Components

| Component | Responsibility | Boundary |
| --- | --- | --- |
| Core | Catalog, coordinates, matching and import validation | Pure functions. No DOM, storage or network. |
| Editor | React and TypeScript with Vite, SVG hexes, accessible controls and change previews | Apply validated commands to a draft. Render the same matches returned by core. |
| Local storage | IndexedDB for named builds, revisions and draft | Use a transaction for each confirmed import. Preserve the last good revision on failure. |
| Search | Web Worker running the [solver](HIVE_ENGINE.md) | Tag requests with the draft revision. Drop stale results and support cancel. |
| Optional service | Validate requests and contact the selected provider | Keep credentials server-side, cap requests and return structured [assistant](AI_ASSISTANT.md) responses. |

## Data flow and recovery

Parse incoming JSON as data. Validate version, dimensions, codes and uniqueness before preview. Keep explicit adapters for v1 and v2. Never run scripts from uploaded files. Include format and catalog versions in new backups. A migration writes a new revision before switching the active pointer. Test rollback using the original export.

Local saves belong to one browser origin and profile. Provide an export reminder when moving from the standalone HTML to a hosted app. Bundle catalog and permitted assets locally. Cache a consistent version of the app for offline reopen and test that an interrupted update preserves the previous version.

## Dependency direction

- apps/web composes React, Vite, Tailwind, shadcn/ui, Radix, Lucide and Motion. Use custom SVG for the board. Zustand holds tab state, Immer captures reversible edits and TanStack Query caches remote reads. Dexie is the durable local source.
- packages/hive-core consumes validated game-data and owns the matcher. hive-solver and hive-stats depend on core. Core imports no React, storage or AI code. Keep interchange schemas in shared and validate untrusted boundaries with Zod.
- packages/storage persists revisions and outbox together. sync passes revisions through a transport. packages/ui owns accessible controls. knowledge and ai-assistant consume typed facts and return proposals only.
- apps/api uses Hono on Cloudflare Workers for quotas, remote inference and privileged operations. Supabase provides Postgres, authentication and row policies. No privileged key in the PWA. Deploy static assets through Cloudflare. No heavy solver workloads in request handlers.
- Add Rust/WASM only if [measurements](TESTING.md) justify migration. Consider services/optimizer with Python CP-SAT for bounded, explicitly requested remote jobs. Both return the same plan schema and require local validation.

Create workspace packages when consumed. Check boundaries in CI. Workbox preloads the matching shell and permitted resources. Keep updates waiting while edits are pending. Save, confirm activation, migrate and test the new version before evicting the last recoverable data. Never cache authenticated responses in shared asset caches.
