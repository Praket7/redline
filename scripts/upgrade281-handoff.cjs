'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function upgrade281Handoff(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const once=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'V281 race handoff anchor: '+a.slice(0,100));return s.replace(a,()=>b);};
 let html=read('game.html');
 const old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old,'V281 engine reference');
 let engine=read(old);
 const edit=(a,b)=>{engine=once(engine,a,b);};
 // UI skins set the reticle itself to visibility:visible. A hidden ancestor
 // alone therefore doesn't guarantee the startup facade covers the race.
 html=once(html,'</head>',`<style id="r281-race-handoff">
html body[data-r280-flight-handoff]:not(:has(#rlFatalRecovery)) #rlBootCurtain {display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}
html body:is([data-r277-race-starting],[data-r280-flight-handoff]) :is(#maphud#maphud,#rlReticle#rlReticle,#rlPersistent#rlPersistent,#navPointer#navPointer,#laserAimIndicator#laserAimIndicator,#r188-threat#r188-threat,#rlRecoveryNotice#rlRecoveryNotice) {display:none!important}
html body:not(.rl-play) :is(#maphud#maphud,#rlReticle#rlReticle,#laserAimIndicator#laserAimIndicator){display:none!important}
#r277-race-start:not([hidden]){z-index:2147482999!important;background:radial-gradient(ellipse at 50% 42%,#172531,#080d15 65%)}
</style></head>`);
 html=once(html,"const now=Date.now();if(now-lastNotice<7000)return;lastNotice=now;","if(document.body?.matches('[data-r280-flight-handoff],[data-r277-race-starting]'))return;\n  const now=Date.now();if(now-lastNotice<7000)return;lastNotice=now;");
 html=once(html,'<strong><i aria-hidden="true">///</i>REDLINE</strong><p>Preparing the starting grid…</p>','<strong>REDLINE</strong><p>Preparing the starting grid…</p>');
 // A normal launch can cross a page navigation and no longer has the click
 // activation. A pointer-lock denial is not a service failure; the player
 // can capture the mouse on a real gesture after the grid is visible.
 edit("if(window.REDLINE_MOBILE_CONTROLS?.available)return;\n  try{Rn.domElement.requestPointerLock?.()}catch(e){}",`if(window.REDLINE_MOBILE_CONTROLS?.available||document.pointerLockElement===Rn.domElement||navigator.userActivation?.isActive===false)return;
  try{Rn.domElement.requestPointerLock?.()?.catch?.(()=>updateMouseUnlocked());}catch{updateMouseUnlocked();}`);
 assert.equal(engine.split('if(!locked)Rn.domElement.requestPointerLock?.();').length,3,'V281 manual pointer gestures');
 engine=engine.replaceAll('if(!locked)Rn.domElement.requestPointerLock?.();','if(!locked)redlineUI.requestPointer();');
 edit("mode='run';try{Rn.domElement.requestPointerLock?.();}catch(e){}", "mode='run';redlineUI.requestPointer();");
 // Each local countdown owns its remaining presentation time. In particular,
 // no warmup, failed draw, hidden-tab gap, or long first frame can spend it.
 // Server-authoritative countdowns still use their original server timestamps.
 edit("if(mode=='count'&&!r278Ready.armed){const onlineCountdown=REDLINE_ONLINE.isRacing?REDLINE_ONLINE.countdownRemain():null;cd=onlineCountdown!==null?Math.max(0,onlineCountdown):Math.max(0,(window.REDLINE_COUNT162.until-performance.now())/1000);if(cd<=0)",
  "if(mode=='count'&&!r278Ready.armed){if(REDLINE_ONLINE.isRacing){const onlineCountdown=REDLINE_ONLINE.countdownRemain();cd=onlineCountdown!==null?Math.max(0,onlineCountdown):Math.max(0,(window.REDLINE_COUNT162.until-performance.now())/1000);}if(cd<=0)");
 edit('const stepResult=redlineSimulateFrame(rawDt);','const localCountFrame281=mode===\'count\'&&!r278Ready.armed&&!r277Start.active&&!r280Handoff.active&&!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing;\n    const stepResult=redlineSimulateFrame(rawDt);');
 edit('r279DrawAt=n;r279Draws++;r248PauseRenderAt=n;','r279DrawAt=n;r279Draws++;r248PauseRenderAt=n;\n      if(localCountFrame281&&mode===\'count\'&&Rn.info.render.calls>0&&Rn.getRenderTarget()===null&&!Rn.getContext().isContextLost())cd=Math.max(0,cd-Math.min(rawDt,.10));');
 edit('if(r277Start.active&&Rn.info.render.calls>0){','if(r277Start.active&&Rn.info.render.calls>0&&Rn.getRenderTarget()===null&&!Rn.getContext().isContextLost()){');
 edit("mode='count';cd=3.2;goUntil=0;REDLINE_SIM_CLOCK.reset();last=performance.now();r277Start.begin(persistent);","mode='count';cd=REDLINE_ONLINE.isRacing||REDLINE_SHARED_WORLD.racing?3.2:3;goUntil=0;REDLINE_SIM_CLOCK.reset();last=performance.now();document.getElementById('rlRecoveryNotice')?.remove();r277Start.begin(persistent);");
 edit('r278ReadyOnce=true;r278StorePace();cd=3.2;','r278ReadyOnce=true;r278StorePace();cd=3;');
 new vm.Script(engine,{filename:'race-handoff281.js'});
 const next='assets/engine163/'+crypto.createHash('sha256').update(engine).digest('hex').slice(0,24)+'.js';
 write(next,engine);write('game.html',once(html,old,next));if(next!==old)fs.unlinkSync(path.join(out,old));
};
