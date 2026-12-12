# Proposed architecture

Status is draft. The first milestone delivers a tested TypeScript library. The UI framework, hosting and AI provider remain replaceable.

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

## First implementation PR

Branch from dev as feature/hive-core. Add a reproducible install, type checking and fixture tests with documented commands. Run the [snapshot checks](DEVELOPMENT.md) without a browser. Add CI for both dev and main pull requests once commands exist. Introduce a backend only if measured search limits or hosted model credentials require one.
