# REDLINE v221 — Stage 1 qualification candidate

## Changes
- Conservative grid DDA and triangle bounds replace redundant Raven/Grand collision ray work.
- Frost static box/tunnel bounds are precomputed; existing collision sampling and narrow phase are retained. Iron delegates to its unchanged collider.
- Rival targeting checks candidates by score and lasers resolve the first visible aircraft surface before terrain. Existing warnings, cooldowns, shields, handling, boost and speed limits remain.
- Reuse swept collision vector, cache speed envelope by inputs, avoid redundant race HUD mutations.

## Verified on the local Mac / Chrome
- 108 flight configurations at 30/60/120 Hz; 324 simulations and 1,049,760 fixed physics steps, with identical encoded final state across frame rates.
- All nine aircraft on all four maps passed chase/FPV rendering checks (36 combinations).
- Seven rivals finished each of four maps, single deterministic Kestrel Expert/Elite fixture, with mandatory gates and audited speed/boost constraints.
- 900 legacy-reference ray comparisons each on Raven, Grand, Frost: no mismatches. 900 additional Iron same-collider consistency checks passed.
- Isolated ray benchmark in ms: Raven 157.4 to 14.2; Grand 173.9 to 14.6; Frost 1809.5 to 642.2. Iron unchanged.
- Frost instrumented 12s fixed-step simulation elapsed 2187.1 to 561.7 ms; single runs, timing variation and different combat event counts possible.
- Real-time Frost Apex/seven-rival driving segment at 1440x810 balanced, same resolution ratio 1: 56.85 to 57.95 FPS; p95 22.7 to 21.9 ms; worst 381.5 to 32.2 ms; discarded simulation time 0.300 to 0 s. Short smoke, not a complete piloted lap.
- Five moving-combat fixtures passed (player, rival, shield, rear denial, intervening craft). Post-finish results regression passed.
- Latest generated build passed. Original assets retained.

## Reproduction
Run node scripts/build159.cjs, then the test221-matrix, test221-pack, test221-fleet, test221-combat and test219-results scripts. Set REDLINE_TEST_COURSE per map as appropriate; run one browser at a time. Evidence is stored locally in ../evidence/stage1-v221/ (JSON, logs, screenshots).

## Release gates still open
Independent human playtest and difficulty calibration, multi-seed statistical reliability, cross-browser/device testing, multi-hour endurance, and real multiplayer qualification are outstanding. 60 FPS / 20 ms p95 target is not fully met. Not production approval. Do not extrapolate a 99.5% completion rate from 28 successful rivals.
