'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v188 '+a.slice(0,100));s=s.replace(a,()=>b);};
const section=(a,b,c)=>{let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);s=s.slice(0,i)+c+s.slice(j);};
const combat=`// Stage 2 rival combat: finite, committed hitscan lock with a readable warning and bounded pooled effects.
const R188={range:390,commit:.19,minRange:22,scan:.12,playerGap:.42,lastPlayerLock:-Infinity};
const r188Up=new THREE.Vector3(0,1,0),r188V=new THREE.Vector3(),r188Q=new THREE.Quaternion();
function r188Velocity(target){return target===st?new THREE.Vector3(FL.vx||0,FL.vy||0,FL.vz||0):new THREE.Vector3(...(target.aiV154||[0,0,0]));}
function r188Position(target){return target===st?st.p.clone().add(new THREE.Vector3(0,.7,0)):target.mesh.position.clone();}
function r188Aim(b,target,remaining){const p=r188Position(target),v=r188Velocity(target);b.lockPoint.copy(p).addScaledVector(v,Math.min(R188.commit,Math.max(0,remaining)));b.lockVelocity=v;}
function r188ClearFx(b){b.sight.visible=false;for(const fx of b.redShots||[]){fx.age=fx.duration;for(const o of [fx.a,fx.b,fx.glow,fx.muzzle,fx.impact])if(o)o.visible=false;}}
function r188Reset(b){r188ClearFx(b);b.telegraphT=0;b.burstT=0;b.targetBot=null;b.nextScan=0;b.lockCommitted=false;}
function r188Cancel(b){b.ammo=Math.min(2,b.ammo+1);b.fireT=Math.max(b.fireT,.24);b.telegraphT=0;b.targetBot=null;b.lockCommitted=false;b.sight.visible=false;const d=window.REDLINE_BOT_COMBAT_STATUS;d.cancelledLocks++;d.outsideArc++;d.lastResult='lock-cancelled';}
function r188Eligible(b,target){if(target===st){if(REDLINE_PLAYER_CRASH.active||st.ic>0)return false;}else if(!target.mesh.visible||target.respawnT>0||target.s4Eliminated||Number.isFinite(target.finishSec))return false;
 const p=target===st?st.p:target.mesh.position,dist=b.mesh.position.distanceTo(p);
 return dist>=R188.minRange&&dist<=R188.range&&REDLINE_RIVAL_FIRE_ARC.canEngage(b,p);
}
function r188Choose(b){let best=null,distance=Infinity;
 for(const target of [st,...CLASH.bots]){if(target===b||target!==st&&target.index>=redlineUI.config.bots||!r188Eligible(b,target))continue;
 if(target===st&&(CLASH.bots.some(o=>o!==b&&o.telegraphT>0&&!o.targetBot)||raceT-R188.lastPlayerLock<R188.playerGap))continue;
 const p=target===st?st.p:target.mesh.position,d=b.mesh.position.distanceTo(p);if(d>=distance)continue;
 if(!rivalVisible154(b.mesh.position.toArray(),p.toArray()))continue;best=target;distance=d;
 }return best;
}
function r188Begin(b,target){const attack=cl(b.ai154?.profile?.attack??.5,0,1);b.ammo--;b.fireT=1.05+(1-attack)*.85;b.telegraphT=.48+(1-attack)*.16;b.lockTotal=b.telegraphT;b.lockCommitted=false;b.targetBot=target===st?null:target;r188Aim(b,target,b.telegraphT);const d=window.REDLINE_BOT_COMBAT_STATUS;d.locks++;if(target===st){R188.lastPlayerLock=raceT;d.playerLocks++;clashTV('INCOMING LASER',b.label+' // DODGE OR SHIELD','warning',850);}}
function r188Fire(b,target){
 b.mesh.updateMatrixWorld(true);const from=b.mesh.localToWorld(new THREE.Vector3(0,.7,-2.9)),current=r188Position(target),player=target===st,attack=cl(b.ai154?.profile?.attack??.5,0,1);
 const end=b.lockPoint.clone(),forward=end.clone().sub(from);if(forward.lengthSq()<.01)forward.set(0,0,-1);forward.normalize();
 const lateral=new THREE.Vector3(-forward.z,0,forward.x).normalize(),spread=(1-attack)*6+3;
 end.addScaledVector(lateral,Math.sin(time*9.71+b.index*2.3)*spread);end.y+=Math.cos(time*7.3+b.index)*spread*.35;
 if(!REDLINE_RIVAL_FIRE_ARC.canFire(b.mesh.rotation.y,from,end))end.copy(b.lockPoint);
 if(!REDLINE_RIVAL_FIRE_ARC.canFire(b.mesh.rotation.y,from,end)){r188Cancel(b);return;}
 const dir=end.clone().sub(from),length=dir.length();if(length<1){r188Cancel(b);return;}
 dir.normalize();const reach=Math.min(R188.range+8,length+15),wall=laserWorldHit(from,dir,reach),resolved=wall?.point||from.clone().addScaledVector(dir,reach);
 const radius=player?(IRON?6.8:12):IRON?5.5:11,intercepted=REDLINE_RIVAL_HITSCAN.hits(from,resolved,current,radius);
 // If the target is hit before the wall, stop presentation at the actual target surface.
 const projection=cl(current.clone().sub(from).dot(dir),0,from.distanceTo(resolved));
 const effectEnd=intercepted?from.clone().addScaledVector(dir,Math.max(.1,projection)):resolved;
 clashBotEmitRedLasers(b,effectEnd,intercepted||!!wall);b.lockPoint.copy(effectEnd);b.burstT=.14;b.sight.visible=false;
 const diag=window.REDLINE_BOT_COMBAT_STATUS;diag.shots++;diag.lastAttacker=b.label;if(player)diag.playerShots++;
 if(intercepted&&player&&CLASH.shieldT>0){diag.shielded++;diag.lastResult='shielded';clashTV('SHIELD BLOCK','LASER DEFLECTED','warning',650);}
 else if(intercepted&&player&&redlineLaserBreakup(b.label)){diag.hits++;diag.lastResult='hit';}
 else if(intercepted&&!player&&target.shieldT<=0&&!target.respawnT){target.stunT=Math.max(target.stunT,1.3);if(target.aiFlow154){REDLINE_FLOW.impact(target.aiFlow154,Math.round(raceT*60),.9);target.flow=target.aiFlow154.energy;}target.respawnT=REDLINE_DESTRUCTION.DEBRIS_TIME+.18;target.velocity=0;if(!target.debris)target.debris=REDLINE_DESTRUCTION.create(THREE,S);target.debris.explode(target.mesh.position,new THREE.Vector3());diag.rivalHits++;diag.lastResult='rival-hit';}
 else if(intercepted){diag.lastResult='protected';}
 else if(wall){diag.blocked++;diag.lastResult='terrain-blocked';}
 else {diag.evaded++;diag.lastResult='evaded';if(player)clashGain(2,'LASER EVADED',false);}
 b.targetBot=null;b.lockCommitted=false;
}
function r188Combat(b,dt){
 const diag=window.REDLINE_BOT_COMBAT_STATUS;b.fireT-=dt;
 if(b.ammo<2){b.reloadT=(b.reloadT||0)+dt;if(b.reloadT>=REDLINE_V84_POLICY.reloadSeconds){b.ammo++;b.reloadT=0;}}else b.reloadT=0;
 if(REDLINE_V84_POLICY.protectedRace(raceT)||b.stunT>0||b.empWindup>0){if(b.telegraphT>0)r188Cancel(b);}
 else if(b.telegraphT>0){const target=b.targetBot||st;if(!r188Eligible(b,target)){r188Cancel(b);}else{
  b.telegraphT=Math.max(0,b.telegraphT-dt);
  if(!b.lockCommitted){r188Aim(b,target,b.telegraphT);if(b.telegraphT<=R188.commit){b.lockCommitted=true;diag.commits++;}}
  if(b.telegraphT<=0)r188Fire(b,target);
 }}else if(b.fireT<=0&&b.ammo>0&&raceT>=(b.nextScan||0)){b.nextScan=raceT+R188.scan;diag.scans++;const target=r188Choose(b);if(target)r188Begin(b,target);}
 b.burstT=Math.max(0,b.burstT-dt);clashBotAdvanceRedLasers(b,dt);b.sight.visible=b.telegraphT>0;if(b.sight.visible)clashBotVisualBeam(b,b.lockPoint,false);
}
function clashBotVisualBeam(b,to,bright){
 b.mesh.updateWorldMatrix(true,false);const from=b.mesh.localToWorld(new THREE.Vector3(0,1.2,-4)),delta=to.clone().sub(from),len=Math.max(.1,delta.length());
 b.sight.position.copy(from).addScaledVector(delta,.5);b.sight.quaternion.setFromUnitVectors(r188Up,delta.normalize());
 const progress=1-b.telegraphT/(b.lockTotal||.6);b.sight.scale.set(.7+progress*.65,len,.7+progress*.65);b.sight.material.opacity=.20+progress*.20;
}
// Bright finite pulse, red fringe, muzzle and hit flare; all geometry shared across the rival pool.
let r188BeamGeo=null;
function clashBotEmitRedLasers(b,end,impact){
 if(!r188BeamGeo)r188BeamGeo=new THREE.CylinderGeometry(1,1,1,8);
 if(!b.redShots)b.redShots=[-1,1].map(()=>{
  const beam=(color,opacity)=>new THREE.Mesh(r188BeamGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const sprite=()=>new THREE.Sprite(new THREE.SpriteMaterial({map:laserFlare,color:0xff4936,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const a=beam(0xff1636,.8),core=beam(0xffe7c9,1),glow=beam(0xff1730,.18),muzzle=sprite(),hit=sprite();
  for(const o of [a,core,glow,muzzle,hit]){o.visible=false;o.frustumCulled=false;o.renderOrder=12;S.add(o);}
  return {a,b:core,glow,muzzle,impact:hit,origin:new THREE.Vector3(),end:new THREE.Vector3(),age:1,duration:.32,hit:false};
 });
 b.mesh.updateWorldMatrix(true,false);
 for(let i=0;i<2;i++){const fx=b.redShots[i];fx.origin.copy(b.mesh.localToWorld(new THREE.Vector3((i?1:-1)*2,.25,-2.9)));fx.end.copy(end);fx.age=0;fx.duration=.34;fx.hit=impact;}
 b.raceShots=(b.raceShots||0)+1;clashBotAdvanceRedLasers(b,0);
 const dx=b.mesh.position.x-st.p.x,dz=b.mesh.position.z-st.p.z;if(Math.hypot(dx,dz)<390)REDLINE_AUDIO_ENGINE.play('rival',cl((dx*Math.cos(st.yaw)-dz*Math.sin(st.yaw))/120,-1,1));
}
function clashBotAdvanceRedLasers(b,dt){for(const fx of b.redShots||[]){
 fx.age+=dt;if(fx.age>=fx.duration){for(const o of [fx.a,fx.b,fx.glow,fx.muzzle,fx.impact])o.visible=false;continue;}
 const dir=r188V.copy(fx.end).sub(fx.origin),dist=dir.length();if(dist<.02)continue;dir.normalize();r188Q.setFromUnitVectors(r188Up,dir);
 const pulse=Math.max(0,1-fx.age/.16),tail=Math.max(0,1-fx.age/.34),length=fx.age<.12?dist:Math.min(dist,Math.max(3,dist*tail*.32));
 const center=fx.end.clone().addScaledVector(dir,-length*.5);for(const [o,w,alpha] of [[fx.a,.62,.86],[fx.b,.23,1],[fx.glow,1.45,.22]]){o.visible=pulse>0||tail>.12;o.position.copy(center);o.quaternion.copy(r188Q);o.scale.set(w,length,w);o.material.opacity=alpha*Math.max(pulse,tail*.35);}
 fx.muzzle.visible=fx.age<.14;fx.muzzle.position.copy(fx.origin);fx.muzzle.scale.setScalar(5+7*pulse);fx.muzzle.material.opacity=pulse;
 fx.impact.visible=fx.hit;fx.impact.position.copy(fx.end);fx.impact.scale.setScalar(7+12*(1-tail));fx.impact.material.opacity=tail*.85;
 }}
function r188ThreatHUD(){let el=document.getElementById('r188-threat');if(!el){el=document.createElement('div');el.id='r188-threat';el.setAttribute('aria-hidden','true');document.body.append(el);}
 const threats=mode==='run'&&redlineUI.current==='race'?CLASH.bots.filter(b=>b.telegraphT>0&&!b.targetBot&&b.mesh.visible):[];
 if(!threats.length){el.hidden=true;return;}const b=threats.reduce((a,b)=>a.telegraphT<b.telegraphT?a:b);const offset=b.mesh.position.clone().sub(st.p),front=-Math.sin(st.yaw)*offset.x-Math.cos(st.yaw)*offset.z,right=Math.cos(st.yaw)*offset.x-Math.sin(st.yaw)*offset.z,side=Math.abs(right)>Math.abs(front)?right>0?'RIGHT':'LEFT':front>0?'AHEAD':'BEHIND';
 el.hidden=false;el.textContent='LASER LOCK · '+side+' · '+Math.ceil(b.mesh.position.distanceTo(st.p))+' m';el.style.setProperty('--lock',String(1-b.telegraphT/(b.lockTotal||.6)));
}
window.REDLINE_COMBAT188=()=>({...window.REDLINE_BOT_COMBAT_STATUS,activeLocks:CLASH.bots.filter(b=>b.telegraphT>0).length,activePulses:CLASH.bots.reduce((n,b)=>n+(b.redShots||[]).filter(f=>f.age<f.duration).length,0),ammo:CLASH.bots.map(b=>b.ammo)});
`;
section('function clashBotVisualBeam(b,to,bright){','function clashBotEMP(b){',combat+'\n');
section('// Choose actual targets: prefer the player in view, otherwise fight a nearby rival.',' // Each overtake is rewarded once until a rival completes another lap.','r188Combat(b,dt);\n }\n');
rep("outsideArc:0,cancelledLocks:0,lastResult:'none'","outsideArc:0,cancelledLocks:0,locks:0,playerLocks:0,commits:0,scans:0,rivalHits:0,lastResult:'none'");
rep("Object.assign(window.REDLINE_BOT_COMBAT_STATUS,{shots:0,playerShots:0,hits:0,blocked:0,evaded:0,shielded:0,lastResult:'none'});","Object.assign(window.REDLINE_BOT_COMBAT_STATUS,{shots:0,playerShots:0,hits:0,blocked:0,evaded:0,shielded:0,outsideArc:0,cancelledLocks:0,locks:0,playerLocks:0,commits:0,scans:0,rivalHits:0,lastResult:'none'});R188.lastPlayerLock=-Infinity;");
rep("b.fireT=3.4+i*1.1+Math.random()*1.3;","b.fireT=3.05+i*.43;");
rep("if(b.redShots)for(const fx of b.redShots){fx.age=fx.duration;fx.a.visible=false;fx.b.visible=false;}b.mesh.visible=CLASH.gameMode","r188Reset(b);b.mesh.visible=CLASH.gameMode");
rep("if(b.redShots)for(const fx of b.redShots){fx.age=fx.duration;fx.a.visible=false;fx.b.visible=false;}if(b.debris)","r188Reset(b);if(b.debris)");
rep("for(const fx of bot.redShots||[]){fx.age=fx.duration;fx.a.visible=false;fx.b.visible=false;}","r188Reset(bot);");
rep("b.empRing.visible=false;continue;}\n  if(b.respawnT>0)","b.empRing.visible=false;r188Reset(b);continue;}\n  if(b.respawnT>0)");
rep("function drawRedlineScene(dt=1/60){stage3Draw153();r157Draw(dt);","function drawRedlineScene(dt=1/60){stage3Draw153();r157Draw(dt);if(!window.REDLINE_188_LAST_HUD||performance.now()-window.REDLINE_188_LAST_HUD>90){window.REDLINE_188_LAST_HUD=performance.now();r188ThreatHUD();}");
// Water's flow solver stays intact; strengthen current-driven foam and darker wet erosion at the banks.
rep("float foam=clamp(bankFoam+lace*rapids+vFoam*.36*smoothstep(.22,.75,f.y),0.,.79);","float turbulentStreak=smoothstep(.56,.89,f.y)*smoothstep(.44,.80,f.x)*smoothstep(.35,1.7,sp);float foam=clamp(bankFoam*1.22+lace*rapids*1.40+vFoam*.48*smoothstep(.22,.75,f.y)+turbulentStreak*.12,0.,.88);");
rep("albedo*=mix(vec3(1.),vec3(.70,.76,.77),wet*.46);","float runoff=wet*smoothstep(.36,.76,landNoise(vec2(unit.x*.049,P.y*.016)));albedo*=mix(vec3(1.),vec3(.57,.66,.65),wet*.54+runoff*.16);albedo*=1.-.10*pow(max(0.,1.-abs(2.*bedding-1.)),7.)*smoothstep(.20,.70,mineral);");
s=s.replaceAll("window.REDLINE_RELEASE='v185-stage1-candidate'","window.REDLINE_RELEASE='v188-stage2-candidate'");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));html=html.replace(engine,next);
html=html.replace('</head>',"<style>#r188-threat{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:18;color:#ff423d;font:700 clamp(12px,1.3vw,18px) system-ui,sans-serif;letter-spacing:.12em;text-shadow:0 2px 5px #000,0 0 12px #000;pointer-events:none;white-space:nowrap;padding-bottom:5px}#r188-threat:after{content:'';position:absolute;bottom:0;left:0;width:calc(var(--lock,0)*100%);height:2px;background:#ff493d}#r188-threat[hidden]{display:none}@media(max-width:600px){#r188-threat{top:25%;font-size:11px}}</style></head>");write('game.html',html);
// Frost: strengthen physical snow deposition on sheltered ledges and subtle clear ice scatter without new texture fetches.
s=read('assets/frost/shaders.js');
rep("float rock=smoothstep(.31,.86,(1.-slope)*1.40+(detail-.42)*.58+(.50-coarse)*.40+(.50-wind)*1.03+smoothstep(150.,370.,P.y)*.13);","float driftDeposit=smoothstep(.28,.77,slope)*smoothstep(.40,.72,wind*.65+coarse*.35);float rock=smoothstep(.31,.86,(1.-slope)*1.40+(detail-.42)*.58+(.50-coarse)*.40+(.50-wind)*1.03+smoothstep(150.,370.,P.y)*.13-driftDeposit*.19);");
rep("base*=1.-depot*(rut*.13+tread*.035);","base*=1.-depot*(rut*.24+tread*.075);base=mix(base,vec3(.74,.82,.90),depot*lanes*(1.-rut)*smoothstep(.66,.9,detail)*.09);");
rep("lit+=base*vec3(.12,.34,.40)*rim*(.48+.52*ice);","lit+=base*vec3(.12,.34,.40)*rim*(.48+.52*ice);lit+=base*vec3(.07,.20,.28)*(1.-rough)*(.45+.55*ice)*(1.-nd);");

