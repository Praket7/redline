'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v215 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 // Keep the physical cap fixed per difficulty; vary the desired pace, not the actual velocity.
 s=edit(s,'const base={cadet:1.19,club:1.43,adaptive:1.50,elite:1.66}[level]||1.43','const base={cadet:1.15,club:1.35,adaptive:1.42,elite:1.53}[level]||1.35');
 const strategy=`
 function r215Style(b){
  if(!rushEnabled211())return {pace:1,lane:0};
  const n=b.index%7,phase=(n*1.73+(rush211.seed%997)*.013),t=raceT;
  // Smooth independent attacking and conserving phases; no dependence on position or player lead.
  const wave=Math.sin(t*(.53+n*.023)+phase),surge=Math.sin(t*.21+phase*2.1);
  const pace=.955+.046*wave+.025*surge;
  const lane=(Math.sin(t*.28+phase)*.64+Math.sin(t*.12+phase*1.9)*.36)*(IRON?2.4:6.0);
  return {pace:Math.max(.88,Math.min(1.025,pace)),lane};
 }
 `;
 s=edit(s,'function r214Pace(b){',strategy+'\nfunction r214Pace(b){');
 s=edit(s,'const pace214=r214Pace(b),lateral=','const pace214=r214Pace(b),style215=r215Style(b),lateral=');
 s=edit(s,'cruise:pilotEnvelope.cruise*pace214,boost:pilotEnvelope.boostSpeed*pace214,','cruise:pilotEnvelope.cruise*pace214*style215.pace,boost:pilotEnvelope.boostSpeed*pace214*style215.pace,');
 s=edit(s,'d.desired>=pilotEnvelope.boostSpeed*pace214*.92','d.desired>=pilotEnvelope.boostSpeed*pace214*style215.pace*.92');
 // Use existing rate-limited steering and collision checks for lane variation.
 s=edit(s,'let avoid=rivalPlan154.lane+(b.r191Intent?.laneBias||0);','let avoid=rivalPlan154.lane+(b.r191Intent?.laneBias||0)+r215Style(b).lane;');
 s=edit(s,'(b.aiDecision154?.lane||0);if(gateNear)','((b.aiDecision154?.lane||0)+r215Style(b).lane);if(gateNear)');
 s=edit(s,'([-5,0,5,-8,8,-3,3][b.index%7])*Math.min(1,Math.max(0,raceT/3))','([-5,0,5,-8,8,-3,3][b.index%7]+r215Style(b).lane*.6)*Math.min(1,Math.max(0,raceT/3))');
 // Raven reference plan first; avoid computing (and then throwing away) the full generic nav path.
 s=edit(s,'let nav=IRON?ironRivalPlan(b,dt):redlineS2RivalPlan(b,dt)||clashBotSafeRoute(b,t,p,b.lane,dt);','const ravenNav=r213RavenPlan(b,dt);let nav=ravenNav||(IRON?ironRivalPlan(b,dt):redlineS2RivalPlan(b,dt)||clashBotSafeRoute(b,t,p,b.lane,dt));');
 s=edit(s,'if(detour154&&!IRON&&!redlineS2RivalGate(b)?.dam)','if(!ravenNav&&detour154&&!IRON&&!redlineS2RivalGate(b)?.dam)');
 s=edit(s,"const pickupNav=REDLINE_WORLD==='raven'&&b.s2Gate===2?null:","const pickupNav=ravenNav||REDLINE_WORLD==='raven'&&b.s2Gate===2?null:");
 s=edit(s,'const ravenNav=r213RavenPlan(b,dt);if(ravenNav)nav=ravenNav;else{','if(!ravenNav){');
 // Bound recovery work: test direct approach before any detour search; examine a limited rotating set.
 const a=s.indexOf('   const delta=goal.clone().sub(p),distance=delta.length(),dir=delta.normalize(),side='),z=s.indexOf('\n  }\n }\n const target=b.r213Retreat||b.r212Recovery;',a);
 assert(a>0&&z>a);
 s=s.slice(0,a)+`   if(clear(p,goal)){b.r212Recovery=goal;b.r215Search=0;}
   else{
    const delta=goal.clone().sub(p),distance=delta.length(),dir=delta.normalize(),side=new THREE.Vector3(-dir.z,0,dir.x).normalize();
    let best=null,score=Infinity,cursor=b.r215Search||0;
    // At most four candidates per tick; rotate through the complete candidate set.
    for(let j=0;j<4;j++){const k=(cursor+j)%395;let q,forward=k<75;
     if(forward){const d=[18,36,60][Math.floor(k/25)],x=[0,-12,12,-24,24][Math.floor(k/5)%5],y=[0,-14,14,-28,28][k%5];q=p.clone().addScaledVector(dir,Math.min(d,distance)).addScaledVector(side,x).add(new THREE.Vector3(0,y,0));}
     else{const m=k-75,d=[18,32,48,72][Math.floor(m/80)],dy=[-.65,-.3,0,.3,.65][Math.floor(m/16)%5],theta=(m%16)*Math.PI/8;q=p.clone().add(new THREE.Vector3(Math.cos(theta)*d,dy*d,Math.sin(theta)*d));}
     if(!clear(p,q))continue;const direct=clear(q,goal);if(forward&&!direct)continue;
     const v=(direct?0:10000)+q.distanceTo(goal)+.25*p.distanceTo(q);if(v<score){score=v;best=q;}
    }
    b.r215Search=(cursor+4)%395;if(best){if(score>=10000)b.r213Retreat=best;else b.r212Recovery=best;}
   }`+s.slice(z);
 // The larger pack keeps shared mesh assets. Stagger scans rather than issuing visibility probes simultaneously.
 s=edit(s,'b.nextScan=raceT+R188.scan;','b.nextScan=raceT+(rushArcade211()?.22+b.index*.013:R188.scan);');
 // Skip finished or unrelated pickup candidates early; no reward semantics change.
 s=edit(s,'b.index<redlineUI.config.bots&&b.mesh.visible&&!b.respawnT&&!b.s4Eliminated&&b.r211Prev','b.index<redlineUI.config.bots&&b.mesh.visible&&!b.respawnT&&!b.s4Eliminated&&!Number.isFinite(b.finishSec)&&b.r211Prev');
 // Keep the existing pace diagnostics available for browser assertions.
 s=s.replaceAll("window.REDLINE_RELEASE='v214-competitive-pack-preview'","window.REDLINE_RELEASE='v215-fluid-rivals-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V215_FLUID_RIVAL_PATCH_PASS');
};
