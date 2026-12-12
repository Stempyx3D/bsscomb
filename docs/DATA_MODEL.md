# Records and interchange

Domain records use stable opaque IDs. Store UTC timestamps for display and revision IDs for causality. Distinguish absent values from zero, false and known empty. These are logical records. Version the physical schema in migrations.

| Record | Fields and invariants |
|---|---|
| Profile | owner scope, label, goals, inferred and corrected progression, equipment, resource balances, preferences and sync selection |
| Hive | profile ID, build ID, title, mode, unlocked slot mask, revision ID, catalog version, 50 ordered cells each empty or referencing one unique instance |
| Bee instance | instance ID, species ID, optional gifted flag, level, mutation type and roll, notes, energy if recorded, position, replacement and attribute locks |
| Beequip | profile item ID, type, potential, wax history, rolls, bonuses. One assignment per build and compatible bee. Reuse across alternatives without consuming the inventory twice. |
| Snapshot | parent build, revision, source operation, immutable payload, timestamp and optional name |
| Assistant | profile-scoped conversation, ordered messages, editable facts with source and consent, tracked roadmap steps |
| Outbox | operation ID, owner, device, entity ID, base revision, action, payload and retry state. Deletes create tombstones. |

Profiles include collectors, masks, bags, belts, boots, guards, amulets with rolls and passives, planters and nectar. Duplicate profiles with new IDs and remapped relationships. Do not copy conversations or credentials implicitly.

## Import and recovery

1. Bound size and nesting, parse JSON as data, tolerate a leading BOM. Dispatch known versions before shape inference. Reject unsupported future versions without touching existing records.
2. Read v1 title and slots. Preserve case-sensitive codes A–Z and a–t and hyphen empties. Also test 50-character strings, flat arrays, ten rows of five, title-array pairs, slots/bees/hive wrappers, species names, bee/type/name objects and sparse coordinate maps. Reject duplicate normalized keys, unknown species and malformed sizes. Null, blank, empty and none can represent empty slots.
3. Read honeycomb-library v2 with optional draft and builds containing title, slots, id and time. Test the 5,000-build limit. Reject an invalid batch with build and cell diagnostics. Never trust imported IDs as ownership. Preview conflict choices, skip exact duplicates and preserve originals by default.
4. Version the new full-fidelity format separately. Include catalog revision, independent instance identities, lock state and referenced inventory. Legacy export warns about lost fields. Save a rollback copy and commit confirmed import atomically. Test export and restore in a clean browser profile.

Keep 100 local undo operations per active composition, 20 rotating autosaves per build, named versions until deleted within quota, and 30-day trash. Snapshot before import, migration and optimization. Warn before expiry when possible. Storage denial keeps an in-memory draft and a visible export action. Never indicate successful persistence after a failed write.
