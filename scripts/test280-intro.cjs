'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const html = src('ui274-landing.html');
const runtime = src('landing274.js');
const head = html.split('</head>')[0];
const inline = [...head.matchAll(/<script(?:\s[^>]+)?>([^<]*(?:<(?!\/script>)[^<]*)*)<\/script>/g)].map(x => x[1]);
const style = head.match(/<style id="r280-entry-paint">([^<]+)<\/style>/)?.[1];
assert(style?.includes('.r280-intro-pending .attract{visibility:hidden}'), 'homepage must hide the attract screen before deferred scripts');
assert(style?.includes('background:#000'), 'first-paint holding state must match the existing black intro');
const boot = inline.find(x => x.includes('REDLINE_INTRO_PAINT280'));
assert(boot && head.indexOf(boot) < head.indexOf('defer src="./landing274.js'), 'first-paint policy must execute before deferred homepage runtime');
function page({reduce=false, saveData=false, homeReturn=false, storageThrows=false, search=''}={}) {
  const classes = new Set(), timers = new Map(), navigations = []; let next = 0, mutatedStorage = false;
  const window = {};
  vm.runInNewContext(boot, {
    window, URLSearchParams,
    document:{documentElement:{classList:{add:v=>classes.add(v), remove:v=>classes.delete(v)}}},
    location:{search,hash:'',replace:v=>navigations.push(v)},
    matchMedia:()=>({matches:reduce}), navigator:{connection:{saveData}},
    sessionStorage:{getItem:()=>{if(storageThrows) throw Error('blocked'); return homeReturn?'1':null;},removeItem:()=>{mutatedStorage=true;}},
    setTimeout:(fn,delay)=>{timers.set(++next,{fn,delay});return next;},
    clearTimeout:id=>timers.delete(id)
  });
  return {classes,timers,navigations,gate:window.REDLINE_INTRO_PAINT280,mutatedStorage};
}
const fresh = page();
assert(fresh.classes.has('r280-intro-pending'), 'fresh entry hides menu before the runtime');
assert.equal(fresh.gate.mode, 'pending');
const timer = [...fresh.timers.values()][0];
assert(timer && timer.delay <= 3500, 'blocked scripts cannot strand the player behind the first-paint state');
timer.fn();
assert.equal(fresh.gate.mode, 'expired');
assert(!fresh.classes.has('r280-intro-pending'), 'blocked runtime fails open');
assert(fresh.classes.has('r280-intro-expired') && html.includes('id="r280-entry-recovery"'), 'blocked runtime offers a direct race-setup link');
assert(html.includes('<noscript>'), 'disabled scripting must explain why the game is unavailable');
for (const options of [{reduce:true},{saveData:true},{homeReturn:true}]) {
  const bypass = page(options);
  assert(!bypass.classes.has('r280-intro-pending'), 'internal/reduced-data/reduced-motion route paints menu directly');
  assert(!bypass.mutatedStorage, 'existing runtime owns consuming navigation marker');
}
const inaccessibleStorage = page({storageThrows:true});
assert(inaccessibleStorage.classes.has('r280-intro-pending'), 'blocked storage must not defeat a fresh intro');
const installed = page();
installed.gate.claim();
assert(!installed.timers.size, 'claimed intro uses its existing media timeout rather than revealing an incomplete race screen');
assert(installed.classes.has('r280-intro-pending'), 'claiming the gate must not reveal the menu');
installed.gate.release();
assert(!installed.classes.has('r280-intro-pending'), 'portal, skip and media-error cleanup can reveal the menu');
assert(page({search:'?entry=ranked'}).navigations[0]?.includes('account.html?entry=ranked'), 'legacy entry targets still route to account');
assert(runtime.includes("entryPaint?.mode==='expired'"), 'late runtime must not interrupt a visible fail-open menu');
assert(runtime.includes('entryPaint?.claim()'), 'runtime claims the startup gate once its own watchdog exists');
assert((runtime.match(/entryPaint\?\.release\(\)/g)||[]).length >= 3, 'portal, cleanup, and bypass must release the gate');
new vm.Script(runtime);
console.log('INTRO280_SOURCE_PASS fresh, timer, reduced motion, save-data, history, pending, claim, release, legacy route and JS parse');

