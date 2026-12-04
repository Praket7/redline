'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function load(file){
 const html=fs.readFileSync(file,'utf8'),ctx=vm.createContext({});
 for(const token of ['root.REDLINE_AIRFRAMES=api','root.REDLINE_FLIGHT=api','root.REDLINE_MOUSE_STICK=api']){
  const i=html.indexOf(token);assert(i>=0,token);
  const a=html.lastIndexOf('<script>',i)+8,b=html.indexOf('</script>',i);assert(a>=8&&b>a);
  vm.runInContext(html.slice(a,b),ctx);
 }
 return ctx;
}
const {REDLINE_FLIGHT:F,REDLINE_AIRFRAMES:A}=load('dist159/game.html');
const courses=['raven','grand','iron','frost'],modes=['easy','sport','expert'],craft=Object.keys(A.all),report=[];
assert.equal(craft.length,9);
const steps=[{sec:3,input:{throttle:1}},{sec:5,input:{throttle:1,boost:true}},{sec:2,input:{throttle:1,steer:.7,pitch:.13}},{sec:2,input:{throttle:1,steer:-.7,pitch:-.13}},{sec:3,input:{throttle:1,strafe:.7,lift:1}},{sec:3,input:{throttle:1,strafe:-.7,lift:-1}},{sec:2,input:{brake:true}},{sec:2,input:{throttle:-1}},{sec:3,input:{throttle:1,boost:true}},{sec:2,input:{brake:true}}];
function sim(course,airframe,handlingMode,hz){const settings={...F.raceSettings(course,airframe),handlingMode,speedReduction:30},f=F.createFlight(),env=A.envelope(handlingMode,settings.thrust,airframe,30);let peak=0,minEnergy=1,boost=0,ticks=0,peakYaw=0,peakY=-Infinity,lowestY=Infinity;
 for(const {sec,input} of steps)for(let i=0;i<sec*hz;i++){ticks+=F.stepFlight(f,input,settings,1/hz);assert([f.x,f.y,f.z,f.vx,f.vy,f.vz,f.yaw,f.speed,f.energy,f.roll,f.pitch].every(Number.isFinite));assert(f.energy>=0&&f.energy<=1);assert(f.speed<=env.maxCruise+env.boostExtra+1e-6);assert(f.y>=settings.minAltitude-1e-6&&f.y<=settings.maxAltitude+1e-6);peak=Math.max(peak,f.speed);minEnergy=Math.min(minEnergy,f.energy);peakYaw=Math.max(peakYaw,Math.abs(f.turnRate));peakY=Math.max(peakY,f.y);lowestY=Math.min(lowestY,f.y);if(f.boosting)boost+=1/hz;}
 assert(Math.abs(f.speed)<.01);assert(peak>env.maxCruise);assert(peakYaw>.05);assert(peakY>lowestY+1);assert(boost>0);assert.equal(ticks,steps.reduce((n,x)=>n+x.sec,0)*120);return {encoded:Array.from(F.encodeState(f)),peak,minEnergy,boost,ticks,peakYaw,peakY,lowestY};
}
for(const course of courses)for(const airframe of craft)for(const handlingMode of modes){const a=sim(course,airframe,handlingMode,30),b=sim(course,airframe,handlingMode,60),c=sim(course,airframe,handlingMode,120);for(let i=0;i<a.encoded.length;i++){assert(Math.abs(a.encoded[i]-b.encoded[i])<1e-6,course+' '+airframe+' '+handlingMode+' frame rate');assert(Math.abs(c.encoded[i]-b.encoded[i])<1e-6);}report.push({course,airframe,handlingMode,peak:b.peak,minEnergy:b.minEnergy,boost:b.boost,ticks:b.ticks,peakYaw:b.peakYaw,peakY:b.peakY,lowestY:b.lowestY});}
fs.writeFileSync(process.env.REDLINE_MATRIX_OUT||'v221-flight-matrix.json',JSON.stringify({configurations:report.length,frameRates:[30,60,120],scenarios:steps,report},null,2));console.log('V221_MATRIX_PASS',report.length,'configurations',report.length*3,'simulations',report.reduce((n,x)=>n+x.ticks*3,0),'120Hz physics ticks');
