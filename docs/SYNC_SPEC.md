# Revision-based sync

> Historical proposal outside the current product. See the [local editor decision](decisions/2026-12-13-local-editor.md).

Guest edits, offline startup and local export require no account. Offer Google, Discord and email through Supabase. Configure a production email provider before public email login. Select profiles, builds, inventory, preferences, roadmap, conversations, memory and named versions independently. Keep undo, personal keys and unselected data local. Show referenced dependencies before enabling sync.

## Protocol

1. Persist each edit and, for opted-in records, its outbox operation in one Dexie transaction. Queue while offline. Partition by account and device. Stop replay when identity changes.
2. Authenticate the caller. In a server transaction check ownership, schema and limits. Return the prior result for a repeated operation ID. Compare base revision and write a new revision only on match. Return the new revision and change cursor.
3. Acknowledge only the matching local operation. Preserve later edits and advance their base after acknowledgement. Retry transient failures with backoff. Surface authorization and quota failures. Never drop the pending copy.
4. Fetch changes after the last committed cursor. Persist changes and cursor together. For divergent branches, preserve both versions including edit versus deletion. Offer local, remote, both or selective comparison. Validate a combined result and submit against the latest server revision. Recheck on another race.
5. Retain deletion markers across offline intervals. An expired cursor requires full reconciliation before replay. A stale device must never silently resurrect a deleted hive.

## Account transitions

Preview guest migration and duplicate names before copying selected data. Keep originals through interruption. Sign-out offers cancel, an independent local copy with new IDs, or removal of only this account's local records. Warn about unsent writes. Clear credentials and scoped caches. Preserve guest records and prevent cross-user reads.

## Sharing

Local JSON, PNG and SVG require no account. Small redacted snapshots may use encoded URLs or QR codes. Explain that copied payloads cannot be revoked. Registered owners can publish a frozen snapshot or explicitly update a live link. Never publish working edits implicitly. Resolve revocable links through a scoped read-only endpoint. Revocation prevents future retrieval, not copying. Duplicating a share creates independent IDs. Public listings require moderation and abuse reporting.

Test two offline devices, lost acknowledgements, interrupted migration, expired cursor, revocation, deleted profiles, sign-out with queued edits and sign-in as another user.
