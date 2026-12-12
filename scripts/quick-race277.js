/* The onboarding preset is scoped to a solo run, not saved pilot preferences. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.REDLINE_QUICK277 = api;
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';
  const preset = Object.freeze({
    course: 'raven', model: 'kestrel', bots: 3, handlingMode: 'easy',
    beginnerAssist: true, aimAssist: false, view: 0, autoPointerLock: false
  });
  const rival = 'cadet';
  const route = './game.html?quick=1';
  function requested(search) {
    const q = new URLSearchParams(search);
    return q.get('quick') === '1' && !['room', 'rankings', 'ghost', 'menu', 'code', 'token_hash'].some(k => q.has(k));
  }
  function start(config) {
    const before = Object.fromEntries(Object.keys(preset).map(key => [key, config[key]]));
    Object.assign(config, preset);
    return before;
  }
  function withoutPreset(config, before) { return before ? { ...config, ...before } : config; }
  return Object.freeze({ preset, rival, route, requested, start, withoutPreset });
});
