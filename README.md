<div align="center">
  <a href="https://cdn.jsdelivr.net/gh/Praket7/redline@5bb29eef1658d52f14984877ad031e524e9ea64c/docs/media/overdrive.mp4"><img src="docs/media/overdrive.webp" alt="Watch Overdrive, the 30-second REDLINE gameplay trailer" width="100%"></a>
  <h1>REDLINE</h1>
  <p><strong>THE SKY IS THE TRACK.</strong></p>
  <p>A browser-based, three-dimensional drone racing and combat game.</p>
  <p><a href="https://redlin3.vercel.app"><strong>PLAY REDLINE</strong></a> &nbsp;·&nbsp; <a href="https://cdn.jsdelivr.net/gh/Praket7/redline@5bb29eef1658d52f14984877ad031e524e9ea64c/docs/media/overdrive.mp4"><strong>Watch trailer (0:30)</strong></a> &nbsp;·&nbsp; <a href="#gameplay">Gameplay</a> &nbsp;·&nbsp; <a href="#quick-start">Run locally</a> &nbsp;·&nbsp; <a href="docs/ARCHITECTURE.md">Architecture</a></p>
  <p><img src="https://img.shields.io/badge/release-V279-e62d44?style=flat-square" alt="Release V279"> <img src="https://img.shields.io/badge/platform-WebGL-20262d?style=flat-square" alt="WebGL browser game"> <img src="https://img.shields.io/badge/input-Desktop%20%2F%20Mobile-20262d?style=flat-square" alt="Desktop and mobile input"> <img src="https://img.shields.io/badge/multiplayer-Server%20authoritative-20262d?style=flat-square" alt="Server-authoritative multiplayer"></p>
</div>

## About

REDLINE combines high-speed aerial racing, precision flight and arcade combat in handcrafted 3D environments. Choose an aircraft, learn the racing line, manage boost and shields, and race through canyons, offshore infrastructure and frozen wilderness. Switch between first-person cockpit and third-person chase views, or compete against computer-controlled rivals.

**Play** opens Race Setup for custom modes, circuits and aircraft. **Quickplay**, directly below it, starts Raven Sprint in a Kestrel X4 with Easy handling and three Cadet rivals without overwriting your saved setup.

Play locally against AI without an account. Verified accounts unlock the account-backed competitive and career interfaces. Multiplayer depends on the availability of the external services.

## Gameplay

<table>
<tr>
<td width="50%"><img src="docs/media/grand-chase.jpg" alt="Third-person racing through Grand Gorge"><br><strong>Grand Gorge</strong> · Canyon racing</td>
<td width="50%"><img src="docs/media/iron-fpv.jpg" alt="First-person cockpit view over Iron Tide"><br><strong>Iron Tide</strong> · Offshore circuit</td>
</tr>
<tr>
<td><img src="docs/media/frost-chase.jpg" alt="Chase camera over snowy Frost Vein"><br><strong>Frost Vein</strong> · Snow and forest</td>
<td><img src="docs/media/raven-fpv.jpg" alt="Cockpit view through Raven Sprint"><br><strong>Raven Sprint</strong> · Technical sprint</td>
</tr>
</table>

All screenshots on this page are from REDLINE's actual renderer or running interface. Gameplay captures use deterministic QA positioning on V276; they are not AI-generated concept art or recordings of independently completed races. The Ranked and Career panels are V273 captures of the retained dashboard design; the mobile race image documents the V268 HUD retained in V276.

### Game modes

| Mode | Experience |
| --- | --- |
| AI Race | Race a computer-controlled pack through a selected circuit. |
| Time Trial | Chase personal bests and recorded ghosts. |
| Combat Race | Race with laser fire, shielding and aircraft damage. |
| Free Flight | Explore the environment and practice handling. |
| Ranked | Rating-based competitive duels with account and aircraft eligibility rules. |
| Casual | Public/private multiplayer rooms and room-code invitations. |
| Career | Complete events, earn medals and advance through license divisions. |

### Aircraft and environments

Nine playable aircraft, each with its own visual identity and handling characteristics: Kestrel X4, Copper Wraith, Blade Noir, Spirit Nocturne, DeLorean DMC-12, Twin-Engine Podracer, Apex, Beyond Batmobile and M400 Skycar. Availability varies by mode and progression.

<img src="docs/media/hangar.jpg" alt="V276 Hangar with live aircraft showroom and scrollable fleet selector" width="100%">

Four distinct circuits: **Raven Sprint**, **Grand Gorge**, **Iron Tide**, and **Frost Vein**. The maps feature course-specific geometry, route markers, visual materials and environmental audio.

### Flight and competition

