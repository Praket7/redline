# REDLINE V230 — race experience candidate

This local candidate combines the V229–230 gameplay work toward the proposed V229–235 release milestone. It does not claim completed human playtesting or release approval. Continue inside /Users/pcg/Projects/REDLINE/frontend. Base is frontend-v228-long-course (0161640). Network release 156 and physics revision 153 remain unchanged; no authority edits or public deployment.

## Changes

- Adaptive AI calibrates on completed, valid offline clash races against the median rival finish time; no live position-dependent pace scaling. Frozen per race, separate identities by course, craft, handling, bots, assists and tuning. Storage bounded to 64 records, local only. Deadband 2.5% log ratio, per-race change <= 0.035, range [-0.24,+0.05]. Slower adaptive settings also reserve more boost; fixed-mode AI retains V228 traffic behavior. The earlier rank-only local setting is not migrated. Leaving results before all rivals finish may prevent calibration. Current calibration is finish-time based, not learned human racing lines.
- Incoming player laser warning extended from .48 to .66 base seconds, plus skill-dependent addition; committed lead interval .20; minimum player lock spacing 2.1. Off-center HUD warning, rival shield interception diagnostic, unchanged collision/energy caps.
- Gamepad API, invalid axes and deadzone guarded; no controller or touch fire while unfocused/hidden. Retained shared physics and existing flight school, ghosts, sector results and restart.
- Local driving review: sampled boost/brake percentages, contact episodes, missed checkpoints, laser strikes and rule-based advice. At least 90% sample coverage; no sparse fixture telemetry displayed. Reject calibration if race settings change, even if reverted. Setup difficulty descriptions show adaptive sample count and adjustment.
- An initial overtaking change degraded Grand seed 226 from 7.61 to approximately 20 seconds pack spread. Removed; all three Grand elite references reproduce V228. Rejected trial preserved in evidence/v229. An intermediate club run used a 90-second budget by mistake and did not finish; it is retained separately and not counted as a successful qualification.

## Verification

Final candidate build: 649 files. Fixed-step browser pack tests: 112/112 rivals finished in 16 races, zero audited speed/boost/finite-state violations, no duplicate callsigns or browser page errors. Kestrel Expert/Elite reference seeds 226, 8101 and 49291 on each of four courses: 84/84. Additional seed 226: Copper Easy/Cadet Raven, Blade Sport/Club Grand, Podracer Sport/Adaptive Iron, Apex Expert/Elite Frost: 28/28.
Reference first-to-last ranges in seconds:
- Raven: 23.55–30.93, 26.71–30.40, 26.25–31.16.
- Grand: 111.49–119.10, 110.17–120.24, 111.45–125.82.
- Iron: 108.73–118.41, 107.22–116.36, 108.61–117.50.
- Frost: 106.28–118.63, 105.03–117.81, 104.03–117.93.
V229 flight matrix: 108 course/aircraft/handling combinations, 324 simulations, 1,049,760 120Hz physics ticks; V218 control test passed. V230 review browser: setup UI, synthetic complete replay, sampled review, calibration persisted and applied next race only, duplicate settlement rejection, config isolation, reverted-settings rejection, warning show/hide, mock gamepad failure. V230 lifecycle: pause/resume and three restart cycles. Unit pace and telemetry tests pass. Browser fixtures are not human data. Evidence in ../evidence/v229 and ../evidence/v230.

## Reproduce
cd /Users/pcg/Projects/REDLINE/frontend
node scripts/build159.cjs
node scripts/test229-pace.cjs
node scripts/test230-telemetry.cjs
node scripts/test230-review-browser.cjs
REDLINE_TEST_COURSE=grand REDLINE_TEST_LEVEL=elite REDLINE_SEEDS=226,8101,49291 REDLINE_TEST_SECONDS=180 REDLINE_TEST_TAG=v230 node scripts/test222-seeds.cjs
REDLINE_TEST_COURSE=raven node scripts/test230-combat.cjs
REDLINE_TEST_COURSE=raven REDLINE_TEST_TAG=v230 node scripts/test222-lifecycle.cjs
Use one Chromium process at a time. Remove generated dist158/ and dist159/ after testing, as directed in START_HERE.md. Do not alter README_V206_HANDOFF.md user edits.

## Remaining gates (V231–235)
Obtain actual human completed races and sector/telemetry distributions across novice/intermediate/expert pilots. Verify adaptive convergence against held-out human runs, and assess pack spread and encounter fairness; no evidence that real players finish within a specified gap yet. Improve racing lines only if paired baseline experiments show better human competition without new collision or energy failures. Playtest combat timing and warning readability, physical controller/touch and handling feel, onboarding and result/replay usability. Perform actual human full-race and retention qualification; fixed-step browser tests use stationary player or synthetic replay fixtures. No cross-browser/device, live ranked, hosted authority or production qualification in this pass.
