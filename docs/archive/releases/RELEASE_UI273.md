# UI273 — unified menu shell and Ranked duel arena
Base: 594e679 (UI272). Original physics, race HUD, world geometry and backend authority unchanged.
- One top/bottom navigation shell for all menu screens, independent of content, including the lightweight index entry. Home resources versioned by content.
- Ranked redesigned as competitive license/duel arena with actual course and airframe artwork, real profile and rank thresholds, division ladder, verified result history and visible matchmaking action.
- Corrected mobile stacking and exact shell dimensions. Preserved existing Hangar, public rooms and progression handlers.
- 54 responsive page checks, 9 initial entry navigation checks, mode/circuit selection, 10 mobile/desktop primary action geometry checks, zero detected broken images or page errors. Actual click navigation starting at index. Four existing regression suites passed (career, progression x2, public-room fixture).
- Final integrity: 663 files, 326722700 bytes, engine 6e7ac1bbbc5db743c723d3e6.js, manifest SHA256 4bf3eef286db5fc555d8248a8e7ba9c38a9102b06a7bd79146aabb7aaa47ebbd.
- Limitations: fixture browser tests, not live authenticated matchmaking, physical-device tests or independent aesthetic evaluation. Production promotion is a frontend-only release decision; no server migration.
