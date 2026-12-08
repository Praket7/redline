# V274 — cinematic entry
- Separate no-auth-required landing page with centered Play, Ranked, Career, Hangar and Casual; account link top-right, black/red visual treatment, responsive layout and pause/reduced-motion controls.
- 30-second looping 960x540 24 fps in-engine Grand Gorge Broken Spillway cinematic with six real game aircraft and scripted flybys and paired laser effects. WebM 6.61 MB, MP4 7.87 MB, static poster fallback; not live gameplay or AI-generated art.
- Startup animation preserves fighter and darkens its existing star field; once per browser session and skippable.
- Play, Hangar, Casual guest-accessible; Ranked and Career preserve verified-account gate and resume requested destination after sign-in. Signed-in users access all five existing dashboards. Home navigation returns to cinematic entry.
- Build integrity 673 files / 341948141 bytes / manifest SHA 9077577a2eb992bf98377d61a6c3b0259d812d25416377baabd2eccf4a10f21e.
- Final Chromium integration: 9 viewports, 10 destination routes, actual guest race launch, guest sign-in link, auth callback fixture, video wrap/pause/MP4/poster fallback, no detected page errors. Four targeted progression and public-room regressions passed. Updated guest nav expectations in V224/V225 tests while retaining access-denial checks.
- Actual screenshots in release-evidence/ui274; capture and encoding metadata in assets/ui274/provenance.json. No gameplay/physics/backend changes. Auth/network fixture tests are not live account or matchmaking qualification; no physical Safari/iOS device test (local Playwright WebKit missing).
