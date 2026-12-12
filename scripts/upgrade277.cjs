'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const vm = require('node:vm'), assert = require('node:assert/strict');
const hash = s => crypto.createHash('sha256').update(s).digest('hex');

module.exports = function upgrade277(out) {
  const read = n => fs.readFileSync(path.join(out, n), 'utf8');
  const write = (n, s) => fs.writeFileSync(path.join(out, n), s);
  const source = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
  function once(s, from, to) {
    assert.equal(s.split(from).length - 1, 1, 'V277 anchor: ' + from.slice(0, 100));
    return s.replace(from, () => to);
  }

  const preset = source('quick-race277.js'), startup = source('race-start277.js'), hud = source('race-hud277.js');
  for (const [name, src] of [['quick-race277.js', preset], ['race-start277.js', startup], ['race-hud277.js', hud]]) {
    new vm.Script(src, { filename: name });
    write(name, src);
  }
  const url = (n, src) => './' + n + '?v=' + hash(src).slice(0, 12);
  const style = read('landing274.css') + '\n' + source('ui277.css');
  write('landing274.css', style);
  let entry = once(read('index.html'), './quick-race277.js', url('quick-race277.js', preset));
  entry = entry.replace(/\.\/landing274\.css\?v=[a-f0-9]+/, url('landing274.css', style));
  write('index.html', entry);

  let html = read('game.html');
  const old = html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
  assert(old, 'V277 engine reference');
  let engine = read(old);
  const edit = (from, to) => { engine = once(engine, from, to); };
  edit("window.REDLINE_RELEASE='v276-combat-cinematic';", "window.REDLINE_RELEASE='v277-first-race';");
  html = html.replace(/<title>[^<]+<\/title>/, '<title>REDLINE — Flight Deck</title>');
  html = once(html, '</head>', '<script src="' + url('quick-race277.js', preset) + '"></script><script src="' + url('race-start277.js', startup) + '"></script><script src="' + url('race-hud277.js', hud) + '"></script><style>' + source('race-start277.css') + '</style></head>');
  const panel = '<div id="r277-race-start" hidden role="status"><div><strong><i aria-hidden="true">///</i>REDLINE</strong><p>Preparing the starting grid…</p></div></div>';
  html = once(html, '<script src="./' + old + '"></script>', panel + '<script src="./' + old + '"></script>');

  edit("const REDLINE_WORLD = (()=>{", "const r277Quick=window.REDLINE_QUICK277;const r277BootQuick=r277Quick.requested(location.search);let r277SoloQuick=false;const r277Start=window.REDLINE_RACE_START277;\nconst REDLINE_WORLD = (()=>{if(r277BootQuick)return r277Quick.preset.course;");
  edit('function rivalLevel154(){try', 'function rivalLevel154(){if(r277SoloQuick&&!REDLINE_ONLINE.isRacing)return r277Quick.rival;try');
  edit('function rivalDifficulty154(){try', 'function rivalDifficulty154(){if(r277SoloQuick&&!REDLINE_ONLINE.isRacing)return r277Quick.rival;try');
  edit('let openPanel=null,prePanelMode=null;', 'let r277Prior=null;\n let openPanel=null,prePanelMode=null;');
  edit('JSON.stringify(restore?{...config,...restore}:config)', 'JSON.stringify(restore?{...config,...restore}:r277Quick.withoutPreset(config,r277Prior))');
  edit('function show(screen){if', `function show(screen){
  if(screen!=='race'&&r277Start.active)r277Start.finish();
  if(r277SoloQuick&&!['race','loading','results','settings','controls'].includes(screen)){
   Object.assign(config,r277Prior);r277Prior=null;r277SoloQuick=false;
   const url=new URL(location.href);url.searchParams.delete('quick');historyReplace277(url);
   applySettings();
  }
  if`);
  edit(' function readyUp(){', ` function historyReplace277(url){try{window.history.replaceState(null,'',url);}catch{}}
 function prepareQuick277(){if(!r277SoloQuick){r277Prior=r277Quick.start(config);r277SoloQuick=true;REDLINE_S4.clear();}}
 function readyUp(){`);
  const beforeShow = "sessionStorage.removeItem('redline159.target');show((['landing'";
  edit(beforeShow, "sessionStorage.removeItem('redline159.target');if(r277BootQuick&&!REDLINE_ONLINE.active&&sessionStorage.getItem('redline_v27_launch_after_world_swap')!=='1'){launch();return;}show((['landing'");
  edit('return {init,config,rankThumb:', 'return {init,config,prepareQuick277,rankThumb:');
  edit("window.REDLINE_MENU166=false;window.REDLINE_MOBILE266?.mark('world');", "window.REDLINE_MENU166=false;if(r277BootQuick)redlineUI.prepareQuick277();window.REDLINE_MOBILE266?.mark('world');");
  // On a failed or cancelled quick start, present the untouched normal configuration.
  edit("window.REDLINE_BOOT_PHASE='game-ready';window.REDLINE_MOBILE266?.clear();document.getElementById('rlBootCurtain')", "window.REDLINE_BOOT_PHASE='game-ready';if(redlineUI.current!=='loading')window.REDLINE_MOBILE266?.clear();document.getElementById('rlBootCurtain')");
  // The engine updates the chase pose on its first simulation step. Keep stale
  // canvas/HUD pixels behind a cover until that step and a real draw have run.
  edit("last=performance.now();show('race');if(config.autoPointerLock)requestPointer();", "last=performance.now();r277Start.begin(persistent);show('race');if(config.autoPointerLock&&!r277SoloQuick)requestPointer();");
  edit("const updateMs=performance.now()-tUpdate;", "if(r277Start.active&&(!stepResult.steps||cameraRigReset)){requestAnimationFrame(loop);return;}\n    const updateMs=performance.now()-tUpdate;");
  edit("redlineRenderInterpolated(dt,stepResult.alpha);r248PauseRenderAt=n;", `redlineRenderInterpolated(dt,stepResult.alpha);r248PauseRenderAt=n;
      if(r277Start.active&&Rn.info.render.calls>0){
       redlineUI.frame(.08);
       const cameraReady=[cam.position.x,cam.position.y,cam.position.z,cam.quaternion.w].every(Number.isFinite);
       if(r277Start.reveal({simulated:stepResult.steps>0,cameraReady,drawn:true})&&r277SoloQuick){
        try{const url=new URL(location.href);url.searchParams.delete('quick');window.history.replaceState(null,'',url);}catch{}
       }
      }`);
  edit("function launch(){r263Recovery.close();", "function launch(){r277Start.finish();r263Recovery.close();");
  const labelsStart = "  $('rlSprintSplit').textContent=sprintMode()?";
  const labelsEnd = "$('rlRaceTime').textContent=fmt(raceT);";
  const a = engine.indexOf(labelsStart), b = engine.indexOf(labelsEnd, a);
  assert(a >= 0 && b > a && b - a < 1100, 'V277 HUD label anchors');
  engine = engine.slice(0, a) + `  const hud277=window.REDLINE_RACE_HUD277,sprint277=sprintMode();
  hud277.paint($,hud277.progress({lap,laps:sprintMaxLaps(),gate,gates:sprintGateCount(),sprint:sprint277,
   sectorLaps:sector153?Math.ceil(sector153.plan.indices.length/GATES.length):null,
   splitLabel:REDLINE_ONLINE.isRacing?REDLINE_RAVEN.prettyDelta(lapT,PB):REDLINE_S2.splitLabel(),
   sectorText:sprint277&&sectorSplits.length?'SECTOR '+sectorSplits.length+' '+fmt(sectorSplits.at(-1)):''}));
  document.body.classList.toggle('rl-raven',sprint277);
  ` + engine.slice(b);
  new vm.Script(engine, { filename: old });
  const next = 'assets/engine163/' + hash(engine).slice(0, 24) + '.js';
  write(next, engine);
  fs.unlinkSync(path.join(out, old));
  write('game.html', once(html, old, next));
};
