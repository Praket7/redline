# REDLINE UI272 — reference-driven native menus

Base: UI271 d5c30a3. V270 race geometry, flight physics, combat, touch, networking and authority unchanged.

## Implementation
Four approved concept compositions recreated as functional HTML/CSS and real engine state, not flattened image overlays:
- Home: full-width selected aircraft artwork, motorsport hierarchy, quick race, championship, daily event and progression.
- Play: mode tabs, four authentic circuit thumbnails, actual route schematic, race setup and enter-race button.
- Ranked: current server profile, actual tier badge and metallic CSS crest, actual circuit art, ranked format, verified history and matchmaking.
- Career: real next event, license statistics, five license tabs, nine original events, poster, rewards and fleet. Existing unlock logic remains authoritative.
- Scoped bottom navigation and persistent portrait-mobile race/match actions. Casual, Hangar, settings, controls and race HUD preserved.

## Art provenance
13 new WebP assets: nine actual showroom models rendered in a custom procedural hangar and four direct Three.js captures of the actual V270 worlds. Reviewed 24 camera views across four courses; selected and mildly color-graded four. No AI-generated reference image is included in the redesigned page artwork. Source capture scripts and SHA-256 provenance at assets/ui272/provenance.json.
The generated references contain fictitious course names, events, season data and statistics. These were intentionally not copied into production. Exact pixel equality is neither possible nor claimed because REDLINE's actual 3D geometry, materials and lighting differ.

## Qualification
Final Chromium fixture: 54 page/viewport combinations, nine sizes, no detected horizontal overflow, broken img elements or page errors; 6 portrait mobile primary action hit tests, navigation geometry, all four modes and circuits. The initial nav stretch and inherited rank width constraint were corrected and visually rechecked. Nine selected existing regression suites passed (career, progression x2, retention, combat, recovery, touch, rival strategy, public room fixture); progression x2 rerun on exact final build.
Final manifest: 663 files, 326688399 bytes, SHA-256 1378a196967d731f21a038ecb5bafd07504a0099c02e9f9b31419e12ede26c5a. Engine 85fbf74231ab3f86657d2820.js.
Actual desktop/mobile screenshots in release-evidence/ui272. Local iteration evidence in ../evidence/ui272.
Limits: browser fixtures rather than actual authenticated live matchmaking or physical-device tests; no independent human aesthetic validation. Production deployment/promotion is separate.
