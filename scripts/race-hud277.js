/* Race progress labels are derived from the actual event, never static startup text. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.REDLINE_RACE_HUD277 = api;
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';
  const two = n => String(n).padStart(2, '0');
  function progress({ lap, laps, gate, gates, sprint, sectorLaps, splitLabel, sectorText }) {
    const gateLabel = 'GATE ' + Math.min(gate + 1, gates) + ' / ' + gates;
    return {
      lap: two(sectorLaps == null ? Math.min(lap, laps) : lap),
      laps: '/ ' + two(sectorLaps ?? laps),
      gates: sprint ? gateLabel + ' · ' + (sectorText || 'CHASE FOUR GATES') : gateLabel,
      split: splitLabel,
    };
  }
  function paint(lookup, labels) {
    lookup('rlLap').textContent = labels.lap;
    lookup('rlLapTotal').textContent = labels.laps;
    lookup('rlSprintSplit').textContent = labels.gates;
    lookup('rlSprintDelta').textContent = labels.split;
  }
  return Object.freeze({ progress, paint });
});
