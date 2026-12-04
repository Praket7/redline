'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v220 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),rivals=read('rivals154.js');
 // Distinct profiles, not position-based rubber banding. All multipliers <=1.
 s=edit(s,'const pace=.955+.046*wave+.025*surge;','const pace=[.995,.998,.965,.935,.980,.90,.955][n]+.018*wave+.012*surge;');
 s=edit(s,'*(IRON?2.4:6.0);','*(IRON?2.8:7.5);');
 s=edit(s,'Math.max(.88,Math.min(1.025,pace))','Math.max(.88,Math.min(1,pace))');
 // The rail cap was based on a legacy 235 lateral-acceleration constant. Allow a
 // conservative portion of the selected craft's actual turn budget, retaining the physical speed cap.
 s=edit(s,'const pace=Math.min(here.cap,ahead.cap)*Math.sqrt(r214Pace(b));','const profile220=REDLINE_AIRFRAMES.get(redlineActiveAirframe()),mode220=redlineUI.config.handlingMode||"sport",turn220=(mode220==="easy"?318:mode220==="expert"?575:362)*(.88+P.a/100*.22)*profile220.turnG;const pace=Math.min(here.cap,ahead.cap)*Math.sqrt(Math.max(1,turn220/235))*[1,.99,.96,.94,.98,.92,.97][b.index%7];');
 s=edit(s,'const gateNear=g?from.distanceTo(g.center)<45:false;let want=grid+(1-Math.exp(-d/42))*((b.aiDecision154?.lane||0)+r215Style(b).lane);if(gateNear)want=cl(want,-g.radius*.20,g.radius*.20);','const gateNear=g?from.distanceTo(g.center)<45:false;const phase=d/190+b.index*1.19,preferred=[-2.5,2.5,-1.4,1.4,0,-3.2,3.2][b.index%7],lane220=preferred*Math.cos(d/650+b.index*.44)+1.2*Math.sin(phase);let want=grid+(1-Math.exp(-d/42))*((b.aiDecision154?.lane||0)*.65+r215Style(b).lane+lane220);want=cl(want,-5.5,5.5);if(gateNear)want=cl(want,-g.radius*.20,g.radius*.20);');
 s=edit(s,'const lane=old+cl(want-old,-maxStrafe*.62*dt,maxStrafe*.62*dt),target=next.p.clone().addScaledVector(side,lane);','const lane=old+cl(want-old,-maxStrafe*.46*dt,maxStrafe*.46*dt),target=next.p.clone().addScaledVector(side,lane);const height220=(b.r220Height||0),wantHeight=0;b.r220Height=height220+cl(wantHeight-height220,-12*dt,12*dt);target.y+=b.r220Height;');
 s=edit(s,'let goal=target,usedLane=lane,move=clashBotAdvanceUntilCollision(from,goal,travel,2.4);','let goal=target,usedLane=lane,move=clashBotAdvanceUntilCollision(from,goal,travel,2.4);if(move.blocked&&Math.abs(b.r220Height)>.01){target.y-=b.r220Height;b.r220Height=0;move=clashBotAdvanceUntilCollision(from,target,travel,2.4);}');
 s=edit(s,'b.aiFlight154=REDLINE_FLIGHT.createFlight();b.r219Audit=null;','b.aiFlight154=REDLINE_FLIGHT.createFlight();b.r219Audit=null;b.r220Height=0;b.r220LastTarget=null;');
 // Change aim only while tracking: retain a genuine last-moment dodge window.
 s=edit(s,'const R188={range:410,commit:.19,minRange:22,scan:.12,playerGap:.42,lastPlayerLock:-Infinity};','const R188={range:410,commit:.075,minRange:15,scan:.12,playerGap:1.4,lastPlayerLock:-Infinity};');
 s=edit(s,'b.fireT=(rushArcade211()?3.2:.85)+(1-attack)*.75;b.telegraphT=.48+(1-attack)*.16;','b.fireT=(rushArcade211()?4.3:2.8)+(1-attack)*2.2;b.telegraphT=.48+(1-attack)*.16;');
 s=edit(s,'const lateral=new THREE.Vector3(-forward.z,0,forward.x).normalize(),spread=(1-attack)*6+3;','const lateral=new THREE.Vector3(-forward.z,0,forward.x).normalize(),spread=(1-attack)*4+1.2;');
 s=edit(s,'score=d*(target===st&&combat?.58:1);','score=d*(target===st?.75:1)*(target===b.r220LastTarget?1.24:1);');
 s=edit(s,'b.targetBot=target===st?null:target;r188Aim','b.targetBot=target===st?null:target;b.r220LastTarget=target;r188Aim');
 // Ray entry must precede the first solid surface; nearest aircraft intercepts a shot.
 s=edit(s,'const radius=player?(IRON?6.8:12):IRON?5.5:11,intercepted=REDLINE_RIVAL_HITSCAN.hits(from,resolved,current,radius);','const radius=player?(IRON?6.8:12):IRON?5.5:11,hitPoint=new THREE.Ray(from,dir).intersectSphere(new THREE.Sphere(current,radius),new THREE.Vector3()),intercepted=!!hitPoint&&from.distanceTo(hitPoint)<=from.distanceTo(resolved)+1e-6;');
 s=edit(s,'else if(intercepted&&player&&redlineLaserBreakup(b.label))','else if(intercepted&&player&&!rushArcade211()&&redlineLaserBreakup(b.label))');
 s=edit(s,"target.velocity*=.86;target.aiFlight154.speed=target.velocity;target.stunT=Math.max(target.stunT,.30);","target.velocity*=.94;target.aiFlight154.speed=target.velocity;target.stunT=Math.max(target.stunT,.16);");
 s=edit(s,"FL.speed*=.86;FL.vx*=.86;FL.vz*=.86;st.ic=.7;","FL.speed*=.90;FL.vx*=.90;FL.vz*=.90;st.ic=.9;");
 // A safe passing line should not inherit the lead rival's speed simply because it is nearby.
 rivals=edit(rivals,"const laneConflict=!ctx.pack||off<Math.max(6,ctx.radius*1.6);","const laneConflict=!ctx.pack||off<Math.max(3.8,ctx.radius*1.35);");
 rivals=edit(rivals,"const passing=elite&&q.mode==='OVERTAKE'&&Math.abs(q.lane)>Math.max(5,ctx.radius*1.2);","const passing=elite&&q.mode==='OVERTAKE'&&Math.abs(q.lane)>Math.max(2.7,ctx.radius*1.1);");
 // Preserve finite reserve and charge physics. Favor independent attack/conserve cycles.
 rivals=edit(rivals,'if(s.boost){if(!canBoost||ctx.energy<(elite?.08:P.reserve*.45))s.boost=false;}else if(canBoost&&ctx.energy>(elite?.26:Math.max(.52,P.reserve+.18))','if(s.boost){if(!canBoost||ctx.energy<(elite?(.065+P.reserve*.10):P.reserve*.45))s.boost=false;}else if(canBoost&&ctx.energy>(elite?(.17+P.reserve*.18):Math.max(.52,P.reserve+.18))');
 new vm.Script(rivals);write('rivals154.js',rivals);
 s=s.replaceAll("window.REDLINE_RELEASE='v219-fair-boost-preview'","window.REDLINE_RELEASE='v220-rival-duels-preview'");
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V220_RIVAL_DUELS_PASS');
};
