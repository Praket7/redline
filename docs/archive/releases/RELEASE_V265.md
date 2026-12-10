# REDLINE V265 — Public beta release candidate

## Implementation
V264: responsive recovery on narrow and landscape screens, correct authoritative online detection, idempotent graphics loss/restoration, flight/weapon gating during recovery, held keyboard/mouse/touch release on cancellation and page exit, graphics-safe race launch.
V265: release-version diagnostics, deterministic artifact inventory and SHA-256 verification during every production build, immutable engine name validation, 380 MB package cap, sensitive/temporary filename checks, no stale hashed engine, security response headers (nosniff, strict-origin referrer, disabled camera/microphone/geolocation).

## Qualification evidence
- 649 files, 324116507 bytes, all manifest hashes checked; no new binary assets.
- Chromium browser recovery/controls tests on Raven, Grand Gorge, Iron Tide and Frost Vein; five viewport sizes (1440x810, 1024x768, 844x390, 390x844, 320x568); simulated mobile touch boost reset; zero page errors.
- Repeated graphics-loss and restoration events, countdown preservation, blocked weapons, focus release, responsive support diagnostics; synthetic event tests, not actual hardware resets.
- V263 browser recovery, V262 aim/animated fracture and V260 progression unit regression passed.
- Local authority: 2/4/8 client reconnect, ping, authoritative movement and input/pose forgery rejection; account binding and nine-model ranked policy checks; gateway retry/recovery and two-hit combat.
- Full course-variant network races with independent automated clients: Grand Gorge entry 2/2 and 8/8 finishers; Iron Tide dock 4/4 finishers. All use local fixture accounts, no production credentials or real human pilots.
- Retained failure: Frost Vein ascent, 8 automated clients: 2/8 finished in 95 seconds; remaining clients stalled at gates 5–6. This does not establish the cause as a network or course defect. Needs navigation and live play qualification.
- Native Firefox headless test could not establish BiDi session (OS/plugin-container/compositor error). Safari and physical-device testing not completed. No claim of cross-browser or all-map full-race qualification.

## Release policy
V265 is a beta candidate, not full V266 release certification. Existing production authority remains on its tested V261 commit. Before V266, resolve/retest Frost ascent, native Firefox/Safari and physical-device support, and complete authenticated human ranked races and production settlement verification. Do not represent fixture-based local testing as live authenticated results. 
