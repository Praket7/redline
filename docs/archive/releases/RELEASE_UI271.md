# UI271 — REDLINE UI transformation candidate

Base: V270 (03f4580). Dedicated UI release, not a physics revision.

- Cinematic Home using actual selected aircraft hangar art; existing race, career, daily and navigation actions.
- Circuit-led Play with real course panoramas, route diagrams, mode controls and race setup; sticky mobile race action.
- Ranked uses existing authoritative tier thresholds, real profile data when available, and existing queue/aircraft handlers; no fabricated rating or season.
- Career features the next genuine available event, delegates its launch to the original event handler, and retains the original nine-event list.
- Casual adds public/private creation using the existing create and publish RPCs. Publication failure preserves the room for retry; visibility is confirmed by server response.
- Scoped CSS avoids redesigning approved race HUD, FPV, mobile controls, Hangar, settings and controls. Retains established guest access policy. No new assets or physics changes.

## Evidence
Final Chromium fixture sweep: 54 page/viewport combinations, nine sizes, no document horizontal overflow, broken image or page errors detected. All four circuits and race modes exercised. Two-browser public-room fixture verifies discovery, private exclusion, and publication retry without duplicate creation.
Existing regression suites passed: test223-career, test224-progression, test225-progression, test260-retention, test262-combat, test263-recovery, test268-touch (6724 cases), test269-strategy (2400 cases).
Production-format build/integrity gate: 649 files, 324201182 bytes; engine 619190142067b39a6886b5ad.js; manifest SHA256 f6cdbca9d7a0243aec7210203917c63d4f0afb0e495a8a2d6a14a416c4c5ef65.
Baseline and iterative screenshots: ../evidence/ui271. Final actual screenshots and responsive report are in release-evidence.
The design references GT7 objective clarity, Rocket League mode organization and Forza accessibility principles. Comparison is qualitative, not an independent player study. Existing artwork used in place of prior standalone concept generation.
Not fully qualified against the master PRD: live authenticated multiplayer, special ranked match-found/promotion/results presentation, full performance/accessibility measurement, physical-device playtesting and independent design scoring remain open. Preview candidate only; do not promote until remaining critical gates are satisfied.
