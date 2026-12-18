/* Release transition guard. Keep one visible curtain through local flight route,
   world preparation and the already-validated V277 first-race-frame boundary. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');

function once(source, before, after) {
 const a=source.indexOf(before);
 assert(a>=0 && source.indexOf(before,a+before.length)<0,'V280 transition patch anchor: '+before.slice(0,160));
 return source.slice(0,a)+after+source.slice(a+before.length);
}

module.exports=function upgrade280Transitions(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8');
 const write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let html=read('game.html');
 const old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
 assert(old,'V280 game transition engine reference');
 let engine=read(old);
 const edit=(before,after)=>{engine=once(engine,before,after);};

 html=once(html,'id="rlScreens" role="region"','id="rlScreens" inert role="region"');
 html=once(html,"if(!curtain||curtain.classList.contains('rl-boot-done'))return;",
  "if(!curtain||curtain.classList.contains('rl-boot-done')||document.body.dataset.r280FlightHandoff==='true')return;");
 html=once(html,'</head>',`<style id="rl280-flight-handoff">
#rlScreens[inert] {visibility:hidden !important}
body[data-r277-race-starting] #maphud {visibility:hidden !important}
body[data-r280-flight-handoff] #rlBootCurtain {z-index:2147483000 !important;transition:none !important}
#rlBootCurtain.rl-boot-done {display:none !important}
body[data-r280-flight-handoff] :is(#rlScreens,#rlPersistent,#maphud,#navPointer,#laserAimIndicator,#r278-ready,#r278-line,#r277-race-start) {visibility:hidden !important}
</style></head>`);

 edit("const r277Quick=window.REDLINE_QUICK277;",`const r280Handoff=(()=>{
 const curtain=document.getElementById('rlBootCurtain');
 const progress=document.getElementById('rl161BootProgress');
 const readyDialog=document.getElementById('r278-ready');
 let active=false;
 function begin(){
  if(active)return;
  active=true;document.body.dataset.r280FlightHandoff='true';
  if(readyDialog)readyDialog.inert=true;
  curtain?.classList.remove('rl-boot-done');
  if(progress)progress.textContent='Preparing selected race and aircraft…';
 }
 function finish(focusReady=false){
  if(!active)return;
  active=false;curtain?.classList.add('rl-boot-done');delete document.body.dataset.r280FlightHandoff;
  if(readyDialog){
   readyDialog.inert=false;
   if(focusReady&&!readyDialog.hidden)readyDialog.querySelector('[data-r278-start]')?.focus({preventScroll:true});
  }
 }
 return {begin,finish,get active(){return active;}};
})();
const r277Quick=window.REDLINE_QUICK277;`);
 // The bootstrap event binder must not render a landing screen before the
 // verified session and URL/storage launch intent are known.
 edit("\nshow('landing');}\n return {init,config,prepareQuick277,", "\n}\n return {init,config,prepareQuick277,");
 edit("if(r264Blocked()||REDLINE_BINDINGS.isCapturing())return;", "if(r280Handoff.active||!document.getElementById('rlBootCurtain')?.classList.contains('rl-boot-done'))return;\n if(r264Blocked()||REDLINE_BINDINGS.isCapturing())return;");
 edit("const playing=screen==='race';if(!playing&&openPanel)",`const playing=screen==='race';
  if(screen==='loading')r280Handoff.begin();
  screens.inert=playing||screen==='loading';
  if(!playing&&openPanel)`);
 edit("if(!playing){screens.innerHTML=head()+", "if(!playing&&screen!=='loading'){screens.innerHTML=head()+");
 edit("if(!playing)window.REDLINE_MOBILE_CONTROLS?.setActive?.(false);",
  "if(!playing){window.REDLINE_MOBILE_CONTROLS?.setActive?.(false);if(screen!=='loading')r280Handoff.finish();}");
 edit("catch{}save();REDLINE_NAV166('course');return;}if(window.REDLINE_SESSION159",
  "catch{}save();r280Handoff.begin();screens.inert=true;REDLINE_NAV166('course');return;}if(window.REDLINE_SESSION159");

 const prior="if(r277BootQuick&&!REDLINE_ONLINE.active&&sessionStorage.getItem('redline_v27_launch_after_world_swap')!=='1'){launch();return;}show((['landing'";
 edit(prior,`const localLaunch280=sessionStorage.getItem('redline_v27_launch_after_world_swap')==='1';
  if(r277BootQuick&&!REDLINE_ONLINE.active&&!localLaunch280){launch();return;}
  // A stored local intent can coexist with a room handoff or a reconnect.
  // Don't bypass the legacy online resume path in those mixed cases.
  const mixedOnline280=localLaunch280&&(
   REDLINE_ONLINE.active||['multiplayer','ranked','casual'].includes(target159)||
   ['redline_v128_online_after_swap','redline_v27_online_after_swap','redline_v37_session'].some(k=>sessionStorage.getItem(k))||
   /(?:^|[?&])(?:room|rankings|ghost)(?:=|&|$)/.test(location.search)
  );
  if(localLaunch280&&!mixedOnline280&&!REDLINE_ONLINE.isRacing&&sessionStorage.getItem('redline_stage2_open_replay')!=='1'){
   sessionStorage.removeItem('redline_v27_launch_after_world_swap');
   let selection280=null;
   try{selection280=JSON.parse(sessionStorage.getItem('redline_s4_pending')||'null');}catch(_){}
   sessionStorage.removeItem('redline_s4_pending');REDLINE_S4.restore(selection280);
   if(REDLINE_S4.selection()?.mode==='daily')REDLINE_S2.setGhost('off');
   launch();return;
  }
  show((['landing'`);
 edit("if(r277Start.reveal({simulated:stepResult.steps>0,cameraReady,drawn:true})&&r277SoloQuick){",
  "const revealed280=r277Start.reveal({simulated:stepResult.steps>0,cameraReady,drawn:true});\n       if(revealed280)r280Handoff.finish(true);\n       if(revealed280&&r277SoloQuick){");
 edit("if(redlineUI.current!=='loading')window.REDLINE_MOBILE266?.clear();document.getElementById('rlBootCurtain')?.classList.add('rl-boot-done');",
  "if(redlineUI.current!=='loading')window.REDLINE_MOBILE266?.clear();if(!r280Handoff.active)document.getElementById('rlBootCurtain')?.classList.add('rl-boot-done');");

 new vm.Script(engine,{filename:old});
 const next='assets/engine163/'+crypto.createHash('sha256').update(engine).digest('hex').slice(0,24)+'.js';
 html=once(html,old,next);
 write(next,engine);write('game.html',html);
 if(next!==old)fs.unlinkSync(path.join(out,old));
};
