'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,'V291 arrival anchor: '+a.slice(0,120));return s.replace(a,()=>b);};
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0],e=read(old);
 const edit=(a,b)=>{e=patch(e,a,b);};
 const runtime=fs.readFileSync(path.join(__dirname,'arrival291-runtime.js'),'utf8');
 html=patch(html,'</head>',`<style id="r291-arrival-style">
 html body[data-r291-arrival] :is(#r277-race-start,#r278-ready,#r278-line,#rlPersistent,#rlCountdown,#maphud,#navPointer,#rlReticle,#laserAimIndicator,#rlCockpitVis,#rl48TouchControls){visibility:hidden!important;pointer-events:none!important}
 html body[data-r291-arrival] #r277-race-start:not([hidden]){display:none!important}
 </style></head>`);
 edit('function finish(focusReady=false){','function finish(focusReady=false,deferReady291=false){');
 edit('readyDialog.inert=false;\n   if(focusReady&&!readyDialog.hidden)', 'readyDialog.inert=deferReady291;\n   if(focusReady&&!deferReady291&&!readyDialog.hidden)');
 edit('// Lightweight real frame CPU timings',runtime+'\n// Lightweight real frame CPU timings');
 // FPV exterior pass: keep cockpit meshes/instruments out of the shot, reusing
 // each vehicle rig's original first-person camera for the final position.
 edit('const cabin=redlineActiveAirframe()===\'delorean\'', "const cabin=!r291Exterior()&&redlineActiveAirframe()==='delorean'");
 edit("const live=redlineUI.current==='race'&&(mode==='run'||mode==='count')&&redlineUI.config.view===1;", "const live=!r291Exterior()&&redlineUI.current==='race'&&(mode==='run'||mode==='count')&&redlineUI.config.view===1;");
 const fleetAt=e.indexOf('function r192Update('),fleetEnd=e.indexOf("document.body.classList.toggle('rl192-fleet-cabin'",fleetAt);
 assert(fleetAt>0&&fleetEnd>fleetAt);
 const fleet=e.slice(fleetAt,fleetEnd);
 assert(fleet.includes('redlineUI.config.view===1'));
 e=e.slice(0,fleetAt)+fleet.replace('redlineUI.config.view===1','!r291Exterior()&&redlineUI.config.view===1')+e.slice(fleetEnd);
 edit(' updateDeLoreanRace(dt);r192Update(dt);\n if(IRON&&ironRuntime)', ' updateDeLoreanRace(dt);r192Update(dt);\n const pose291=r291Apply();try{\n if(IRON&&ironRuntime)');
 edit('  if(reuseUltraShadows)Rn.shadowMap.autoUpdate=false;\n }\n}\n', '  if(reuseUltraShadows)Rn.shadowMap.autoUpdate=false;\n }\n }finally{r291Restore(pose291);}\n}\n');
 edit('    const tRender=performance.now();','    r291Prepare(n);\n    const tRender=performance.now();');
 edit("       const revealed280=r277Start.reveal({simulated:stepResult.steps>0,cameraReady,drawn:true});\n       if(revealed280)r280Handoff.finish(true);",
 `       let revealed280=false;
       const warmed291=r291Arrival.warming&&cameraReady;
       if(warmed291){r291Arrival.primed=true;r291Arrival.warming=false;}
       if(r291Arrival.active&&cameraReady&&!r291Arrival.open){
        // Handoff only after the actual cinematic view reached the onscreen framebuffer.
        r291Arrival.open=true;r291Arrival.started=performance.now();r291Arrival.prev=r291Arrival.started;r291Arrival.animated=0;
        document.body.dataset.r291Arrival='true';window.REDLINE_MOBILE_CONTROLS?.setActive?.(false);
        r280Handoff.finish(true,true);
        r291Arrival.delay=window.REDLINE_ENTRY290?.revealDelay?.()||0;r291Arrival.prev=r291Arrival.started+r291Arrival.delay;
       }
       if(!warmed291&&(!r291Arrival.active||r291Arrival.t>=1))
        revealed280=r277Start.reveal({simulated:stepResult.steps>0,cameraReady,drawn:true});
       if(revealed280)r280Handoff.finish(true);
       if(revealed280&&r291Arrival.active){
        r291Finish();window.REDLINE_COUNT162.active=false;
        const ready=document.getElementById('r278-ready');
        if(ready){ready.inert=false;if(!ready.hidden)ready.querySelector('[data-r278-start]')?.focus({preventScroll:true});}
       }`);
 edit(" if(r280Handoff.active||!document.getElementById('rlBootCurtain')?.classList.contains('rl-boot-done'))return;",
 " if(r280Handoff.active||!document.getElementById('rlBootCurtain')?.classList.contains('rl-boot-done'))return;\n if(r291Arrival.active)return;");
 edit("   redlineUI?.current==='race' && (mode==='run'||mode==='count') && !redlineUI.racePanelOpen?.()",
 "   !r291Arrival.active && redlineUI?.current==='race' && (mode==='run'||mode==='count') && !redlineUI.racePanelOpen?.()");
 edit(" if(redlineUI?.current!=='race'||(mode!=='run'&&mode!=='count'))return;\n if(e.button===2){",
 " if(r291Arrival.active||redlineUI?.current!=='race'||(mode!=='run'&&mode!=='count'))return;\n if(e.button===2){");
 edit(" function requestPointer(){\n", " function requestPointer(){\n  if(r291Arrival.active)return;\n");
 edit("  if(screen!=='race'&&r277Start.active)r277Start.finish();", "  if(screen!=='race'){r291Cancel();if(r277Start.active)r277Start.finish();}");
 edit(" function launch(){r277Start.finish();", " function launch(){r291Cancel();r277Start.finish();");
 // The legacy timeout watches for a missing first frame. Once the live
 // arrival is painted the grid is ready, even if a later GPU frame is slow.
 edit("&&current==='race'&&r277Start.active){mode='ready';show('course');", "&&current==='race'&&r277Start.active&&!r291Arrival.open&&!r291Arrival.primed){mode='ready';show('course');");
 // Hold the first local GO label from its first post-draw HUD update.
 // A slow first live submission can otherwise spend its whole lifetime unseen.
 edit("goUntil=0,lastSelect='landing'", "goUntil=0,r291GoShown=false,lastSelect='landing'");
 edit("  if(mode==='count'||goUntil>performance.now())", `  if(mode==='count')r291GoShown=false;
  if(mode==='run'&&goUntil>0&&!r291GoShown&&!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing){
   r291GoShown=true;goUntil=Math.max(goUntil,performance.now()+700);
  }
  if(mode==='count'||goUntil>performance.now())`);
 // Quickplay has no gate briefing to confirm. Keep the optional user gesture
 // for Weekly/Drill, and normal unlocked desktop mouse handling for Quickplay.
 edit("if(r277SoloQuick&&r278ReadyOnce!==true){r278Ready.open(", "if(r277SoloQuick&&r278Route&&r278ReadyOnce!==true){r278Ready.open(");
 new vm.Script(e);const n='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 write(n,e);write('game.html',html.replace(old,n));fs.unlinkSync(path.join(out,old));
};
