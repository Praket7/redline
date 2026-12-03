'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v208 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 function network(s){
  s=edit(s,"const showStatus=()=>state.connected?'ONE SHARED WORLD · '+state.members.filter(p=>p.connected).length+' PILOTS':'SHARED SERVER · '+state.status;","const showStatus=()=>state.connected&&state.status!=='CONNECTION LOST'&&state.status!=='RECONNECTING'?'ONE SHARED WORLD · '+state.members.filter(p=>p.connected).length+' PILOTS':'SHARED SERVER · '+state.status;");
  s=edit(s,"state.lastSeen=state.lastTickWall=gameNow();","state.lastSeen=state.lastTickWall=gameNow();if(state.status==='CONNECTION LOST'||state.status==='RECONNECTING')state.status='CONNECTED';");
  s=edit(s,"if(state.connected&&state.startTick!==null&&state.tick>=state.startTick)mode='run';else mode='count';","if(state.startTick!==null&&state.tick>=state.startTick)mode='run';else mode='count';");
  return s;
 }
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=network(read(old));
 let standalone=network(read('shared_world_client.js'));new vm.Script(standalone);write('shared_world_client.js',standalone);
 // Do not allocate temporary arrays for every hazard in every frame.
 s=edit(s,"const tick=stage3Clock153(),p=st.p.toArray(),distance=h=>Math.hypot(...h.center.map((x,i)=>x-p[i]));const env=environment156();for(const n of stage3Nodes){const d=distance(n.h),damage=env?.[n.h.id];","const tick=stage3Clock153(),p=st.p;const env=environment156();for(const n of stage3Nodes){const c=n.h.center,dx=c[0]-p.x,dy=c[1]-p.y,dz=c[2]-p.z,d2=dx*dx+dy*dy+dz*dz,damage=env?.[n.h.id];");
 s=edit(s,"n.group.visible=d<650;n.mesh.material.emissiveIntensity=damage?.hp===1?1.1:.4;if(damage?.hp===1)n.mesh.material.emissive.setHex(0x73391a);else n.mesh.material.emissive.setHex(n.h.kind==='cargo'?0x3b1b04:0x000000);n.safeLine.visible=n.fastLine.visible=n.motion.visible=d<420;","n.group.visible=d2<422500;const hp=damage?.hp??2;if(n.r208HP!==hp){n.r208HP=hp;n.mesh.material.emissiveIntensity=hp===1?1.1:.4;n.mesh.material.emissive.setHex(hp===1?0x73391a:n.h.kind==='cargo'?0x3b1b04:0x000000);}n.safeLine.visible=n.fastLine.visible=n.motion.visible=d2<176400;");
 s=edit(s,"const eyeLocal=rig.root.worldToLocal(r197Eye.clone()).add(new THREE.Vector3(...offset));cam.position.copy(rig.root.localToWorld(eyeLocal));","const eyeLocal=rig.root.worldToLocal(r197Eye);eyeLocal.x+=offset[0];eyeLocal.y+=offset[1];eyeLocal.z+=offset[2];cam.position.copy(rig.root.localToWorld(eyeLocal));");
 // Recovery feedback belongs beside standings, never over the aiming reticle or dashboard.
 s=edit(s,"function frame(dt){s4UpdateHud();","function r208ConnectionHUD(){const el=document.getElementById('r208ConnectionHUD');if(!el)return;const n=REDLINE_SHARED_WORLD;const status=n.status||'';const active=redlineUI.current==='race'&&n.enabled&&n.racing;let message='',kind='';if(active){if(status==='RECONNECT FAILED'||/MISMATCH|REJECTED/.test(status)){message='CONNECTION FAILED · REJOIN FROM MULTIPLAYER';kind='error';}else if(!n.connected||status==='RECONNECTING'||status==='CONNECTION LOST'){message='RECONNECTING · RACE STATE HELD';kind='recover';}}if(el.textContent!==message)el.textContent=message;if(el.dataset.state!==kind)el.dataset.state=kind;el.hidden=!message;}\n function frame(dt){r208ConnectionHUD();s4UpdateHud();");
 s=s.replaceAll("window.REDLINE_RELEASE='v206-network-performance'","window.REDLINE_RELEASE='v208-race-stability-candidate'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));
 h=h.replace(old,next);
 h=edit(h,'<div id="rlPositions" aria-label="Live race standings and time intervals"></div>','<div id="rlPositions" aria-label="Live race standings and time intervals"></div><div id="r208ConnectionHUD" role="status" aria-live="polite" hidden></div>');
 h=edit(h,'</head>',`<style id="r208-race-clarity">
#r208ConnectionHUD[hidden]{display:none!important}
#r208ConnectionHUD{box-sizing:border-box;width:100%;max-width:320px;padding:7px 9px;background:rgba(18,22,30,.91);border-left:3px solid #f4bf69;color:#f4e1b9;font:700 10px/1.35 Arial,sans-serif;letter-spacing:.35px;box-shadow:0 2px 9px #0003}
#r208ConnectionHUD[data-state="error"]{border-left-color:#ff4e64;color:#ffd1d8}
html body.rl-play #rlPersistent #v111TimingStack #rlPositions#rlPositions .rl-pos-name{font-size:12px!important;letter-spacing:.2px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body.rl-play #rlPersistent #v111TimingStack #rlPositions#rlPositions .rl-pos-gap{font-size:12px!important}
@media(max-width:850px){#r208ConnectionHUD{font-size:8px;padding:5px 4px}html body.rl-play #rlPersistent #v111TimingStack #rlPositions#rlPositions .rl-pos-name,html body.rl-play #rlPersistent #v111TimingStack #rlPositions#rlPositions .rl-pos-gap{font-size:9px!important}}
</style></head>`);
 write('game.html',h);
 // Refresh after a transient outage, but never after user sign-out or another sign-in.
 let auth=read('session159.js');
 auth=edit(auth,"function schedule(){retryDelay=5000;clearTimeout(refreshTimer);if(current)","function schedule(){retryDelay=5000;clearTimeout(refreshTimer);if(current)");
 auth=edit(auth,"const expected=epoch;const signal=AbortSignal.timeout(8500);pending=(async()=>{let v=read();","const expected=epoch;const signal=AbortSignal.timeout(8500);const observedRefresh=read()?.refresh_token;pending=(async()=>{let v=read();");
 auth=edit(auth,"const restoreLocked=async()=>{v=read();if(!v?.refresh_token){clear();return snapshot();}","const restoreLocked=async()=>{if(expected!==epoch)return snapshot();v=read();if(!v?.refresh_token){clear();return snapshot();}");
 auth=edit(auth,"let renewed=force||!v.access_token||v.expires_at<Date.now()/1000+90;","let renewed=(force&&v.refresh_token===observedRefresh)||!v.access_token||v.expires_at<Date.now()/1000+90;");
 auth=edit(auth,"async function signUp(email,password){const v=await auth('signup?redirect_to='+encodeURIComponent(CALLBACK),{email,password});if(v?.access_token)return accept(v);return {confirm:true};}","async function signUp(email,password){const expected=++epoch;const v=await auth('signup?redirect_to='+encodeURIComponent(CALLBACK),{email,password});if(expected!==epoch)throw Error('Session changed. Please try again.');if(v?.access_token)return accept(v,expected);return {confirm:true};}");
 auth=edit(auth,"window.addEventListener('hashchange',()=>{consumeRedirect().catch(()=>clear());});","window.addEventListener('hashchange',()=>{consumeRedirect().catch(()=>clear());});\nwindow.addEventListener('online',()=>{if(status==='unavailable'||(status==='authenticated'&&!token()))restore();});");
 new vm.Script(auth);write('session159.js',auth);
 console.log('V208_RACE_HUD_NETWORK_RECOVERY_AUTH_AND_RENDER_PASS');
};
