'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const base=path.resolve(process.argv[2]||'dist159');
const html=readFileSync(path.join(base,'game.html'),'utf8');
const engine=readFileSync(path.join(base,html.match(/assets\/engine163\/[0-9a-f]{24}\.js/)[0]),'utf8');
const readyStart=engine.indexOf(' function readyUp(){'),initStart=engine.indexOf(' function init(){',readyStart);
const ready=engine.slice(readyStart,initStart);
assert(ready.startsWith(' function readyUp(){')&&ready.length<12000,'assembled readyUp source exists');
function trace(seed={}, {quick=false, active=false, racing=false, search='', menu=true}={}){
 const state=new Map(Object.entries(seed)), actions=[];
 const context={
  sessionStorage:{getItem:k=>state.get(k)||null,removeItem:k=>state.delete(k)},
  window:{REDLINE_SESSION159:{snapshot:()=>({guest:true,authenticated:false})},REDLINE_MENU166:menu},
  REDLINE_ONLINE:{active,isRacing:racing,validSharedGhost:()=>false,resume:()=>{actions.push('resume');return Promise.resolve();}},
  REDLINE_S4:{restore:v=>actions.push(['restore',v]),selection:()=>null},
  REDLINE_S2:{open:()=>actions.push('replay'),setGhost:()=>{}},
  location:{hash:'',search},document:{getElementById:()=>null,body:{classList:{add:()=>{}}}},
  applySettings:()=>{},r224ScopeCareer:()=>{},r277BootQuick:quick,ready:false,mode:'',
  show:s=>actions.push('show:'+s),go:s=>actions.push('go:'+s),launch:()=>actions.push('launch'),
  setTimeout:cb=>queueMicrotask(cb),URLSearchParams,current:'loading',rl159LoadGeneration:0,
 };
 vm.runInNewContext(ready+'\nreadyUp()',context);
 return {actions,state};
}

async function mixed(){
 const seed={'redline_v27_launch_after_world_swap':'1','redline_s4_pending':'null'};
 const cases=[
  ['room link',seed,{search:'?room=ABCD123456'},['show:multiplayer']],
  ['rankings link',seed,{search:'?rankings=1'},['show:multiplayer']],
  ['ghost link',seed,{search:'?ghost=1'},['show:multiplayer']],
  ['current online world swap',{...seed,'redline_v128_online_after_swap':'1'},{},['show:multiplayer']],
  ['legacy online world swap',{...seed,'redline_v27_online_after_swap':'1'},{},['show:multiplayer']],
  ['recoverable saved online room',{...seed,'redline_v37_session':'{"code":"ABCD123456","id":"pilot","secret":"test"}'},{menu:false},['show:loading','resume','show:multiplayer']],
 ];
 const traces=cases.map(([name,seed,opts,expected])=>({name,result:trace(seed,opts),expected}));
 await Promise.resolve();await Promise.resolve();
 for(const {name,result,expected} of traces)assert.deepEqual(result.actions,expected,name+' must not mount a detour screen');
}
if(process.argv.includes('--mixed-only')){
 mixed().then(()=>console.log('V280_TRANSITIONS_MIXED_PASS')).catch(e=>{console.error(e);process.exitCode=1;});
}else{
const local=trace({'redline159.target':'solo','redline_v27_launch_after_world_swap':'1','redline_s4_pending':'{"mode":"trial"}'});
assert.deepEqual(JSON.parse(JSON.stringify(local.actions)),[['restore',{mode:'trial'}],'launch'],
 'pending local race must bypass all fallback menu mounts');
assert(!local.state.has('redline_v27_launch_after_world_swap'),'world-swap flag consumed');
assert(!local.state.has('redline_s4_pending'),'pending selection consumed');
assert.deepEqual(trace({'redline159.target':'solo'}).actions,['show:solo'],'normal Hangar still opens');
assert.deepEqual(trace({}, {quick:true}).actions,['launch'],'direct Quickplay/Weekly still launches');
assert.deepEqual(trace({'redline_stage2_open_replay':'1','redline_v27_launch_after_world_swap':'1'}).actions,
 ['show:course','replay'],'explicit replay keeps original priority');
assert.match(html,/body\[data-r280-flight-handoff\][^}]*#maphud[^}]*visibility:hidden !important/,'external minimap hidden during hold');
assert.match(html,/id="rlScreens" inert/,'game menu inaccessible before router mounts intended screen');
assert.match(engine,/if\(revealed280\)r280Handoff\.finish\(true\)/,'only confirmed first draw reveals the race');
assert.match(engine,/if\(!r280Handoff\.active\)document\.getElementById\('rlBootCurtain'\)\?\.classList\.add\('rl-boot-done'\)/,'world-ready does not reveal in-progress launch');
const menuInit=engine.slice(initStart,engine.indexOf(" return {init,config,prepareQuick277,beginSharedRacePresentation:"));
assert(menuInit.startsWith(' function init(){')&&menuInit.length<3000,'compiled menu initialization');
assert(!menuInit.includes("show('landing')"),'init binds events without mounting a fallback landing page');
assert(engine.includes("if(r280Handoff.active||!document.getElementById('rlBootCurtain')?.classList.contains('rl-boot-done'))return;"),'gameplay hotkeys respect the boot and frame gate');
const malformed=trace({'redline_v27_launch_after_world_swap':'1','redline_s4_pending':'{broken'});
assert.deepEqual(JSON.parse(JSON.stringify(malformed.actions)),[['restore',null],'launch'],
 'malformed stored selection fails back to the default without rendering an unrelated screen');
const lifecycle=engine.slice(engine.indexOf('const r280Handoff='),engine.indexOf('const r277Quick='));
assert(lifecycle.startsWith('const r280Handoff=')&&lifecycle.length<2100,'compiled handoff lifecycle');
const dataset={}, classes=new Set(['rl-boot-done']), progress={}, focused=[], releaseCalls=[];
const elements={
 rlBootCurtain:{dataset:{},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}},
 rl161BootProgress:progress,
 'r278-ready':{hidden:false,inert:false,querySelector:s=>({focus:o=>focused.push([s,o.preventScroll])})},
};
const handoff=vm.runInNewContext(lifecycle+'\nr280Handoff',{document:{body:{dataset},getElementById:id=>elements[id]},window:{REDLINE_ENTRY290:{end:reveal=>releaseCalls.push(reveal)}}});
handoff.begin();
assert.equal(handoff.active,true);
assert.equal(dataset.r280FlightHandoff,'true');
assert.equal(elements['r278-ready'].inert,true,'the hidden Ready action cannot receive focus');
assert(!classes.has('rl-boot-done'));
assert.match(progress.textContent,/Preparing/);
assert.deepEqual(focused,[]);
handoff.finish(true);
assert.equal(handoff.active,false);
assert.equal(dataset.r280FlightHandoff,undefined);
assert.equal(elements['r278-ready'].inert,false);
assert(classes.has('rl-boot-done'));
assert.deepEqual(JSON.parse(JSON.stringify(focused)),[['[data-r278-start]',true]],'Ready focuses only after the drawn frame');
handoff.begin();
handoff.finish();
assert.equal(focused.length,1,'menu recovery does not steal focus back to Ready');
mixed().then(()=>console.log('V280_TRANSITIONS_PASS', 'route priority, malformed flags, HUD isolation, draw gate, mixed online intents')).catch(e=>{console.error(e);process.exitCode=1;});
}
