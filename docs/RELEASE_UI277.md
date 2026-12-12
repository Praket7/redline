# V277: Quick Race and clean startup

- The landing menu puts Play first, opening Race Setup. Quickplay directly below it starts an offline Raven Sprint AI race in the Kestrel X4 with Easy handling, flight assist and three Cadet rivals. Race Setup and the existing Ranked, Career, Hangar and Casual entry points are still present.
- The preset applies to this run, including restarts, without replacing the saved aircraft, circuit, handling, rival difficulty or input preferences. Opening Race Setup restores the player's prior choices.
- The first visible race frame is gated on a real simulation step, an initialized camera and a rendered scene. Lap, gate and timing readouts are painted before removing the cover.
- The current preset, first-frame presentation and HUD labels are separate small modules. The existing engine pipeline, course geometry, physics compatibility and multiplayer backend are unchanged.

See [Development](DEVELOPMENT.md) for the deterministic and rendered browser tests. Touch layout is exercised with browser emulation; it is not a claim of physical-device performance or live authenticated multiplayer qualification.
