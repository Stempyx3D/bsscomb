# Local data and interchange

| Record | Required behavior |
| --- | --- |
| Workspace | Ordered open hive IDs, active ID, preferences, favorites and last viewed release. Restore references only after validation. |
| Hive | Stable ID, revision, catalog revision, name, description and 50 ordered cells. Each nonempty cell refers to a distinct bee instance. |
| Bee | Stable ID, species, gifted state, level, mutation type and value, locks. A swap moves the entire instance. |
| Snapshot | Immutable hive state, owning hive, name and time. Restoring checkpoints the current revision first. |
| Preferences | Language, view, tools, reuse prompts, update mode and export presets. Resetting preferences must leave hives intact. |

## Import and recovery

The design writes a JSON envelope with format `bsscomb`, version 1, name, description, modified, state, display, favorites and snapshots. Treat .bssc and JSON project files as portable user input. Distinguish this envelope from legacy v1 by structure and discriminator. Keep settings exports separate. PNG and SVG are pictures only.

Use [M1 legacy adapters and limits](milestones/M1.md) for their supported shapes. Add explicit project fixtures and an adapter before claiming Alpha compatibility. Validate byte size, nesting, versions, identifiers, cell counts, traits and references before mutation. Map external IDs into a fresh namespace. Reject malformed or newer data with a reason. Open valid imports separately by default.

Commit affected records and the workspace pointer in one transaction. Show saved status only after success. On quota, access or migration failure retain the last valid state, keep unsaved work in memory and offer export and retry. Detect concurrent revisions before overwriting. Snapshot before migration and test rollback. Clearing site data or changing browser profiles can remove access to local saves. Encourage regular file backups.
