# REDLINE v152 — Flow & Score

## Release status
Stage Two implementation candidate, based on the v151 Stage One game. Full frontend and matching authority are supplied separately. All existing maps, vehicle assets, and strict static collision hashes are retained. Do not deploy just one side for multiplayer: v152 explicitly rejects older physics revisions. Production Vercel, Render and Supabase were not modified. Keep existing scoped Supabase credentials and service plan. No credential is included here.

## Gameplay
Tactical races start with 40 of 100 Flow. Centered gates (within 28% of gate radius, at least 75 units/s, clean) award 13 base Flow; other clean gates 8, ordinary gates 4. Clean maneuvers build a combo in .25 increments, capped at 3x, with a ten-second timeout. Clean gate crossings replenish 3.5% boost; perfect crossings replenish 9%. A near miss is a bounded obstacle encounter followed by a clear exit while progressing toward the next gate at high speed. Precision lines reward forward progress after clean flight. Each gate sector limits skim and precision bonuses to one each and passes to two, with a paid-rival record and cooldown. The authority calculates all of these from observed flight and verified gate crossings. Hits and impacts reset the combo and cost Flow. A full bank and six chained moves activate a four-second audiovisual REDLINE cue; spending below 85 rearms it. REDLINE is feedback, not an unbounded speed buff.

| Ability | Cost | Cooldown | Effect |
|---|---:|---:|---|
| Refuel | 25 | 2 s | +52% boost, capped at full |
| Shield | 24 | 6 s | 2.5 seconds shielding |
| Reload | 30 | 2 s | Restore two laser cells |
| EMP | 42 | 9 s | 90-unit radius, 1-second rival disruption, boost drain |

Drafting uses same-direction close aircraft, bounded relative speed and clear line of sight; at maximum strength, up to 50% faster boost regeneration and 20% lower modeled aerodynamic drag. This is a fictional arcade wake mechanic, not a claim that a physical multicopter benefits from turbulent rotor wake. Pure time attack retains its non-tactical format. Legacy repeatable proximity/pickup awards retired. Grand Gorge route switches remain solo-only pending authoritative dynamic obstacle parity. Existing static course geometry is preserved. Ranked remains disabled.

## Music
Seven original procedural compositions, 24 bars each, generated offline by compose_score.py (NumPy/SciPy/FFmpeg; no third-party samples). 32 kHz stereo MP3, eleven audio files including four intensity stems. Menu Title: Take Flight (106 BPM synthwave); Hangar/menus: After Hours (112 BPM garage); Raven Sprint: Red Sector (150 BPM breaks); Grand Gorge: Canyon Current (138 BPM synth-rock); Iron Tide: Heavy Industry (132 BPM industrial); Frost Vein: Blue Velocity (172 BPM drum and bass); Results/replay: Above the Limits (100 BPM anthem). Base and layer are scheduled at the same Web Audio start time, loop at the bar boundary, and respond to race speed, boost, combo, and final-lap status. Crossfades, pause filtering, event ducking, volume controls, mute, visibility handling and a two-cue decoded cache. Browser autoplay requires user interaction. Music preferences and artistic quality have not been human-playtested.

## Optimization
Original 22,503,375-byte index includes a single embedded music track and two inert aircraft scripts. New index removes the embedded track and lazy-loads the exact original Copper and Spirit model scripts. Scene detail unchanged at high settings. Adaptive DPR and render-pass budgets reduce resolution, shadow refresh, mirrors, radar and costly reflections during sustained pressure. Menu renderer throttled to ~30 updates/s; Frost pack construction yields between groups and reduces redundant reflection/shadow passes. No change to collision geometry or simulation tick. Offline governor stress test is not measured device frame rate. Real-device profiling remains required. Asset sizes and checksums in the frontend manifest. Existing Frost visual payload remains large.

## Research to implementation
- Exa: [Three.js instancing example](https://threejs.org/examples/webgl_instancing_performance.html), [Three.js performance and disposal](https://www.irurueta.com/graphics-games/webgl/threejs-performance-and-disposal.html): avoid unnecessary rendering passes, manage draw calls and pixel ratio.
- Exa: [MDN AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode) and [looping](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/loop): timed buffer starts and explicit loop bounds.
- alphaXiv: [Tan and Moretti, Lightweight Real-Time Rendering Parameter Optimization via XGBoost-Driven Lookup Tables](https://www.alphaxiv.org/abs/2604.25178): general principle of adapting quality to frame-time constraints. REDLINE uses a lightweight hysteresis governor, not the paper's ML approach or reported performance results.
- SciSpace: [Jin, Toward Integrative Models of Flow](https://scispace.com/papers/toward-integrative-models-of-flow-effects-of-performance-begf47vtr7), [Klarkowski et al., Operationalising and Evaluating Sub-Optimal and Optimal Play Experiences](https://scispace.com/papers/operationalising-and-evaluating-sub-optimal-and-optimal-play-ctncgwzmj2): reward competence and appropriately challenging skill. [Deterding and Cutting, Objective Difficulty-Skill Balance](https://scispace.com/papers/objective-difficulty-skill-balance-impacts-perceived-balance-7cd8kiio8j): perceived balance does not guarantee play behavior. Values are design choices, require playtesting.
- SciSpace: [Cassidy and MacDonald, Effects of Music on Time Perception and Performance of a Driving Game](https://scispace.com/papers/the-effects-of-music-on-time-perception-and-performance-of-a-4y33xab3sw), [Makhmutov et al., Adaptive Game Soundtrack Tempo Based on Players’ Actions](https://scispace.com/papers/adaptive-game-soundtrack-tempo-based-on-players-actions-6aw0vuxt): responsive musical cues and user preference matter. REDLINE uses layer intensity rather than abrupt tempo changes.

## Verification
Run from root of QA package:
```
node tests/test_stage_two.cjs
node tests/test_audio.cjs
node tests/test_flight.cjs
node tests/test_prediction_quality.cjs
REDLINE_COLLISION_STRICT=1 node tests/test_flow_world.cjs
cd authority
export REDLINE_REQUIRE_AUTH=0 REDLINE_COLLISION_STRICT=1
node test_collision.cjs
node test_world.cjs
node test_frost.cjs
python test_network.py
python test_shared_world.py
python test_readiness.py
python test_v152_protocol.py
```
Python dependencies in authority/requirements.txt. QA package includes copies of small frontend modules referenced by tests. Browser harness needs full frontend extracted into site/ and Chromium with Playwright. Logs record successful WebGL hangar, race countdown and actual Grand Gorge music playback; full flight timed out in software renderer without page errors. No public v152 multiplayer test or physical-device frame-rate certification. No claim that players will return without human testing. The scene's dynamic obstacle parity is not certified. New local record namespace avoids comparing old physics/Flow times; older records are not deleted.

## Deployment
1. Deploy authority/ from a private staging branch to a persistent Render test service with existing scoped Supabase setup. The supplied render.yaml is relative to the package root. Check /health for version and physicsRevision 152 and all three exact collision hashes. Never print private keys.
2. Test two or more real authenticated browsers, including all three maps; check ability spending, prediction, reconnects, finish persistence, and actual rendering/audio. Ensure free plan can sustain concurrent load and that cold starts are handled.
3. Coordinate upgrade of the production authority and Vercel static frontend, or use a separately configured staging endpoint. Existing frontend versions will fail closed against the new authority. Keep rollback copies of both. No new database migration expected for these mechanics; use existing v150 database protocol. Do not treat these local tests as release authorization.
4. Publish the frontend through Git-backed Vercel deployment (large assets exceed ordinary direct CLI upload limits). Archive contains static site files at root.
