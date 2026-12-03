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
const base=load('dist159/game.html'),next=load('dist159/game.html');vm.runInContext(fs.readFileSync('scripts/fixtures/v215-mouse-stick.js','utf8'),base);
const deg=x=>x*180/Math.PI;
function run(ctx,axis,airframe,hz=60,px=70,boost=false){
 const f=ctx.REDLINE_FLIGHT.createFlight(),s=ctx.REDLINE_MOUSE_STICK.create(),settings={thrust:65,agility:55,stability:70,handlingMode:'expert',airframe,minAltitude:-10000,maxAltitude:10000};
 f.y=4000;
 for(let i=0;i<180;i++)ctx.REDLINE_FLIGHT.stepFlight(f,{throttle:1,boost},settings,1/60);
 s.begin('locked',f.yaw);const y=f.y,yaw=f.yaw;
 s.feed(axis==='yaw'?px:0,axis==='pitch'?-px:0);
 let first=0,maxVy=0;
 for(let i=0;i<hz;i++){s.step(1/hz,.7,.65,f.yaw);if(!i)first=s.pitch;ctx.REDLINE_FLIGHT.stepFlight(f,{throttle:1,boost,headingTarget:s.headingTarget,pitch:s.pitch},settings,1/hz);maxVy=Math.max(maxVy,Math.abs(f.vy));}
 return {yaw:Math.abs(deg(Math.atan2(Math.sin(f.yaw-yaw),Math.cos(f.yaw-yaw)))),pitch:deg(s.pitch),firstPitch:deg(first),climb:f.y-y,vy:maxVy,speed:f.speed};
}
const report=[];
function lift(ctx,dir){const f=ctx.REDLINE_FLIGHT.createFlight();f.y=4000;const settings={thrust:65,agility:55,stability:70,handlingMode:'expert',airframe:'kestrel',minAltitude:-10000,maxAltitude:10000};for(let i=0;i<60;i++)ctx.REDLINE_FLIGHT.stepFlight(f,{lift:dir},settings,1/60);return f.y;}
for(const dir of [-1,1])assert.equal(lift(base,dir),lift(next,dir));
for(const craft of ['kestrel','blade','copper','spirit','delorean','podracer','apex','batmobile','skycar']){
 const oldX=run(base,'yaw',craft),newX=run(next,'yaw',craft),oldY=run(base,'pitch',craft),newY=run(next,'pitch',craft);
 assert(newX.yaw>oldX.yaw*.75&&newX.yaw<oldX.yaw*.85,craft+' yaw');assert(newY.climb>oldY.climb*1.15&&newY.climb<oldY.climb*1.35,craft+' climb');assert(newY.firstPitch>oldY.firstPitch*1.20);
 report.push({craft,oldYaw:oldX.yaw,newYaw:newX.yaw,oldClimb:oldY.climb,newClimb:newY.climb});
}
const s=next.REDLINE_MOUSE_STICK.create();s.begin('locked',0);s.feed(0,-500);for(let i=0;i<120;i++)s.step(1/60,.7,.65,0);
 assert.equal(s.pitch,.31);s.level();s.step(1/60,.7,.65,0);assert.equal(s.pitch,0);s.feed(0,70);s.step(1/60,.7,.65,0);assert(s.pitch<0);s.reset();assert.equal(s.pitch,0);
for(const axis of ['yaw','pitch'])for(const boost of [false,true]){const positive=run(next,axis,'kestrel',60,70,boost),negative=run(next,axis,'kestrel',60,-70,boost);assert(Math.abs(positive.yaw-negative.yaw)<.001);assert(Math.abs(positive.climb+negative.climb)<.001);}
const a=run(next,'pitch','kestrel',30),b=run(next,'pitch','kestrel',120);assert(Math.abs(a.pitch-b.pitch)<.05);assert(Math.abs(a.climb-b.climb)<3);
console.log(JSON.stringify({report,frameRate:{at30:a,at120:b}},null,2));
fs.writeFileSync('v217-controls-report.json',JSON.stringify({report,frameRate:{at30:a,at120:b}},null,2));
console.log('V217_AXIS_RESPONSE_PASS');
