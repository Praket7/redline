/* Keep startup presentation separate from the simulation and the race HUD. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.REDLINE_RACE_START277 = factory(document);
})(typeof window === 'undefined' ? globalThis : window, function createRaceStart(doc) {
  'use strict';
  let active = false;
  let surface = null;
  function finish() {
    active = false;
    if (surface) surface.inert = false;
    surface = null;
    delete doc.body.dataset.r277RaceStarting;
    doc.getElementById('r277-race-start').hidden = true;
  }
  function begin(hud) {
    active = true;
    surface = hud;
    hud.inert = true;
    doc.body.dataset.r277RaceStarting = 'true';
    doc.getElementById('r277-race-start').hidden = false;
  }
  function reveal(frame) {
    if (!active || !frame.simulated || !frame.cameraReady || !frame.drawn) return false;
    finish();
    return true;
  }
  return Object.freeze({ begin, finish, reveal, get active() { return active; } });
});
