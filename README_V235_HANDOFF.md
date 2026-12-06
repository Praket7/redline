# REDLINE V235 — gameplay qualification candidate

Canonical project: /Users/pcg/Projects/REDLINE/frontend. Base V231 8f8e3aa. Network release 156 and physics revision 153 unchanged. No ranked or authority changes.

V232: corrected the undefined r231Frozen reference. Full browser fixture now passes join, launch, capture, feedback, export and next-race pace application. Adaptive history and playtest storage keys versioned for the changed policy; old local records are not deleted or silently mixed. Reports are self-attested, not independently human-verified.

V233: adaptive-only short horizon relative traffic projection scores potential passing lanes at 0.35, 0.70, 1.05 seconds. Preserves world-clear checks, fixed-level lane scoring, physical speed caps and collision constraints. Narrower adaptive profile pace dispersion. Negative adaptation also adjusts the boost target and trigger consistently; no artificial midrace position-based speed changes. Inspired by predictive overtaking and corridor planning, not an implementation of published algorithms: https://arxiv.org/abs/2410.04868 and https://atoschi.github.io/tunnels-framework/.

V234: player warning and repeat-lock spacing scale with difficulty; non-elite rivals no longer favor player targets by distance weighting; active warnings distinguish tracking and committed shots. Player invulnerability cancels incoming locks. Gamepad neutral reacquisition after focus loss or disconnect. Shared flight engine and fixed elite timing retained.

V235: settled results show nearest rival, pack median gap, and first-to-last rival spread. No misleading complete-pack metrics if results expire. Study status shown in adaptive setup.

## Local evidence
- Build: 649 files. Protocol, pace, telemetry, predictive passing, controller safety, and control response tests pass.
- V231 enrollment and launch regression fixed; synthetic isolated fixture passes feedback, report export and next-race adaptation. V230 ordinary calibration and telemetry fixture pass. No human data simulated or counted.
- Adaptive Kestrel Expert, seeds 226,8101,49291 per course: 12 races, 84/84 finish, zero audited physics/gate/energy/finite-state violations and no page errors. Mean pack spread Raven 4.67s, Grand 16.24s, Iron 7.22s, Frost 7.15s. Grand seed 49291 still has 21.47s spread.
- Paired decision-module comparison, prior adaptive module restored in browser using route interception, with current combat and same seeds: Raven spread 5.47 -> 4.67s; mean last time 31.32 -> 31.06s; median 29.50 -> 29.60s. Grand spread 17.29 -> 16.24s; mean last time 135.16 -> 133.57s; median 124.76 -> 125.10s. This is not a full old-release comparison. Small sample; no human competitive balance claims.
- Adaptive moving combat fixtures pass all four circuits, including player and rival destruction, shield, rear rejection, interception, player shot, shield cooldown, boxes. Raven lifecycle three restart cycles and pause/resume pass. Nine-aircraft/three-mode control test passes.
- Evidence: ../evidence/v235, prior failed launch in ../evidence/v231.
- Remaining: genuine human seven-race reports; independent human skill cohorts, physical controller/touch playtests, cross-browser/device QA, remaining Grand tail latency and overtaking success, all-craft full race validation, multiplayer. V235 is a candidate, not full human acceptance.

## Reproduce
node scripts/build159.cjs
node scripts/test235-gameplay.cjs
node scripts/test231-study.cjs
node scripts/test231-browser.cjs
node scripts/test229-pace.cjs
node scripts/test230-telemetry.cjs
node scripts/test230-review-browser.cjs
node scripts/test218-controls.cjs
REDLINE_TEST_COURSE=grand REDLINE_TEST_LEVEL=adaptive REDLINE_SEEDS=226,8101,49291 REDLINE_TEST_SECONDS=240 REDLINE_TEST_TAG=v235 node scripts/test230-seeds.cjs
REDLINE_PRIOR_AI=1 REDLINE_TEST_COURSE=grand REDLINE_TEST_LEVEL=adaptive REDLINE_SEEDS=226,8101,49291 REDLINE_TEST_SECONDS=240 REDLINE_TEST_TAG=v235-baseline node scripts/test235-paired.cjs
REDLINE_TEST_COURSE=raven REDLINE_TEST_LEVEL=adaptive node scripts/test235-combat.cjs
REDLINE_TEST_COURSE=raven REDLINE_TEST_TAG=v235 node scripts/test222-lifecycle.cjs
Run one browser at a time. Archive generated JSON evidence; remove dist158 and dist159 after tests. Preserve user edits to README_V206_HANDOFF.md.
