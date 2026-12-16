# Beequip sprites

[The source manifest](../../../beequip-sources.json) lists the PNGs from [BSS Tools](https://bsstools.org/wiki/beequips/) and backup WebP art from the [Bee Swarm Simulator Wiki](https://beeswarmsimulatorwiki.com/wiki/beequip/index.html). Toy Horn uses its [wiki sprite](https://beeswarmsimulatorwiki.com/wiki/toy-horn/index.html). The roster and eligibility rules remain those of the approved Catalog.

Vite caches downloaded images in the ignored `.cache` subdirectory. Each supplied local `<template-id>.png` takes precedence. The built editor serves its own assets, including offline. An offline development checkout can use the vector fallback for missing images. Cloudflare builds require all sprites. Confirm redistribution rights before release.

## Reference data

The [Beequip overview](https://beeswarmsimulatorwiki.com/wiki/beequip/index.html) describes generation, potential and wax. Each template corresponds to the General table on its individual page at `https://beeswarmsimulatorwiki.com/wiki/<id>/index.html` (tables credit Pawselfie). Cross-check the roster and requirements in the [Beequip database](https://beeswarmsimulatorcalculator.net/database/beequips). These are community references, not verified game exports.

- Color is a bee restriction. Any allows all colors subject to the other requirements. Named bees and rarities each list alternatives. Conditions across fields combine. Standard and Beesmas are categories.
- A stat applies to the bee, an ability, or the hive. Chance and base describe the starting roll. Abilities may have a chance without a numeric value. Range includes upgrades and possible absence. Values retain their units. Steps use the same units as the roll.
- Wax weight is relative. Limit counts upgrades of that stat, distinct from hive limit and wax attempts. Caustic-only applies to upgrades. Power fields describe scaling with potential. Some tables report two increments, separated here by a slash. These are reference ranges, not a probability simulator.
- Bottle Cap is listed with limit 3 by the [calculator](https://beeswarmsimulatorcalculator.net/database/beequips/bottle-cap) and [Fandom infobox](https://bee-swarm-simulator.fandom.com/wiki/Bottle_Cap). The [wiki introduction](https://beeswarmsimulatorwiki.com/wiki/bottle-cap/index.html) says 2. This catalog uses 3 pending in-game verification.
