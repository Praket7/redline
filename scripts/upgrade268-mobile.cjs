'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v268 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
const runtime=fs.readFileSync(path.join(__dirname,'mobile268.js'),'utf8');
const start=h.indexOf("function vector(x,y,r){const u=x/Math.max(1,r)"),end=h.indexOf("const doc=root.document,state=createState()",start);assert(start>=0&&end>start);
h=h.slice(0,start)+runtime+'\nfunction createState(){return root.REDLINE_TOUCH268.createState();}\n'+h.slice(end);
h=edit(h,"let available=false,container=null,last=0;","let available=false,container=null,last=0,preferences=root.REDLINE_TOUCH268.defaults;try{preferences=root.REDLINE_TOUCH268.prefs(JSON.parse(root.localStorage.getItem('redline268.touch')||'{}'));}catch{}state.configure(preferences);");
h=edit(h,"function finish(id){const p=pointers.get(id);","function finish(id,cancel=false){const p=pointers.get(id);");
h=edit(h,"state.release(id);paintAction(p.action);","state.release(id,cancel);paintAction(p.action);");
h=edit(h,"function reset(){state.reset();pointers.clear();","function reset(){state.reset();for(const [id,p] of pointers){const el=p.kind?bases[p.kind]:container?.querySelector('[data-touch-action='+p.action+']');try{if(el?.hasPointerCapture(id))el.releasePointerCapture(id);}catch{}}pointers.clear();");
h=edit(h,"for(const event of ['pointerup','pointercancel'])doc.addEventListener(event,e=>finish(e.pointerId));","doc.addEventListener('pointerup',e=>finish(e.pointerId));doc.addEventListener('pointercancel',e=>finish(e.pointerId,true));");
h=edit(h,"for(const event of ['blur','pagehide','orientationchange'])root.addEventListener(event,reset);","for(const event of ['blur','pagehide','orientationchange','resize'])root.addEventListener(event,reset);");
h=edit(h,"doc.body.append(container);","doc.body.append(container);const panel=doc.getElementById('rlRaceSettingsPanel');if(panel){const grid=panel.querySelector('.rl-setting-grid-live'),section=doc.createElement('div');section.className='r268-touch-settings';section.innerHTML='<h3>TOUCH FLIGHT</h3><label>Movement sensitivity <output id=\"r268MoveOut\"></output><input id=\"r268Move\" type=\"range\" min=\"50\" max=\"150\" step=\"5\"></label><label>Turn / climb sensitivity <output id=\"r268TurnOut\"></output><input id=\"r268Turn\" type=\"range\" min=\"50\" max=\"150\" step=\"5\"></label><label class=\"r268-check\"><input id=\"r268Invert\" type=\"checkbox\"> Invert climb axis</label><button type=\"button\" id=\"r268Defaults\">Reset touch settings</button><div class=\"r268-menu-links\"><button type=\"button\" data-r268-op=\"camera\">Switch view</button><button type=\"button\" data-r268-op=\"restartRun\">Restart race</button></div><button type=\"button\" data-op=\"home\">Leave race / Main menu</button>';grid.prepend(section);const sync=()=>{for(const [id,k] of [['Move','move'],['Turn','turn']]){section.querySelector('#r268'+id).value=preferences[k];section.querySelector('#r268'+id+'Out').textContent=preferences[k]+'%';}section.querySelector('#r268Invert').checked=preferences.invert;};const save=()=>{preferences=state.configure(preferences);reset();try{root.localStorage.setItem('redline268.touch',JSON.stringify(preferences));}catch{}sync();};for(const [id,k] of [['Move','move'],['Turn','turn']])section.querySelector('#r268'+id).addEventListener('input',e=>{preferences={...preferences,[k]:Number(e.target.value)};save();});section.querySelector('#r268Invert').addEventListener('change',e=>{preferences={...preferences,invert:e.target.checked};save();});section.querySelector('#r268Defaults').addEventListener('click',()=>{preferences=root.REDLINE_TOUCH268.defaults;save();});for(const btn of section.querySelectorAll('[data-r268-op]'))btn.addEventListener('click',()=>{reset();doc.querySelector('#rlRaceSettingsPanel [data-op=closePanel]')?.click();doc.querySelector('#rlGameButtons [data-op='+btn.dataset.r268Op+']')?.click();});sync();}");
h=edit(h,"function setTelemetry(speed,alt){","function setTelemetry(speed,alt,ammo,boost){");
h=edit(h,"String(Math.round(Math.max(0,Number(alt)||0)));}","String(Math.round(Math.max(0,Number(alt)||0)));const f=container.querySelector('[data-touch-action=fire]'),b=container.querySelector('[data-touch-action=boost]');if(Number.isFinite(ammo)){f.querySelector('span').textContent=ammo>0?'FIRE '+Math.round(ammo):'RECHARGE';f.classList.toggle('r268-empty',ammo<=0);}if(Number.isFinite(boost)){b.querySelector('span').textContent='BOOST '+Math.round(Math.max(0,Math.min(100,boost)))+'%';b.classList.toggle('r268-empty',boost<=0);}}");
h=edit(h,"createState};\nif(doc){if(doc.readyState","createState,preferences:()=>({...preferences})};\nif(doc){if(doc.readyState");
const css=String.raw`
body.r267-mobile #rl48TouchControls{--r267-edge:12px;--r267-stick:clamp(88px,29vw,140px);--r267-action:50px;--r268-gap:9px}
#rl48TouchControls .r267-stick{background:radial-gradient(circle,#17212b30,#0a121c99);border:1.5px solid #e1eaf18c}
#rl48TouchControls .r267-knob{background:#aebfceac;box-shadow:0 2px 6px #0006}
#rl48TouchControls .r267-left,#rl48TouchControls .r267-right{bottom:max(12px,env(safe-area-inset-bottom));gap:var(--r268-gap)}
#rl48TouchControls .r267-left .r267-stick{width:calc(var(--r267-stick) + 8px);height:calc(var(--r267-stick) + 8px)}
#rl48TouchControls .r267-telemetry{bottom:max(12px,env(safe-area-inset-bottom));padding:5px 6px;gap:5px;border-color:#dbe8f23a;background:#101b26b8}
#rl48TouchControls .r267-telemetry strong{font-size:17px}
#rl48TouchControls .r267-actions{gap:8px}
#rl48TouchControls .r267-actions button{box-shadow:0 2px 6px #0005}#rl48TouchControls .r267-actions button.r268-empty{opacity:.62}#rl48TouchControls .r267-actions button span{font-size:7px;white-space:nowrap}
#rl48TouchControls .r267-menu{height:44px;min-width:78px}
body.r267-mobile.rl-play #maphud{width:clamp(58px,17vmin,82px)!important;height:clamp(58px,17vmin,82px)!important}
body.r267-mobile.rl-play #rlReticle{display:block!important;left:50%!important;top:50%!important;pointer-events:none!important}
body.r267-mobile.rl-play :is(#rlCockpitVis,#rlMouseUnlock,#rlAimHint,#rlFlowModule,#r229Threat,#rlToast,#rlTutorial,#clashEvent,#clashTV,#clashImpact){display:none!important}
body.r267-mobile.rl-play #rlRaceSettingsPanel{max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain}
.r268-touch-settings{display:none}
body.r267-mobile .r268-touch-settings{display:grid;grid-column:1/-1;gap:12px;padding:14px;border:1px solid #ffffff26;background:#101820;border-radius:8px}
.r268-touch-settings h3{font-size:13px;margin:0;color:#e9edf2;letter-spacing:.1em}
.r268-touch-settings label{display:grid;grid-template-columns:1fr auto;gap:5px;font-size:12px;color:#e1e8ed}
.r268-touch-settings input[type=range]{grid-column:1/-1;width:100%;min-height:34px;accent-color:#e94b55}
.r268-touch-settings .r268-check{display:flex;align-items:center;min-height:40px}
.r268-touch-settings button{min-height:44px;background:#222e3b;color:#f5f7fa;border:1px solid #ffffff40;border-radius:5px;padding:8px}
.r268-menu-links{display:flex;gap:8px}.r268-menu-links button{flex:1}
body.r267-mobile #rlRaceSettingsPanel :is(.rl-live-setting:has(#rlRaceSensitivity),.rl-live-setting:has(#rlRacePitchSensitivity),.rl-live-setting:has(#rlRaceMouseControlMode),.rl-live-setting:has(#rlRaceAutoPointerLock),.rl-live-setting:has(#rlRaceHudMode),.rl-live-setting:has(#rlRaceHudSize),.rl-live-setting:has(#rlRaceCenteredAim)){display:none!important}
@media(orientation:landscape){body.r267-mobile #rl48TouchControls{--r267-stick:clamp(100px,32dvh,150px);--r267-edge:18px;--r267-action:clamp(44px,14dvh,58px)}#rl48TouchControls .r267-telemetry{padding:8px 12px;gap:9px}}
@media(max-width:400px) and (orientation:portrait){body.r267-mobile #rl48TouchControls{--r267-stick:clamp(84px,27vw,105px);--r267-edge:8px;--r267-action:44px;--r268-gap:7px}#rl48TouchControls .r267-telemetry{gap:3px;padding:5px 4px}#rl48TouchControls .r267-telemetry strong{font-size:15px}}
@media(max-width:350px) and (orientation:portrait){body.r267-mobile #rl48TouchControls{--r267-stick:84px;--r267-edge:7px}#rl48TouchControls .r267-telemetry strong{font-size:14px}}
`;
const finalCSS=String.raw`
html body.r267-mobile.rl-play #maphud#maphud{position:fixed!important;top:max(10px,env(safe-area-inset-top))!important;right:max(10px,env(safe-area-inset-right))!important;left:auto!important;bottom:auto!important;width:clamp(58px,17vmin,82px)!important;height:clamp(58px,17vmin,82px)!important;max-width:82px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;z-index:80!important;transform:none!important}
html body.r267-mobile.rl-play #maphud#maphud canvas#radar{width:100%!important;height:100%!important}
html body.r267-mobile.rl-play #rlTargetLock,html body.r267-mobile.rl-play #rlLockHUD,html body.r267-mobile.rl-play #rlLockHud,html body.r267-mobile.rl-play :is(#rlLockAction,#rlLockName,#rlLockClock,#rlLockFill){display:none!important}
html body.r267-mobile.rl-play:has(#rlRaceSettingsPanel.open) :is(#maphud,#rlReticle,#rlLockHUD,#rlLockHud){visibility:hidden!important}
html body.r267-mobile.rl-play #rlRaceSettingsPanel#rlRaceSettingsPanel.open{position:fixed!important;top:max(12px,env(safe-area-inset-top))!important;bottom:auto!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:min(580px,calc(100vw - 24px))!important;max-height:calc(100dvh - 24px)!important;box-sizing:border-box!important;padding:16px!important;z-index:300!important;overflow-y:auto!important;touch-action:pan-y!important;background:#111922!important}
html body.r267-mobile.rl-play #rlRaceSettingsPanel .rl-modal-heading{position:sticky;top:-16px;margin:-16px -16px 12px;padding:14px 16px;background:#111922;z-index:3;border-bottom:1px solid #ffffff25}
html body.r267-mobile.rl-play #rlRaceSettingsPanel .rl-modal-close{min-width:44px;min-height:44px}
html body.r267-mobile.rl-play #rlRaceSettingsPanel .rl-setting-grid-live{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:500px){html body.r267-mobile.rl-play #rlRaceSettingsPanel .rl-setting-grid-live{grid-template-columns:1fr}}
html body.r267-mobile.rl-play #rlCountdown b{font-size:clamp(54px,13vmin,90px)!important}
`;
h=edit(h,'</head>','<style id="r268-mobile-polish">'+css+finalCSS+'</style></head>');
s=edit(s,"document.addEventListener('pointercancel',redlineClearHeldInput,true);","document.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch'||!window.REDLINE_MOBILE_CONTROLS?.available)redlineClearHeldInput();},true);");
s=edit(s,"redlineUI?.current==='race'&&(mode==='run'||mode==='count')&&!redlineUI.racePanelOpen?.()","redlineUI?.current==='race'&&(mode==='run'||mode==='count')&&!redlineUI.racePanelOpen?.()&&!r264Blocked()&&!document.hidden");
s=edit(s,"redlineUI?.current==='race' && (mode==='run'||mode==='count') && !redlineUI.racePanelOpen?.()","redlineUI?.current==='race' && (mode==='run'||mode==='count') && !redlineUI.racePanelOpen?.() && !r264Blocked() && !document.hidden");
s=edit(s,"if((gamepad?.fire||(touchLive&&touch.fire))&&st.cd<=0&&!document.hidden&&document.hasFocus())fire();","if((gamepad?.fire||(touchLive&&touch.fire))&&st.cd<=0&&!document.hidden&&document.hasFocus()&&!redlineUI.racePanelOpen?.()&&!r264Blocked())fire();");
s=edit(s,"setTelemetry?.(st.spd,redlineRiverAltitude(st.p.y));","setTelemetry?.(st.spd,redlineRiverAltitude(st.p.y),st.las,(own.energy??own.f?.energy??0)*100);");
s=edit(s,"setTelemetry?.(FL.speed,redlineRiverAltitude(st.p.y));","setTelemetry?.(FL.speed,redlineRiverAltitude(st.p.y),st.las,FL.energy*100);");
s=edit(s,"window.REDLINE_RELEASE='v266-mobile-hotfix';","window.REDLINE_RELEASE='v268-mobile-polish';");
h=edit(h,'const RELEASE=265,LOAD_LIMIT=45000','const RELEASE=268,LOAD_LIMIT=45000');h=edit(h,'<small>V265</small>','<small>V268</small>');
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V268_MOBILE_POLISH_BUILD_PASS');
};
