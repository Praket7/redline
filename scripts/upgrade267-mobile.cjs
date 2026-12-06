'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function(out){
let h=fs.readFileSync(path.join(out,'game.html'),'utf8');
const a=h.lastIndexOf('<script',h.indexOf('if(root)root.REDLINE_MOBILE_CONTROLS=api')),b=h.indexOf('</script>',a);
assert(a>=0&&b>a&&h.slice(a,b).includes('function createState()'),'mobile controller inline anchor');
const runtime=String.raw`
(function(root){'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function vector(x,y,r){const u=x/Math.max(1,r),v=y/Math.max(1,r),m=Math.hypot(u,v);if(m<=.10)return {x:0,y:0};const f=clamp((m-.10)/.90,0,1)/m;return{x:u*f,y:v*f};}
function createState(){
 let active=false;const slots={move:null,attitude:null},axes={move:{x:0,y:0},attitude:{x:0,y:0}},held=new Map();
 const reset=()=>{slots.move=slots.attitude=null;axes.move={x:0,y:0};axes.attitude={x:0,y:0};held.clear();};
 function begin(kind,id){if(!active||!Object.hasOwn(slots,kind)||slots[kind]!==null||Object.values(slots).includes(id)||held.has(id))return false;slots[kind]=id;return true;}
 function move(kind,id,x,y,r){if(!active||!Object.hasOwn(slots,kind)||slots[kind]!==id)return null;return axes[kind]=vector(x,y,r);}
 function end(kind,id){if(!Object.hasOwn(slots,kind)||slots[kind]!==id)return false;slots[kind]=null;axes[kind]={x:0,y:0};return true;}
 function press(action,id){if(!active||!['boost','fire'].includes(action)||held.has(id)||Object.values(slots).includes(id))return false;held.set(id,action);return true;}
 const release=id=>held.delete(id);
 function snapshot(){return{enabled:active,throttle:-axes.move.y||0,strafe:axes.move.x||0,lift:-axes.attitude.y||0,steer:axes.attitude.x||0,boost:[...held.values()].includes('boost'),fire:[...held.values()].includes('fire'),brake:false};}
 return{begin,move,end,press,release,reset,snapshot,setActive(next){next=!!next;if(active===next)return false;active=next;if(!active)reset();return true;},get active(){return active;},get stickId(){return slots.move;},beginStick:id=>begin('move',id),moveStick:(id,x,y,r)=>move('move',id,x,y,r),endStick:id=>end('move',id)};
}
const doc=root.document,state=createState(),pointers=new Map(),bases={};let available=false,container=null,last=0;
function paint(kind,p){const el=bases[kind];if(!el)return;const q=p||{x:0,y:0};el.querySelector('.r267-knob').style.transform='translate3d('+(q.x*el.clientWidth*.30).toFixed(1)+'px,'+(q.y*el.clientHeight*.30).toFixed(1)+'px,0)';el.classList.toggle('engaged',!!p);}
function paintAction(action){const b=container?.querySelector('[data-touch-action="'+action+'"]');if(b){const on=[...pointers.values()].some(x=>x.action===action);b.classList.toggle('pressed',on);b.setAttribute('aria-pressed',String(on));}}
function finish(id){const p=pointers.get(id);if(!p)return;pointers.delete(id);if(p.kind){state.end(p.kind,id);paint(p.kind,null);}else{state.release(id);paintAction(p.action);}}
function reset(){state.reset();pointers.clear();for(const k of ['move','attitude'])paint(k,null);for(const k of ['boost','fire'])paintAction(k);}
function setActive(next){if(!available)return false;const changed=state.setActive(next);if(!next)reset();container.classList.toggle('rl48-active',state.active);container.setAttribute('aria-hidden',String(!state.active));return changed;}
function mount(){if(available||!doc||!(root.REDLINE_MOBILE266?.mobile||root.matchMedia?.('(pointer: coarse)').matches&&root.navigator.maxTouchPoints>0))return false;available=true;doc.body.classList.add('rl48-touch-device','r267-mobile');
 container=doc.createElement('aside');container.id='rl48TouchControls';container.setAttribute('aria-label','Touch flight controls');container.setAttribute('aria-hidden','true');
 const stick=(k,title)=>'<div class="r267-stick" data-stick="'+k+'" role="application" aria-label="'+title+'"><span class="r267-ring"></span><span class="r267-axis x"></span><span class="r267-axis y"></span><span class="r267-arrow up">▲</span><span class="r267-arrow down">▼</span><span class="r267-arrow left">◀</span><span class="r267-arrow right">▶</span><span class="r267-knob"></span></div>';
 container.innerHTML='<button class="r267-menu" type="button" aria-label="Race menu">☰ <span>MENU</span></button><div class="r267-left">'+stick('move','Movement: forward, reverse, strafe left and right')+'</div><div class="r267-telemetry"><div><small>SPEED</small><strong id="rl48MobileSpeed">0</strong><small>U/S</small></div><i></i><div><small>ALT</small><strong id="rl48MobileAlt">0</strong><small>M</small></div></div><div class="r267-right"><div class="r267-actions"><button data-touch-action="boost" type="button" aria-label="Hold boost" aria-pressed="false"><b>↗</b><span>BOOST</span></button><button data-touch-action="fire" type="button" aria-label="Fire lasers" aria-pressed="false"><b>◆</b><span>FIRE</span></button></div>'+stick('attitude','Attitude: climb, descend, turn and bank left or right')+'</div>';
 doc.body.append(container);
 for(const el of container.querySelectorAll('[data-stick]')){const kind=el.dataset.stick;bases[kind]=el;const update=e=>{const r=el.getBoundingClientRect(),p=state.move(kind,e.pointerId,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,Math.min(r.width,r.height)*.36);if(p)paint(kind,p);};el.addEventListener('pointerdown',e=>{if(!state.begin(kind,e.pointerId))return;e.preventDefault();e.stopPropagation();pointers.set(e.pointerId,{kind});try{el.setPointerCapture(e.pointerId)}catch{}update(e);},{passive:false});doc.addEventListener('pointermove',e=>{if(pointers.get(e.pointerId)?.kind!==kind)return;e.preventDefault();update(e);},{passive:false});el.addEventListener('lostpointercapture',e=>finish(e.pointerId));}
 for(const b of container.querySelectorAll('[data-touch-action]')){const action=b.dataset.touchAction;b.addEventListener('pointerdown',e=>{if(!state.press(action,e.pointerId))return;e.preventDefault();e.stopPropagation();pointers.set(e.pointerId,{action});paintAction(action);try{b.setPointerCapture(e.pointerId)}catch{}},{passive:false});b.addEventListener('lostpointercapture',e=>finish(e.pointerId));b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});}
 container.querySelector('.r267-menu').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();reset();doc.querySelector('#rlGameButtons [data-op="settings"]')?.click();});
 for(const event of ['pointerup','pointercancel'])doc.addEventListener(event,e=>finish(e.pointerId));for(const event of ['blur','pagehide','orientationchange'])root.addEventListener(event,reset);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset();});
 return true;
}
function setTelemetry(speed,alt){if(!available||!state.active)return;const now=Date.now();if(now-last<120)return;last=now;doc.getElementById('rl48MobileSpeed').textContent=String(Math.round(Math.abs(Number(speed)||0)));doc.getElementById('rl48MobileAlt').textContent=String(Math.round(Math.max(0,Number(alt)||0)));}
root.REDLINE_MOBILE_CONTROLS={get available(){return available;},mount,setActive,reset,setTelemetry,snapshot:()=>available?state.snapshot():null,createState};
if(doc){if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',mount,{once:true});else mount();}
})(globalThis);
`;
const css=String.raw`
body.r267-mobile.rl-play #rlPersistent > :not(#rlReticle):not(#rlRaceShade):not(#rlRaceControlsPanel):not(#rlRaceSettingsPanel):not(#rlCountdown):not(#rlCockpitVis){display:none!important}
body.r267-mobile.rl-play :is(#tp,#section,#navPointer,#racePanel,#devStats,#speedMode,#routeHint,#wd,#sp,#bc,#set,#wet,#msg,#clashHUD,#clashEvent,#clashTV,#clashImpact,#rlToast,#rlTutorial,#rlMouseUnlock,#rlAimHint,#rlFlowModule){display:none!important}
body.r267-mobile.rl-play #maphud{position:fixed!important;inset:auto!important;top:max(10px,env(safe-area-inset-top))!important;right:max(10px,env(safe-area-inset-right))!important;left:auto!important;bottom:auto!important;width:clamp(66px,18vmin,100px)!important;height:clamp(66px,18vmin,100px)!important;transform:none!important;margin:0!important;padding:0!important;opacity:.86!important;pointer-events:none!important;z-index:85!important}
body.r267-mobile.rl-play #maphud #radar{width:100%!important;height:100%!important;display:block!important}
body.r267-mobile.rl-play #maphud .lbl{display:none!important}
body.r267-mobile #rl48TouchControls{position:fixed;inset:0;z-index:180;display:none;pointer-events:none;user-select:none;-webkit-user-select:none;color:#f6f7f9;font-family:system-ui,sans-serif;--r267-stick:clamp(100px,32vw,146px);--r267-edge:12px;--r267-action:48px}
body.r267-mobile.rl-play #rl48TouchControls.rl48-active{display:block!important;opacity:1;visibility:visible}
#rl48TouchControls .r267-left,#rl48TouchControls .r267-right{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none}
#rl48TouchControls .r267-left{left:max(var(--r267-edge),env(safe-area-inset-left))}
#rl48TouchControls .r267-right{right:max(var(--r267-edge),env(safe-area-inset-right))}
#rl48TouchControls .r267-stick{position:relative;width:var(--r267-stick);height:var(--r267-stick);border-radius:50%;background:radial-gradient(circle,#1c263344,#09121d9e);border:1.5px solid #e6eef398;box-shadow:inset 0 0 0 6px #f7fbff0c;touch-action:none;pointer-events:auto;box-sizing:border-box}
#rl48TouchControls .r267-ring{position:absolute;inset:25%;border:1px solid #eaf4ff32;border-radius:50%;pointer-events:none}
#rl48TouchControls .r267-axis{position:absolute;background:#e9f0fb20;pointer-events:none}
#rl48TouchControls .r267-axis.x{left:14%;right:14%;height:1px;top:50%}
#rl48TouchControls .r267-axis.y{top:14%;bottom:14%;width:1px;left:50%}
#rl48TouchControls .r267-arrow{position:absolute;pointer-events:none;font-size:10px;color:#eaf4f9a8;line-height:1}
#rl48TouchControls .r267-arrow.up{left:50%;top:8%;transform:translateX(-50%)}#rl48TouchControls .r267-arrow.down{left:50%;bottom:8%;transform:translateX(-50%)}#rl48TouchControls .r267-arrow.left{top:50%;left:8%;transform:translateY(-50%)}#rl48TouchControls .r267-arrow.right{top:50%;right:8%;transform:translateY(-50%)}
#rl48TouchControls .r267-knob{position:absolute;top:31%;left:31%;width:38%;height:38%;border:1.5px solid #fff9;border-radius:50%;background:linear-gradient(145deg,#d6e2edc9,#748999b0);box-shadow:0 3px 12px #0007;pointer-events:none;will-change:transform;box-sizing:border-box}
#rl48TouchControls .engaged{border-color:#fff}
#rl48TouchControls .r267-actions{display:flex;gap:10px;pointer-events:none}
#rl48TouchControls button{pointer-events:auto;touch-action:none;box-sizing:border-box;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent;color:#fff}
#rl48TouchControls .r267-actions button{width:var(--r267-action);height:var(--r267-action);border:1px solid #d4dce58c;border-radius:50%;background:#15202ccb;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1px;padding:0}
#rl48TouchControls .r267-actions button[data-touch-action=fire]{background:#651c29d6;border-color:#f6858e}
#rl48TouchControls .r267-actions button b{font:700 16px/1 system-ui}
#rl48TouchControls .r267-actions button span{font:750 8px/1 system-ui;letter-spacing:.04em}
#rl48TouchControls .r267-actions button.pressed{background:#e34b54;border-color:#fff}
#rl48TouchControls .r267-menu{position:absolute;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);height:44px;padding:0 14px;border:1px solid #c9d4df80;border-radius:9px;background:#111a26d9;font:650 13px system-ui;white-space:nowrap}
#rl48TouchControls .r267-menu span{font-size:10px;letter-spacing:.09em}
#rl48TouchControls .r267-telemetry{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:5px;align-items:center;background:#101b26d6;border:1px solid #dbe8f24d;border-radius:8px;padding:6px 7px;pointer-events:none;white-space:nowrap}
#rl48TouchControls .r267-telemetry div{display:flex;flex-direction:column;align-items:center;line-height:1.1;gap:2px}
#rl48TouchControls .r267-telemetry strong{font:750 18px/1 system-ui;font-variant-numeric:tabular-nums}
#rl48TouchControls .r267-telemetry small{font:650 7px/1 system-ui;letter-spacing:.04em;color:#b9c6d2}
#rl48TouchControls .r267-telemetry i{height:30px;width:1px;background:#b8c5d23d}
@media(orientation:landscape){body.r267-mobile #rl48TouchControls{--r267-stick:clamp(106px,30vh,148px);--r267-edge:18px;--r267-action:clamp(44px,13vh,58px)}#rl48TouchControls .r267-telemetry{flex-direction:row;gap:10px;padding:8px 14px}#rl48TouchControls .r267-telemetry div{flex-direction:row;gap:4px}#rl48TouchControls .r267-telemetry i{height:20px}}
@media(max-width:350px) and (orientation:portrait){body.r267-mobile #rl48TouchControls{--r267-stick:96px;--r267-edge:7px;--r267-action:44px}#rl48TouchControls .r267-telemetry{padding:5px 4px;gap:3px}#rl48TouchControls .r267-telemetry strong{font-size:16px}}
`;
new vm.Script(runtime);
const ctx={};vm.createContext(ctx);vm.runInContext(runtime,ctx);const st=ctx.REDLINE_MOBILE_CONTROLS.createState();
st.setActive(true);assert(st.begin('move',1));assert(st.begin('attitude',2));assert(st.press('boost',3));assert(st.press('fire',4));st.move('move',1,0,-50,50);st.move('attitude',2,-50,-50,50);
let p=st.snapshot();assert(p.throttle>.99&&p.lift>.70&&p.steer<-.70&&p.boost&&p.fire);st.end('attitude',2);p=st.snapshot();assert.equal(p.lift,0);assert.equal(p.steer,0);assert(p.throttle>.99&&p.fire);st.release(4);assert(!st.snapshot().fire);st.setActive(false);assert(!st.snapshot().boost&&st.snapshot().throttle===0);
h=h.slice(0,a)+'<script>'+runtime+'</script>'+h.slice(b+9);
h=h.replace('</head>','<style id="r267-mobile-hud">'+css+'</style></head>');
const engineName=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],engine=fs.readFileSync(path.join(out,engineName),'utf8');
assert(engine.includes('REDLINE_MOBILE_CONTROLS?.snapshot?.()')&&engine.includes('touch.steer')&&engine.includes('touch.lift'),'mobile controls integration');
assert(h.includes('id="maphud"')&&h.includes('id="rlReticle"')&&h.includes('id="rlGameButtons"'),'HUD anchors');
fs.writeFileSync(path.join(out,'game.html'),h);
console.log('V267_MOBILE_CONTROL_UNIT_PASS dual simultaneous analog sticks, independent fire/boost, pointer reset');
};
