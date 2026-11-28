# REDLINE v154 — Stage Four: Rival Intelligence

## Release and compatibility
Built on v153 Racecraft. Four original maps, five selectable player aircraft, Stage One flight controls, Stage Two Flow/music/performance and Stage Three routes/hazards are retained. No production deployment was modified. Physics and course-rules revision remains 153. The existing production v150 authority must still be upgraded to revision 153 before online play with this frontend; use the included authority package. Stage Four rivals are local only, not online room fillers. The server-compatible strategy module is supplied for future integration, but it is not connected to the online World simulation. Sector challenges remain solo time trials without AI.

## Player-facing changes
Open Tracks and use RIVAL SKILL to select CADET, CLUB, ELITE or ADAPTIVE. The setting persists where local storage is available, with a session fallback. Cadet uses slower pacing and more forgiving reaction; Club is the default; Elite plans more frequently and exploits higher feasible cornering speed. Adaptive changes pace only between completed casual races (bounded adjustment, not in-race rubber banding). Player vehicle selection determines the AI longitudinal flight envelope; rivals use existing visual models. The five personas are Rook (beginner-friendly), Atlas (conservative), Viper (aggressive), Phantom (precise risk-taking), Nova (energy management). Each difficulty selects a three-pilot roster.

## Engineering
- Shared, deterministic strategy in site/rivals154.js and authority/rivals154.cjs. Longitudinal speed/energy evolution uses the existing REDLINE_FLIGHT integrator. Original collision-aware route follower still controls position and heading; this is not full 6-DOF identical player physics. No position teleport or unearned gate progression added.
- Adaptive lookahead, sampled curvature and anticipatory braking: v = sqrt(a_lat / curvature), backward speed envelope sqrt(v_corner^2 + 2*a_brake*distance). Planning updates at 5–12 ticks (depending on skill), with bounded steering and velocity.
- Predict nearby traffic position, assess closing speed/time-to-contact, score candidate lateral lanes, reject obstructed options, hold overtake line briefly, defend a line, and follow/brake when no safe option exists. Pass/detour counters are strategy activations, not confirmed successful passes.
- Predict moving hazard occupancy at estimated arrival, choose direct or conservative detour, latch through the obstacle, then return to route. All nine Stage Three certified corridors checked against existing static collision data. Legacy geometry remains unchanged.
- Same boost ceiling, acceleration, braking, energy drain and regeneration rules as player. Real checkpoint crossings, overtake/draft rules and paid Flow abilities use shared resource engine. AI ability decisions vary by persona, reserve and threat; offensive target selection does not prioritize the human globally. Actual shot range/arc, line of sight, warnings and recovery remain in the existing combat system. Seeded decision errors affect pacing, not positions. Legacy cosmetic/combat random timing is not fully deterministic.
- Gate recovery uses physically traversed paths. Fixed Grand/Raven gate stalls with a bounded collision-checked recovery search, and Iron/Frost route-cursor oscillation by updating based on the fraction of a real movement goal reached. Missed rail gate recovery cannot grant checkpoint credit.

## Research
- Exa: Game AI Pro, chapter 38, An Architecture Overview for AI in Racing Games: https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter38_An_Architecture_Overview_for_AI_in_Racing_Games.pdf — layered persona/strategy/tactics/control, safe overtaking and commitment.
- Exa: SFU Racerbot pure pursuit documentation https://sfuracerbot.ca/resources/docs/autonomy/pure-pursuit/ — speed-dependent lookahead.
- alphaXiv: Gate-Aware Online Planning for Two-Player Autonomous Drone Racing https://www.alphaxiv.org/abs/2402.18021 — gate-oriented planning in shared airspace; used as conceptual basis for predicting competing trajectories, not implementation of the paper's optimizer.
- alphaXiv: Learning Generalizable Policy for Obstacle-Aware Autonomous Drone Racing https://www.alphaxiv.org/abs/2411.04246 — obstacle-aware navigation; used to motivate explicit collision checks, not a trained RL policy.
- SciSpace: Sukhil and Behl, Adaptive Lookahead Pure-Pursuit for Autonomous Racing https://scispace.com/papers/adaptive-lookahead-pure-pursuit-for-autonomous-racing-1vvboa3o7i — adaptive lookahead tradeoffs. No claimed transfer of published lap-time improvements to REDLINE.
Exact pace, risk, error, lane and reserve constants are game-specific engineering choices, not empirically established player preference.

## Verification
Run `bash run_regression153.sh` from the extracted QA package; run `cd authority && REDLINE_COLLISION_STRICT=1 node test_rivals154.cjs` for the new test. The QA bundle carries site modules needed by tests. To repeat the browser test, extract the frontend ZIP into QA's `site/` folder (preserving directories); use Python Playwright, Chromium and Xvfb. `xvfb-run -a python tests/browser_stage4.py grand 300` etc. Browser fixture runs actual clashStep with scripted simulation clock and a stationary human in a controlled location; it does not measure rendered FPS or demonstrate human play. The faster harness skips the screenshot for large maps. See final logs for each course.

| Course | Gates per rival | Elite fixture finish range | Finishers |
|---|---:|---:|---:|
| Raven Sprint | 4 | 29.15–33.92 s | 3/3 |
| Grand Gorge | 36 | 138.03–145.49 s | 3/3 |
| Iron Tide | 60 | 133.75–139.27 s | 3/3 |
| Frost Vein | 40 | 120.07–128.21 s | 3/3 |

12/12 finished, all four browser runs reported no page errors. These are one controlled Elite fixture per course; not a statistical completion guarantee. Previous failed runs exposed and motivated recovery/cursor fixes. Strategy test passed 163,512 assertions, in addition to the 112,665 prior regression checks; repeated numerical assertions are not independent races. Synthetic 60-second benchmark covered all five aircraft and Cadet/Club/Elite settings, with unchanged max speed per aircraft and higher Elite distance than Cadet in every case. All 59 existing asset, packed map and deferred script files byte-identical to v153. Existing authority files byte-identical to v153, plus strategy and test. Actual human-controlled races, repeatability across all difficulties and vehicles, online AI, full dynamic collision parity, human fun/balance and real-device frame rates remain unverified. Production is intentionally unchanged.
