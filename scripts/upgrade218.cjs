'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v218 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
 h=edit(h,"const scale=clamp(sensitivity,.25,2.5)*.76; // v217: calmer horizontal response","const scale=clamp(sensitivity,.25,2.5)*.82; // v218: midpoint refinement");
 h=edit(h,"this.pitch=clamp(this.pitch-dy*.00345*1.15*clamp(pitchSensitivity,.35,2.5),-.31,.31);","this.pitch=clamp(this.pitch-dy*.00345*1.07*clamp(pitchSensitivity,.35,2.5),-.31,.31);");
 h=edit(h,"const y=clamp(-dy*clamp(sensitivity,.25,2.5)*1.15/(Math.max(.5,dt*60)*19),-1,1);","const y=clamp(-dy*clamp(sensitivity,.25,2.5)*1.07/(Math.max(.5,dt*60)*19),-1,1);");
 // Optional local reduction: default zero preserves the exact network-authority envelope.
 h=edit(h,"function envelope(mode='easy',thrust=80,id='kestrel'){","function envelope(mode='easy',thrust=80,id='kestrel',speedReduction=0){");
 h=edit(h,"maxCruise:b.maxCruise*p.cruise,boostExtra:b.boostExtra*p.boost","maxCruise:Math.max(25,b.maxCruise*p.cruise-clamp(speedReduction,0,30)),boostExtra:b.boostExtra*p.boost");
 h=edit(h,"function stats(id='kestrel',mode='easy',thrust=80,agility=75){","function stats(id='kestrel',mode='easy',thrust=80,agility=75,speedReduction=0){");
 h=edit(h,"e=envelope(mode,thrust,id),a=clamp(agility,0,100)/100","e=envelope(mode,thrust,id,speedReduction),a=clamp(agility,0,100)/100");
 h=edit(h,"function speedEnvelope(mode='easy',thrust=80,airframe='kestrel'){","function speedEnvelope(mode='easy',thrust=80,airframe='kestrel',speedReduction=0){");
 h=edit(h,"return AIRFRAMES.envelope(mode,thrust,airframe);","return AIRFRAMES.envelope(mode,thrust,airframe,speedReduction);");
 h=edit(h,"speedEnvelope(mode,settings.thrust??65,settings.airframe);","speedEnvelope(mode,settings.thrust??65,settings.airframe,settings.speedReduction??0);");
 s=edit(s,"activeFlightSteps=stepFlight(FL,inp,{flowRegen:","activeFlightSteps=stepFlight(FL,inp,{speedReduction:r218PlayerSpeedReduction(),flowRegen:");
 s=edit(s,"function r214Pace(b){","function r218PlayerSpeedReduction(){return REDLINE_ONLINE.isRacing||REDLINE_SHARED_WORLD.racing?0:30;}\nfunction r214Pace(b){");
 s=edit(s,"return rushEnabled211()?base*(1+[.015,.035,0,-.015,.008,-.025,-.006][b.index%7]):1;","const courseFactor={raven:.81,grand:.954,iron:.954,frost:.95}[REDLINE_WORLD]||.954;return rushEnabled211()?base*courseFactor*(1+[.015,.035,0,-.015,.008,-.025,-.006][b.index%7]):1;");
 // Keep physical rival envelope unmodified: target only the measured 3–4 second change, independently of player reduction.
 s=edit(s,"const stats=REDLINE_AIRFRAMES.stats(id,config.handlingMode,P.t,P.a);","const stats=REDLINE_AIRFRAMES.stats(id,config.handlingMode,P.t,P.a,r218PlayerSpeedReduction());");
 s=edit(s,"const gaugeMax=REDLINE_AIRFRAMES.stats(config.model,config.handlingMode,P.t,P.a).boostSpeed;","const gaugeMax=REDLINE_AIRFRAMES.stats(config.model,config.handlingMode,P.t,P.a,r218PlayerSpeedReduction()).boostSpeed;");
 s=edit(s,"dialSettings.thrust,dialSettings.agility).boostSpeed","dialSettings.thrust,dialSettings.agility,r218PlayerSpeedReduction()).boostSpeed");
 s=s.replaceAll("redlineUI.config.agility||75).boostSpeed","redlineUI.config.agility||75,r218PlayerSpeedReduction()).boostSpeed");
 s=edit(s,"const specs=REDLINE_AIRFRAMES.stats(id,redlineUI.config.handling||'sport',redlineUI.config.thrust||80,redlineUI.config.agility||75);","const specs=REDLINE_AIRFRAMES.stats(id,redlineUI.config.handling||'sport',redlineUI.config.thrust||80,redlineUI.config.agility||75,r218PlayerSpeedReduction());");
 s=s.replaceAll("window.REDLINE_RELEASE='v217-vertical-priority-preview'","window.REDLINE_RELEASE='v218-refined-handling-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 if(next!==old){write(next,s);fs.unlinkSync(path.join(out,old));h=h.replace(old,next);}
 write('game.html',h);console.log('V218_REFINED_HANDLING_PASS');
};
