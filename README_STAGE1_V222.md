# REDLINE v222 — reliability and performance qualification

## Implemented
- Unique stable callsigns in all offline rival difficulty settings.
- Presentation-only adaptive controller uses sustained tail latency, hysteresis, effect budgets, bounded resolution scaling, and stable recovery. It ignores isolated hitches and resets on restart, pause/background, and menu transitions without altering flight or collisions.
- Compact multi-seed, performance and lifecycle test harnesses; optional native Firefox BiDi diagnostic; safe screenshot compaction tool.

## Verified
- v221 baseline and v222 candidate: 12 seeded races each (three seeds each on Raven/Apex/Cadet, Grand/Blade/Club, Iron/Podracer/Adaptive, Frost/Kestrel/Elite). Each candidate race finished all seven rivals (84/84), no audited speed/boost violations, seven distinct names. Fixed-step browser simulation with stationary player, not independent human races.
- Six deterministic adaptive-control tests passed. Final build passed; three browser restarts and pause/resume passed.
- Frost Apex with seven rivals, 1440x810 balanced, 35-second stationary and 35-second driving segments on candidate before final lifecycle fix: driving 59.18 FPS, p95 22.7 ms, worst 55.4 ms, ending DPR 1. Final build 10-second stationary and 10-second driving segments: driving 60.04 FPS, p95 19.2 ms, worst 22.2 ms, DPR 1, zero dropped time. Both had all seven textures, no missing assets/context loss/errors. Shorter final sample does not establish sustained improvement over the longer run.
- Ten local authority regressions passed on preserved materialized v207 authority (fleet, world, collision, settlement, backpressure, six-client rooms, network, legacy isolation, reconnect, environment). Raw pre-patch tracked source is not the executable deployment; Dockerfile applies patch sequence. Local fixture auth only.
- Firefox native BiDi launch blocked by headless Mac sandbox/remote connection; no browser package was installed. Safari/mobile, public internet multiplayer, multi-hour endurance, independent human testing remain open. No production promotion.

## Reproduce
Build with `node scripts/build159.cjs`. Run `node scripts/test222-performance.cjs`, `node scripts/test222-seeds.cjs` (course/model/level/seeds env options), `node scripts/test222-lifecycle.cjs`, and `scripts/local212-endurance.cjs` via Node, using one browser at a time. Evidence is in `../evidence/stage1-v222`. On macOS `python3 scripts/compact-stage-evidence.py` converts only generated screenshots, keeps original resolution and SHA256 inventory, removes explicitly superseded intermediates. No source/history deletion. 
