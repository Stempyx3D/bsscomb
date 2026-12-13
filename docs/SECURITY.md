# Privacy and safety

Keep hive data, preferences and read markers in the browser. Do not send them to analytics, error collectors or external processing services. Only a deliberate download, clipboard operation or OS share action may hand a chosen export to another application. Explain that anyone with the same browser profile can access the workspace.

Treat files, stored records and catalogs as untrusted. Enforce [import limits](DATA_MODEL.md#import-and-recovery), validate before writes and render user text as text. Escape titles and labels in XML. Build standalone SVG from trusted elements without scripts, remote references or event attributes. Bound bitmap dimensions before allocating a canvas. Never execute a design file as part of catalog extraction.

Serve pinned local assets over HTTPS with a restrictive content policy. Keep prototypes, private saves, secrets and development fixtures out of production builds. Verify provenance and permission before shipping artwork. Test offline upgrades and recovery on storage failure.
