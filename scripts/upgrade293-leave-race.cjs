'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,'Leave Race patch anchor: '+a.slice(0,110));return s.replace(a,()=>b);};
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 let e=read(old);
 e=patch(e,'function racePanelOpen(){return !!openPanel}',`let r293Leaving=false;
async function r293LeaveRace(){
 if(r293Leaving||current!=='race'||openPanel!=='settings')return;
 r293Leaving=true;
 const leaveButton=$('r293LeaveRace');if(leaveButton)leaveButton.disabled=true;
 const online=REDLINE_ONLINE.active||REDLINE_ONLINE.isRacing;
 // Never go through results: leaving is not finishing or submitting a run.
 prePanelMode=null;mode='ready';redlineClearHeldInput();REDLINE_BINDINGS.cancelCapture();
 window.REDLINE_MOBILE_CONTROLS?.setActive?.(false);
 window.REDLINE_MOBILE266?.clear();if(document.pointerLockElement)document.exitPointerLock?.();
 REDLINE_AUDIO_ENGINE.musicReset();
 if(online){
  show('loading');
  const progress=$('rl161BootProgress');if(progress)progress.textContent='Leaving race…';
  try{await REDLINE_ONLINE.leave(true);}catch(e){console.warn('Race room disconnected',e);}
 }
 restoreDaily172(false);save();
 try{
  for(const k of ['redline_v27_launch_after_world_swap','redline_s4_pending','redline_stage2_open_replay','redline_v128_online_after_swap','redline_v27_online_after_swap'])sessionStorage.removeItem(k);
  sessionStorage.setItem('redline159.internal','1');
 }catch{}
 location.replace(new URL('./game?menu=1&tab=play',location.href).href);
}
function racePanelOpen(){return !!openPanel}`);
 e=patch(e,"case'closePanel':closeRacePanel(true);break;", "case'closePanel':closeRacePanel(true);break;case'leaveRace293':void r293LeaveRace();break;");
 html=patch(html,'<button class="rl-modal-close" data-op="closePanel" aria-label="Close settings">×</button></div><div class="rl-setting-grid-live">','<div class="r293-settings-actions"><button id="r293LeaveRace" class="r293-leave-race" type="button" data-op="leaveRace293">Leave Race</button><button class="rl-modal-close" data-op="closePanel" aria-label="Close settings">×</button></div></div><div class="rl-setting-grid-live">');
 html=patch(html,'</head>',`<style id="r293-leave-style">
#rlRaceSettingsPanel .r293-settings-actions{display:flex;align-items:center;flex:none;gap:7px}
#rlRaceSettingsPanel .r293-leave-race{min-height:44px;padding:0 11px;border:1px solid #ffffff32;border-radius:999px;color:#f3f6f9;background:#ffffff0e;white-space:nowrap;font:650 12px/1 system-ui,sans-serif;cursor:pointer}
#rlRaceSettingsPanel .r293-leave-race:hover{background:#ffffff1c}
#rlRaceSettingsPanel .r293-leave-race:focus-visible{outline:2px solid #d9efff;outline-offset:2px}
#rlRaceSettingsPanel .r293-leave-race:disabled{opacity:.6;cursor:progress}
@media(max-width:345px){#rlRaceSettingsPanel .r293-settings-actions{gap:4px}#rlRaceSettingsPanel .r293-leave-race{padding:0 8px}}
</style></head>`);
 const next='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 new vm.Script(e,{filename:next});write(next,e);write('game.html',patch(html,old,next));fs.unlinkSync(path.join(out,old));
};
