# Architecture

[Back to REDLINE](../README.md)

REDLINE's current release is a static browser client backed by an independently deployed authoritative multiplayer service. The frontend includes the actual game engine, simulation, rendered UI, assets and offline modes; multiplayer uses remote account, room and world state services.

```mermaid
flowchart LR
  P[Player browser] --> V[Vercel static frontend]
  V --> E[Three.js / WebGL renderer]
  V --> S[Local flight simulation and AI]
  P -->|HTTPS Auth and RPC| D[Supabase / PostgreSQL]
  P <-->|WebSocket| A[Render authority]
  A --> W[Node.js shared world worker]
  A -->|Authorized room and result operations| D
```

## Client

- `index.html` in the generated build is the cinematic entry page; `account.html` contains authentication and `game.html` is the flight deck and race engine.
- `scripts/build159.cjs` is the canonical build entry. It assembles the base assets, applies ordered upgrades, hashes the engine bundle and produces `dist159/FROST_VEIN_MANIFEST.json`.
- `scripts/upgrade274-ui.cjs`, `scripts/landing274.js` and `scripts/ui276-hangar.css` implement the latest entry, portal and aircraft picker. Historical filenames are retained to preserve reproducibility.
- `course153.js`, `flight_prediction.js`, `rivals154.js`, `flow.js` and the ordered upgrade scripts implement course logic, flight prediction, rivals and boosts. The build chain applies subsequent revisions.
- `quick-race277.js`, `race-start277.js` and `race-hud277.js` own the solo onboarding preset, first-frame reveal and HUD progress labels. The build adapter connects these modules to the existing deterministic simulation.
- The entry video is a pre-rendered 30-second sequence using real course geometry, aircraft, laser/shield and destruction effects. It is not a live background game simulation.

## Backend

The [v147-render-authority branch](https://github.com/Praket7/redline/tree/v147-render-authority) is the configured Render deployment branch. Its server sources are in [releases/shared-world-v147/authority](https://github.com/Praket7/redline/tree/v147-render-authority/releases/shared-world-v147/authority). It contains a Python gateway and Node.js world worker, Docker configuration, database migrations, and server tests. The branch name reflects a historical release, not the age of the currently deployed code.

The authority owns shared race state and competitive settlement. Supabase supports authentication, durable room/account state and result functions. Client predictions and offline races are not substitutes for authoritative competitive verification. Do not expose service-role keys or deployment credentials.

## Deployment

| Component | Location |
| --- | --- |
| Frontend | [redlin3.vercel.app](https://redlin3.vercel.app) |
| Source | [main](https://github.com/Praket7/redline/tree/main) |
| Authority | [v147-render-authority](https://github.com/Praket7/redline/tree/v147-render-authority) |
| Build configuration | [vercel.json](../vercel.json) |

The frontend manifest records network release 156 and physics revision 153. These are compatibility revisions, not the frontend marketing release. Changing either requires backend compatibility checks.

## Quality gates

Build integrity, browser startup, gameplay and controls, asset decoding, responsive UI, route/vehicle selection, and multiplayer contract checks are separate gates. A successful fixture test does not establish live network reliability or physical-device frame rates. See [development](DEVELOPMENT.md).
