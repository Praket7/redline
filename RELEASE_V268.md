# V268 mobile flight polish
Base: V267 production commit dec777899cd872efadb7fe2adf17180df04d5b3d.

## Implementation
Four race touch targets: left movement joystick, right turn/climb joystick, boost, fire. Center speed/altitude, centered reticle, small map, single menu. Smooth radial response with 9% dead zone, independent pointer ownership, bounded analog values, configurable movement and turn sensitivity (50–150%), invert climb, local preferences, immediate release/reset on cancellation/background/rotation, short fire-tap pulse. No change to authoritative physics or targeting. In-race menu offers view, restart, exit and touch settings; ammo and boost feedback integrated in existing buttons. Fixed minimap size and dialog bounds. Mobile-only styles; retained V266 memory safeguards.

## Evidence
- Unit: 6,724 analog vector cases; independent four-pointer state, cancellation, sensitivity, inversion, quick tap.
- Chromium mobile emulation on all four courses, 7 viewport sizes each (28 layouts); actual CDP simultaneous four-touch dispatch, synthetic targeted cancellation, input values reaching simulation, menu and control reset. Zero page errors in all four runs.
- Grand Gorge 75-second automated flight-input stress: no lost graphics context, textures 28 throughout, geometries 248–250. Not equivalent to 10-minute human mobile race qualification.
- Short fire tap triggered actual shot; camera switch/centered FPV reticle, race exit and persisted sensitivity verified.
- Desktop V262 combat, V263 recovery unit and V260 progression regressions passed; 649-file integrity gate.
- Physical iPhone Safari and Android Chrome not available. WebKit download/run attempted; not yet qualified. Live authenticated mobile multiplayer and 10-minute human sessions remain unverified. Do not label full mobile device support certified on emulation alone.
Evidence: ../evidence/v268.
