# REDLINE v206 — fresh-agent handoff

## Objective
Continue release-quality performance and multiplayer work, without adding maps or vehicles. Preserve the nine-vehicle fleet, Grand Gorge / Iron Tide / Frost Vein, the current HUD and FPV camera alignment, hangar and ranked policy. The deployed v205 is the rollback reference; v206 is a candidate, not a public release.

## Source of truth
- Private repository: https://github.com/Praket7/redline
- Frontend workspace: /Users/pcg/Projects/redline-v173-test
- Frontend candidate branch: frontend-v206-performance-network
- Frontend baseline: 6995e8d053a826bfb29404c875b107027ffc06cd
- Authority workspace: /Users/pcg/Projects/redline-authority-v193
- Authority candidate branch: authority-v206-network-hardening
- Authority commit: 848504bf5f974e48d547bac300137b066870759c
- Authority reconstructed test workspace: /Users/pcg/Projects/redline-authority-v193-test
- Authority deployment root: releases/shared-world-v147/authority
- Production: https://redlin3.vercel.app ; authority: https://redline-shared-authority.onrender.com/health153
- Keep production credentials in existing Vercel/Render/Supabase environment configuration. Never include secrets in handoff, source, screenshots or logs.

## Implemented
Frontend build159 applies upgrade206 after upgrade205 to both shared_world_client.js and generated engine. Health response cache (15 s); cancellation and generation checks around async joins/reconnects; reject stale callbacks and pre-join snapshots; explicit handshake deadline and socket cleanup; reconnect jitter, retry budget, visible in-race watchdog after 3.5 s without snapshots, stale input/snapshot cleanup; send backpressure and diagnostics. Preserve server protocol 145, physics 153, release 156, terrain hashes and ranked gating. Rendering avoids redundant projection resets when values unchanged, unused hazard-distance selection, repeated environment lookup, and GPU draws in hidden tabs. FPV rig sync retained deliberately. Do not directly modify dist159; build from the tracked source/upgrade chain.

Authority Dockerfile runs patch206.py after patch193.py, preserving verified historical payload extraction. Latest-only snapshot queue remains; drop counts added; send_str bounded to 3s, slow peer closed 1013 with bounded close/fallback; worker stdin drain bounded to 2s, cleanup of pending futures on failure. Local failure test in test206_backpressure.py. No database migrations or physics changes.

## Reproduction
Frontend (Node and existing Playwright/Chrome setup):
    cd /Users/pcg/Projects/redline-v173-test
    git status --short
    node scripts/build159.cjs
    node scripts/test206-lifecycle.cjs
    node scripts/local191-ranked.cjs
    REDLINE_TEST_COURSE=iron REDLINE_TEST_MODEL=skycar REDLINE_QA_PORT=8830 node scripts/local205-race.cjs
    REDLINE_TEST_COURSE=grand REDLINE_TEST_MODEL=apex node scripts/local206-profile.cjs
    REDLINE_TEST_COURSE=iron REDLINE_TEST_MODEL=apex node scripts/local206-profile.cjs
    REDLINE_TEST_COURSE=frost REDLINE_TEST_MODEL=apex node scripts/local206-profile.cjs
Run profiles sequentially; they bind port 8836. Check build marker, asset integrity, screenshot output, errors and missing requests.

Authority: use Dockerfile from authority candidate branch for reproducible materialization; run its tests with local-only REDLINE_REQUIRE_AUTH=0. The reconstructed test workspace was already patched; do not apply patch206 twice.
    cd /Users/pcg/Projects/redline-authority-v193-test
    REDLINE_REQUIRE_AUTH=0 /opt/homebrew/bin/python3 test206_backpressure.py
    REDLINE_REQUIRE_AUTH=0 /opt/homebrew/bin/python3 test_fleet193.py
    REDLINE_REQUIRE_AUTH=0 /opt/homebrew/bin/python3 test_network.py

## Verified evidence
- Full candidate build 635 files; lifecycle mock-clock/socket tests (superseded join, reconnect, stale socket, timeout, congestion, direct disconnect, zero timers); ranked browser fixture; earlier v206 Skycar race regression.
- Actual localhost WS: 20 assertions, two maps, join/start/input/ack/replay rejection/reconnect; four new fleet IDs in a shared world and selection/movement; failed worker-pipe future cleanup.
- Short actual Chrome profiles at 1440x810, balanced, Apex, no bots. Driving windows ~3s. Grand Gorge: 60.17 FPS, p95 18.1ms, max20.8ms, scale1.0, load7.870s. Iron Tide: 57.59 FPS, p95 19.0ms, max156.2ms, scale1.0, load7.606s. Frost: 57.56 FPS, p95 23.5ms, max74.3ms, scale0.781472, load5.731s. All three reported no runtime errors or missing requests. Frost compressed atlases loaded without fallback (three KTX2), Snow003/Snow015 and streaming verified. Profiles predate the final network-only cancellation/retry refinement. These are short single-machine profiles, not a measured v205-to-v206 improvement. Iron's max frame hitch remains important.
- Evidence in archive: raw JSON reports and browser screenshots; no generated mockups.

## Next agent priorities (do not claim release complete)
1. Build the authority Docker image, run full Docker regression suite, verify private test deployment before touching production. Explicitly test blocked/slow socket write and transport-close path; local pipe failure test alone does not exercise it. Verify retry ceiling and reconnect in lobby, countdown, race and finish.
2. Test 2, 4, 6 simultaneous real authenticated browser clients through hosted preview and authority. Verify room codes, host-only start, ranked restrictions, all nine vehicle IDs, reconnect using same authoritative world and same player, no duplicated controls or rewards, correct shared results and persistence. Network impairment: 50/100/200ms latency, 1–5% loss, offline/reconnect, two tabs, background/resume, rejected token, room change. Use dedicated test accounts; no production user data or weakening auth.
3. Measure matched v205/v206 with identical Chrome/hardware/settings/course/vehicle/route/bots, repeated cold/warm starts, p50/p95/p99/max frame time, memory and GPU resource growth, streaming misses, draw calls, resolution; at least 10-minute sessions, all maps, 0/3 bots and FPV/chase. Target stable 60 FPS desktop and no crashes; explicitly define mobile targets. Investigate 156ms Iron hitch and Frost adaptive scale; prioritize shader warmup, texture upload/decode budget, residency, resource disposal, and profiling before lowering quality.
4. Verify all nine hangar views/FPV, gate/reticle/notice visibility, mobile layout, input and online state. Capture current actual screenshots and inspect them, do not replace with concepts.
5. Verify account/progression/result persistence in hosted test races; audit asset licensing. Preserve v205 until acceptance gates pass. Deploy a preview, verify live marker and actual browser races, then seek approval for production rollout and run smoke tests. No production deployment of v206 was performed in this handoff.

## Archive and rollback
This archive is a source delta, not a full asset checkout. It contains source patches, benchmark evidence, and commit references; clone/fetch the private repo using the user's authorized access. Do not merge the two branches into one: frontend and authority have distinct historical build trees. Use the exact baseline commits/branch in manifest.json for rollback; do not overwrite local untracked work. No secrets, generated giant asset packs or node_modules are included.