- Responsive flight controls with Easy, Sport and Expert handling options.
- Chase and cockpit cameras, live speed/altitude/boost telemetry, and touch controls.
- Rival AI, sector timing, route discovery, ghost replay and recovery systems.
- Laser combat, shields, two-hit damage and aircraft breakup effects.
- Server-authoritative multiplayer architecture with room discovery, reconnect and result settlement.
- A 30-second compressed, in-engine Grand Gorge cinematic on the entry screen.

<table>
<tr><td width="50%"><img src="docs/media/ranked.jpg" alt="Ranked duel arena and rank ladder"><br><strong>Ranked competition</strong></td><td width="50%"><img src="docs/media/career.jpg" alt="Career license and event progression"><br><strong>Career progression</strong></td></tr>
<tr><td><img src="docs/media/mobile-home.jpg" alt="Mobile cinematic entry" width="260"><br><strong>Mobile entry</strong></td><td><img src="docs/media/mobile-race.jpg" alt="Mobile race HUD and touch controls"><br><strong>Mobile flight</strong> · V268 HUD</td></tr>
</table>

## Controls

Desktop defaults (customizable in Settings → Controls, except WASD):

| Input | Action |
| --- | --- |
| W / S | Forward / reverse throttle |
| A / D | Strafe left / right |
| Mouse | Steer and pitch while pointer is captured |
| Up / Down arrows | Elevation control |
| E / F | Fire / reload |
| Space | Shield |
| J | Immediate stop |
| Esc | Release pointer / access menu |

Mobile uses two directional touch controls, dedicated boost and fire controls, and a compact race HUD. Refer to the in-game flight manual for the complete current binding list, including boost, camera and recovery.

## Technology

| Layer | Technologies |
| --- | --- |
| Game and UI | JavaScript, HTML, CSS; custom Three.js / WebGL rendering and simulation |
| Assets | GLB/glTF aircraft, custom terrain, compressed textures, WebP artwork |
| Cinematic production | In-engine Three.js capture, FFmpeg (VP9/WebM and H.264/MP4), Pillow |
| Frontend delivery | Vercel, content-hashed engine assets and SHA-256 build manifest |
| Multiplayer | Node.js world worker, Python gateway, WebSocket transport, Docker on Render |
| Accounts and results | Supabase Auth, PostgreSQL and RPCs |
| Engineering and QA | Git, GitHub, Node.js build scripts, Playwright/Chromium, deterministic regression tests |

See [architecture](docs/ARCHITECTURE.md) for the build and multiplayer boundary, and [development](docs/DEVELOPMENT.md) for setup and verification.

## Quick start

The fastest way to play is the [live game](https://redlin3.vercel.app). For local development, use a recent Node.js release (22 or newer), Git and Python 3.

```bash
git clone https://github.com/Praket7/redline.git
cd redline
node scripts/build159.cjs
python3 -m http.server 8080 --directory dist159
```

Open [http://localhost:8080](http://localhost:8080). The release build consumes checked-in assets and writes the generated `dist159/` directory. Do not edit generated files; change the source and upgrade scripts and rebuild. The historical build filename is intentional.

Account and multiplayer integration in the shipped configuration uses the public service endpoints. For independent backend development, use the [authority branch](https://github.com/Praket7/redline/tree/v147-render-authority) and its configuration rather than changing production services.

## Repository guide

| Path | Purpose |
| --- | --- |
| [scripts/](scripts/) | Reproducible build, runtime patches, capture tools and QA |
| [assets/](assets/) | Aircraft, scenery, textures, audio and cinematic assets |
| [docs/](docs/) | Architecture, development, release history and gallery |
| [release-evidence/](release-evidence/) | Versioned screenshots and test reports |
| [vercel.json](vercel.json) | Build/output configuration and delivery headers |
| [CHANGELOG.md](CHANGELOG.md) | Current release highlights |
| [v147-render-authority](https://github.com/Praket7/redline/tree/v147-render-authority) | Separately deployed multiplayer authority |

## Release and testing

**Current frontend: V279.** See the [V279 release notes](docs/RELEASE_UI279.md), [V278 mastery notes](docs/RELEASE_UI278.md), and [V277 release notes](docs/RELEASE_UI277.md) and the prior [V276 release report](docs/archive/releases/RELEASE_UI276.md), [browser test evidence](release-evidence/ui276/report.json) and [cinematic provenance](assets/ui274/provenance.json).

Bug reports: [GitHub Issues](https://github.com/Praket7/redline/issues). Please include the aircraft, map, browser, device, mode and reproducible steps. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Project and asset rights

REDLINE is maintained by [Praket7](https://github.com/Praket7). This repository is publicly viewable; no project-wide open-source license has been declared. See [asset notices](docs/ASSETS.md) for existing third-party notices and rights limitations.

<div align="center"><strong>REDLINE</strong> &nbsp;///&nbsp; <a href="https://redlin3.vercel.app">Enter the grid</a></div>
