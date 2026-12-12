# V278 candidate: Raven mastery

This is a release candidate, not a production deployment.

- Play still opens Race Setup. Quickplay still opens Raven Sprint with the Kestrel, Easy handling and three Cadet rivals. On the grid the race clock, input and rival starts are held until the player activates Start flight. The prompt uses a desktop or touch action and supports keyboard focus and Escape.
- Raven introduces four lightweight, gate-specific tips for a first run. The race-review screen exposes the next medal gap or biggest gate loss above the long-form telemetry. It offers a local, same-world retry with the personal ghost and a direct gate drill. Drill times have a separate namespace.
- The first Quickplay with no compatible personal-best ghost can display a recorded Cadet pace ghost. It was obtained from a real four-gate AI run of 81.007 seconds on the development build; this is a paced reference, not a human record or a claim that a beginner will finish in 45 seconds.
- Weekly Flight uses a UTC Monday schedule across Raven, Grand Gorge, Iron Tide and Frost Vein. Each event is a fixed Kestrel Sport sector run with independent event-local bests. Links carry the period and optionally a shareable time. The small comparison list is local to the device and imported times are explicitly unverified; there is no public leaderboard or new authentication requirement.
- The frontend launch, HUD and race review were changed; the multiplayer protocol, physics revision and course collision geometry were not.

Run the unit, browser and performance suites after `node scripts/build159.cjs`. `test-ui278.cjs` distinguishes actual desktop input from deterministic checkpoint/finish fixtures. Emulated mobile, CPU throttling and local fixtures are not substitutes for tests on iOS and Android hardware or player-retention evidence.

## Qualification commands

```bash
node scripts/build159.cjs
node scripts/test278-unit.cjs
ONLY_CORE=1 node scripts/test-ui278.cjs
ONLY_WEEKLY=all node scripts/test-ui278.cjs
node scripts/test-ui277.cjs
node scripts/test-ui276.cjs
CANDIDATE_ONLY=1 node scripts/test278-performance.cjs
```

The expanded Iron Tide grid test exposed an older `BufferAttribute.updateRange` call that crashes the r187 renderer at the Cranes start. The build now adapts only that upload call in the generated pack, keeps the original source pack untouched, and gives the corrected fetch a content-based revision. Weekly course tests use the shipping collision checks; closing race comparisons use clearly labeled deterministic fixtures.
