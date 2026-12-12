# Trust boundaries and rollout gates

| Boundary | Control and acceptance check |
|---|---|
| Browser | Parse imports and links as bounded data. Escape text, disallow executable markup and external SVG references. Test malformed and oversized payloads. |
| Account | Authenticate every remote operation. Enforce owner isolation with Postgres row policies and server checks. Test two unrelated users, anonymous reads and expired sessions. |
| Keys | Hosted credentials stay in server secret storage. Keep personal keys out of logs, URLs, exports, synced records and bundles. Use session memory by default with explicit destination disclosure. Disable unsupported routes. |
| Inference | Allow only approved providers and structured operations. Limit input, output, concurrency and spend. Treat generated text as untrusted. Verify locally before confirmation. |
| Sharing | Publish an allowlist of fields. Use unguessable revocable tokens, enforce read-only access and test revoked links. Separate public listing from private sharing. |
| Delivery | Separate credentials, databases and caches across environments. Previews use synthetic fixtures. Untrusted PR jobs receive no deployment secrets. Review dependency changes. |

Default to local processing. Offer a field preview before external inference, persistent preferences, revocation, account export and deletion. Clear derived memory and cached data when applicable. Analytics and error reporting are opt-in. Allowlist event categories and coarse durations. Exclude identifiers, raw requests, hive data, inventories, free text, chat, secrets and sensitive URLs. Test opt-out with network inspection.

Before M11 review audience, age and privacy rules, retention, deletion and email delivery. Before M13 verify provider eligibility for the audience, model license, data handling, cost caps and abuse controls. No hosted fallback without consent. Before public submissions provide moderation, reporting and takedown handling. Before v0.1 verify art and data rights.

A suspected credential leak requires stopping the affected route and notifying the owner for authorized remediation. Never alter repo security, bypass protections or activate paid services as part of routine development.
