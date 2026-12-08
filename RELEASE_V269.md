# V269 — racing strategy and combat balance
Base: V268 production commit 23fdddaab7753c5544f6ee78cd88fb086ae409a3.

## Changes
- Offline club/elite/adaptive rival lane selection anticipates moving traffic over 1.15 seconds, including vehicles approaching from behind. Unsafe lane commitment is reconsidered; imminent closing traffic receives a following-speed limit.
- Small reserve reduction for a viable passing maneuver; existing curvature speed plan, collision checks, energy consumption, shared flight envelope, gate crossing and difficulty profiles remain authoritative. No position-dependent speed multiplier or teleportation added.
- Aim-assist toggle now disables guided volleys. Removed secondary target snap outside the direct ray; retained direct ray geometry and bounded V262 guidance. Guidance discounts relative transverse motion instead of absolute opponent velocity.
- Mobile FPV targeting follows the visible centered reticle. Amber tracking/red committed laser threat cue uses the existing reticle without additional UI.
- No changes to online authority, aircraft physics constants, V262 two-hit destruction, V268 controls or course geometry.

## Qualification
Paired local accelerated fixed-step browser simulation, Kestrel, Sport, seven offline rivals, stationary player, 180 simulated seconds maximum. Only the baseline decision script is replaced for paired comparison; this isolates rival strategy rather than claiming a full V268 replay. Two tuning seeds per circuit (269,9187), two untouched validation seeds per circuit (74013,52709). First candidate rejected: 28.16 s worst pack spread. Frozen second iteration: tuning mean spread 6.31 s vs baseline 5.98 s; held-out mean 4.87 s vs 6.69 s, all four courses improved on mean held-out spread, worst 7.95 s vs 12.70 s. Each eight-race condition finished 56/56 rivals. Overtake-mode decisions are not measured successful overtakes. Small sample and stationary-player fixture do not establish human race competitiveness or improvement on every seed. Cadet, club and adaptive each completed 7/7 on one additional Raven seed; cadet spread was 18.48 s (baseline not measured for that condition).

- 2,400 seeded strategy cases passed finite/bounded outputs; predictive lane choice, relative motion and boost reserve fixtures passed.
- All nine aircraft across three handling modes: 48,600 actual shared flight-engine steps, finite states and speed/energy limits passed.
- Browser tests verified real acquired target lock with assist on/off, mobile centered targeting, incoming/committed/cleared cue, two-hit destruction/glass, mobile multitouch and menu/fire.
- V260 progression, V262 combat, V263 recovery, V268 touch and existing local authority V261 combat regressions passed.
- 649-file integrity gate; no new large assets.

Reproduce: build V268 and preserve dist159/rivals154.js at ../evidence/v269/baseline-rivals.js. Build V269. Run scripts/test269-races.cjs with REDLINE_TEST_COURSE=grand|raven|iron|frost, REDLINE_TEST_LEVEL=elite, REDLINE_TEST_SECONDS=180, REDLINE_SEEDS=269,9187 or 74013,52709. Set REDLINE_BASELINE_AI=1 only for baseline condition; set distinct REDLINE_TEST_TAG for each run. Run scripts/test269-strategy.cjs and scripts/test269-combat-browser.cjs from frontend. Compact aggregates in release-evidence; raw reports in ../evidence/v269.

## Remaining
Physical mobile devices, human competitive playtests, and authenticated production ranked matches still require qualification. Frost multiplayer ascent completion remains separate from this offline benchmark. V270 circuit quality is next.
