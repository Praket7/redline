# Redline V287 screen continuity

The V286 browser trace reproduced two detours: a legacy online handoff
painted Hangar before Casual, and a slow saved-room handshake painted Casual
before the lobby. The boot router now resolves durable entry intent first,
mounts no guessed view for a pending room restore, and uses the existing
flight curtain until the actual destination is committed. Failed reconnects
land on the relevant online menu with their error, instead of waiting forever.
Explicit game URLs and refreshes no longer go through the title: the title
owns the first-visit intro, while legitimate portal continuations still work.
Account expiry goes straight to the account page with the destination intact.

Shared race entry uses the existing first-drawn-frame release gate; the
authority still owns the countdown. Replay draws the first recorded frame
before revealing its controls. Career's still is now made from the first
frame of its existing in-game clip, so changing from still to film does not
jump to a different shot. The Pilot Log now uses the same card, button,
progress indicator, and typography treatment as Career, without changing
progress data, challenge scoring, or unlock rules.

Browser regression: scripts/test287-continuity.cjs checks actual paint-frame
routes, with intentional service delay for saved-room cases, and the Pilot
Log at desktop, narrow mobile and short landscape sizes. Network services
are fixtures for room/account tests; no live opponents are involved.