new vm.Script(s);write('assets/frost/shaders.js',s);
// Iron: preserve original shader fog hooks and add directionally coherent salt/runoff and puddle gloss.
const pack=path.join(out,'iron-tide.pack');s=zlib.gunzipSync(fs.readFileSync(pack)).toString('utf8');
rep("float iSoot=smoothstep(.55,.86,iNoise(vIndustrialWorld.xz*.11+vIndustrialWorld.yy*.028))*iVertical*uIndustrialWear*.32;","float iSoot=smoothstep(.55,.86,iNoise(vIndustrialWorld.xz*.11+vIndustrialWorld.yy*.028))*iVertical*uIndustrialWear*.32;float iSalt=smoothstep(.62,.87,iNoise(vIndustrialWorld.xz*.14+vIndustrialWorld.yy*.013))*iVertical*(1.-smoothstep(3.,36.,vIndustrialWorld.y))*uIndustrialWear;float iWet=(1.-smoothstep(.25,5.,vIndustrialWorld.y))*smoothstep(.34,.72,iCoast);");
rep("diffuseColor.rgb*=1.-iSoot;","diffuseColor.rgb*=1.-iSoot;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.42,.36),iSalt*.23);diffuseColor.rgb*=1.-iWet*.13;");
rep("roughnessFactor=mix(roughnessFactor,.95,iCorrosion*.44);","roughnessFactor=mix(mix(roughnessFactor,.95,iCorrosion*.60),.30,iWet*.32);");
new vm.Script(s);fs.writeFileSync(pack,zlib.gzipSync(s,{level:6}));console.log('V188_STAGE2_COMBAT_SURFACE_PASS');
};