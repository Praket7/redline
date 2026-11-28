# REDLINE v151 — Stage One / Flight Feel Remaster

## Release status
Implementation candidate, locally verified. The v150 public Render service and Vercel site have not been modified. The browser package intentionally refuses to join an authority without physics revision 151. Deploy the companion authority in coordination with the frontend; do not replace only one half. Existing Supabase casual room APIs (including Frost protocol 150) and scoped authority credential are reused. No database migration or new hosting service is required by this candidate. Ranked remains disabled.

## Research-to-code decisions
- Exa: [Colyseus netcode technical documentation](https://docs.colyseus.io/netcode) and [Gabriel Gambetta, Client-Side Prediction and Server Reconciliation](https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html). Simulate the same motion core locally, send ordered inputs, acknowledge applied sequences, and replay unacknowledged commands over the authoritative snapshot. Remote vehicles remain interpolated; clients do not authorize collision outcomes, combat or race completion. This is a custom implementation, not a dependency on Colyseus.
- alphaXiv: [Watson et al., Effects of Variation in System Responsiveness on User Performance in Virtual Environments](https://www.alphaxiv.org/abs/2507.18085) (1998 paper reposted to arXiv). The grasp/placement experiments highlight the responsiveness/detail tradeoff and sensitivity to feedback; they do not establish optimal racing-game gains. Prioritize responsiveness, bounded buffering, and measuring both average and worst-case response.
- SciSpace: [Martens et al., Effects of low-range latency on performance and perception in a virtual, unstable second-order control task](https://scispace.com/papers/effects-of-low-range-latency-on-performance-and-perception-4i05nfwci3), [de Winter & de Groot, The effects of control-display gain on performance of race car drivers in an isometric braking task](https://scispace.com/papers/the-effects-of-control-display-gain-on-performance-of-race-5cugplppy9), [Billings & Durlach, Effects of Input Device and Latency on Performance While Training to Pilot a Simulated Micro-Unmanned Aerial Vehicle](https://scispace.com/papers/effects-of-input-device-and-latency-on-performance-while-3hzsuy52nu). Use a bounded steering target, adjustable controller dead zone, precision curve, fast angular braking, and distinct vehicle profiles. Gains are engineering tuning decisions, not values prescribed by these papers.

## Implemented
- Existing 120 Hz motion integrator and 60 Hz race tick retained. Identical embedded browser motion core and Node motion core. Explicit 151 state codec; no position publication.
- Steering time constants 43/64 -> 30/43 ms, angular acceleration/braking 13.8/26 -> 18/34, lateral grip 14.8 -> 18, exact critically damped bank response. Bounded heading lead and angular stop-distance constraint. Independent analog strafe/lift, adjustable 0–35% controller dead zone, nonlinear precision response, input neutralization when unfocused, controller yaw precedence.
- Progressive brake instead of keyboard zero-velocity snap, faster coast/release, boost ramp and slower overspeed recovery, stable vehicle-specific cruise/boost envelopes. No invented real-world speed calibration. Existing five vehicle profiles retained with common control retuning to preserve course tuning and role distinctions.
- Shared direction-dependent impact response, swept samples, bounded altitude, no artificial energy gain in controlled contact tests. Solo has legacy environmental/dynamic collision and escape systems; exact solo/online world parity is not claimed.
- Chase damping 115 -> 75 ms; vertical 160 -> 100 ms, camera obstruction checks in online view, modest boost lens widening and reduced-motion override. Existing model art and DeLorean mirror system retained.
- Existing Easy handling/assist option now visible in grouped settings; Easy-only corner speed trim and approach-wall assist. Online uses one standardized Sport tuning for fairness.
- Prediction: bounded 12-tick queue (200 ms at 60 Hz), server-side 8-command queue, 60 Hz input stream, 20 Hz server snapshots, applied ack, exact state codec, short correction decay, hard correction for major error, no prediction during stale connection; strict protocol/physics revision negotiation. Local prediction is presentation-only, including approximate static collision queries; remote/inter-aircraft and combat outcomes remain authoritative.

## Testing and results
Run the tests from this package after installing Python dependencies. Tests assume Node 22 and Python 3.11+.

```
cd authority
python -m pip install -r requirements.txt
REDLINE_COLLISION_STRICT=1 node test_world.cjs
REDLINE_COLLISION_STRICT=1 node test_collision.cjs
REDLINE_COLLISION_STRICT=1 node test_frost.cjs
REDLINE_REQUIRE_AUTH=0 REDLINE_COLLISION_STRICT=1 python test_network.py
REDLINE_REQUIRE_AUTH=0 REDLINE_COLLISION_STRICT=1 python test_shared_world.py
python test_readiness.py
python test_v151_protocol.py
cd ..
REDLINE_BASELINE="$PWD/tests/baseline_v150_flight.cjs" node tests/test_flight.cjs
node tests/test_prediction_quality.cjs
```

44,142 assertions/checks across deterministic flight, synthetic prediction, existing race and collider regression, Frost route geometry, real localhost WebSocket and readiness suites (individual test counts recorded in report). 43 executable HTML inline scripts parsed successfully. Script data containers excluded from syntax checks. Browser Chromium software-WebGL rendered hangar and v151 motion engine with no page errors observed; local URL navigation blocked by administrative policy and race-launch attempt timed out before active flight. The test screenshot is not a graphical race certificate.

## Deploy safely
1. Preserve the currently working v150 authority and frontend as rollback points. Create a staging release/branch; deploy `authority/` with Docker on a persistent Render instance, using existing private `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_AUTHORITY_TOKEN`, `REDLINE_REQUIRE_AUTH=1`, `REDLINE_COLLISION_STRICT=1`, `REDLINE_MAX_ROOMS=2` and `REDLINE_ALLOWED_ORIGINS` for the test origin. Never publish the scoped authority token in client code. The provided blueprint is illustrative of the existing free plan; do not create an extra paid service.
2. Check `/health` returns version and physicsRevision 151, protocol 145, authenticated true and all three correct collision hashes. Run authenticated public two-device races on Grand, Iron and Frost, including reconnects, gate progression, collisions and actual flight completion. Measure browser fps, input response, prediction correction rate, server memory and tick timing.
3. Set the exact public `wss://.../ws` address in the website's `authority-config.js` (already points at the existing service; only correct after that service is upgraded). Publish frontend through GitHub to Vercel rather than attempting a 244 MB CLI upload. Coordinate the cutover when no active rooms are present. Do not promote the new frontend alone. If reverting, revert both server and frontend.
4. Stage One should be signed off only after graphical playtesting across all vehicles/maps, input devices and real networks. Use baseline and v151 A/B tests with new players. Observe missed gates, time to first lap, voluntary retries and subjective handling. Record actual input-to-display latency separately from synthetic model error.

## Known limitations / deliberately deferred
No new UI overhaul or Flow features yet; those are later stages. No real-device controller/FPV/visual race certification, WAN measurement, sustained free-host load testing, or full moving-obstacle parity. Old personal bests may use old physics; do not use them for competitive comparison until revision-aware leaderboard/ghost migration. Raven Sprint remains local. No paid service or public deployment change was made. Synthetic fixed-delay tests omit real network jitter and obstacles. At round-trip delays beyond the prediction window, response degrades rather than permitting unlimited speculative movement. The free service still has cold starts. No external user retention claim.
