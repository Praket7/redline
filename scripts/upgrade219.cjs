'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v219 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 const a=s.indexOf('function r214Pace(b){'),z=s.indexOf('\n let r214Finish',a);assert(a>0&&z>a);
 s=s.slice(0,a)+`function r214Pace(b){return 1;}
 // Every rival uses the same longitudinal flight envelope as the selected player craft.
 function r219Envelope(){return REDLINE_AIRFRAMES.envelope(redlineUI.config.handlingMode||'sport',P.t,redlineActiveAirframe(),r218PlayerSpeedReduction());}
 function r219Audit(b,dt,command,before,settings){
  const f=b.aiFlight154,e=r219Envelope(),profile=REDLINE_AIRFRAMES.get(settings.airframe),a=b.r219Audit||(b.r219Audit={ticks:0,boostTicks:0,maxSpeed:0,maxCruise:0,violations:0,spent:0,recharged:0,rewardEnergy:0,priorEnergy:1});
  a.ticks++;const gain=before-a.priorEnergy;if(gain>0)a.rewardEnergy+=gain;
  if(f.boosting)a.boostTicks++;
  const delta=f.energy-before;if(delta<0)a.spent-=delta;else a.recharged+=delta;
  a.priorEnergy=f.energy;a.maxSpeed=Math.max(a.maxSpeed,b.velocity);
  if(!f.boosting&&b.velocity<=e.maxCruise+.1)a.maxCruise=Math.max(a.maxCruise,b.velocity);
  // Inertia above cruise after releasing boost is permitted, as it is for a human.
  if(b.velocity>e.maxCruise+e.boostExtra+1e-6||f.energy<0||f.energy>1||f.boosting&&before<=0||delta< -profile.boostDrain*dt-1e-6||delta>profile.boostRegen*1.5*dt+1e-6)a.violations++;
 }
 `+s.slice(z);
 s=edit(s,"const pilotEnvelope=REDLINE_AIRFRAMES.stats(redlineActiveAirframe(),raceMode,P.t,P.a);","const raw219=r219Envelope(),pilotEnvelope={cruise:raw219.maxCruise,boostSpeed:raw219.maxCruise+raw219.boostExtra};");
 s=edit(s,"cruise:pilotEnvelope.cruise*pace214*style215.pace,boost:pilotEnvelope.boostSpeed*pace214*style215.pace,","cruise:pilotEnvelope.cruise*Math.min(1,style215.pace),boost:pilotEnvelope.boostSpeed*Math.min(1,style215.pace),");
 s=edit(s,"const command={throttle:d.throttle,boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*pace214*style215.pace*.92,brake:d.brake}","const command={throttle:cl(d.desired/Math.max(1,pilotEnvelope.cruise),0,1),boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*Math.min(1,style215.pace)*.92,brake:d.brake}");
 s=edit(s,"REDLINE_FLIGHT.stepFlight(f,command,{...REDLINE_FLIGHT.raceSettings(REDLINE_WORLD,model),handlingMode,thrust:P.t,agility:P.a,stability:P.s??70,assist:redlineUI.config.beginnerAssist!==false,flowRegen:effects.regen,flowDrag:effects.drag},dt);\n b.velocity=Math.max(0,Math.min(pilotEnvelope.boostSpeed,f.speed))*pace214;","const settings219={...REDLINE_FLIGHT.raceSettings(REDLINE_WORLD,model),handlingMode,thrust:P.t,agility:P.a,stability:P.s??70,assist:redlineUI.config.beginnerAssist!==false,speedReduction:r218PlayerSpeedReduction(),flowRegen:effects.regen,flowDrag:effects.drag};const before219=f.energy;REDLINE_FLIGHT.stepFlight(f,command,settings219,dt);\n b.velocity=Math.max(0,Math.min(pilotEnvelope.boostSpeed,f.speed));r219Audit(b,dt,command,before219,settings219);");
 s=edit(s,"b.aiFlight154=REDLINE_FLIGHT.createFlight();b.aiFlow154=","b.aiFlight154=REDLINE_FLIGHT.createFlight();b.r219Audit=null;b.aiFlow154=");
 // Match actual player turn budget for the planner, not an artificially enhanced rival budget.
 s=edit(s,"handlingMode==='expert'?440:362","handlingMode==='expert'?575:362");
 s=edit(s,"brake=360*profile.brake*pace214","brake=(handlingMode==='easy'?420:handlingMode==='expert'?485:365)*profile.brake");
 // Retain earned FLOW and physical modules; no free extra battery. Limit boosts to useful racing straights.
 // The player and rival use the same exact stepFlight drain/regen and charge ceilings.
 s=s.replaceAll("window.REDLINE_RELEASE='v218-refined-handling-preview'","window.REDLINE_RELEASE='v219-fair-boost-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V219_FAIR_BOOST_PASS');
};
