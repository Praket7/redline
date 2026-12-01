'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v191 '+a.slice(0,100));s=s.replace(a,()=>b);};
const pursuit=[
"function r191TacticalPursuit(b,d,command,forward,dt){",
" const enabled=REDLINE_S4.selection()?.mode==='combat'&&!REDLINE_ONLINE.isRacing&&mode==='run';",
" if(!enabled||REDLINE_PLAYER_CRASH.active||b.stunT>0||d.hazard||d.brake||b.ammo<=0){b.r191Intent=null;return;}",
" const v=st.p.clone().sub(b.mesh.position),dist=v.length(),along=v.dot(forward),side=new THREE.Vector3(-forward.z,0,forward.x).normalize(),off=v.dot(side);",
" if(dist<35||dist>235||along<30||along/dist<.72||Math.abs(v.y)>32||Math.abs(off)>45||!REDLINE_RIVAL_FIRE_ARC.canEngage(b,st.p)){b.r191Intent=null;return;}",
" const gateInfo=redlineS2RivalGate(b);if(gateInfo&&gateInfo.center.distanceTo(b.mesh.position)<90){b.r191Intent=null;return;}",
" const rivals=CLASH.bots.filter(o=>o!==b&&o.r191Intent&&raceT-o.r191Intent.at<.32&&o.mesh.visible&&!o.respawnT);",
" if(rivals.length){b.r191Intent=null;return;}",
" if(!b.r191Intent||raceT-b.r191Intent.at>.18){if(!rivalVisible154(b.mesh.position.toArray(),st.p.toArray())){b.r191Intent=null;return;}b.r191Intent={at:raceT,laneBias:cl(off*.16,-6,6)};}",
" const playerAlong=new THREE.Vector3(FL.vx||0,FL.vy||0,FL.vz||0).dot(forward);",
" if(b.speed>playerAlong+22&&dist<155){command.boost=false;command.throttle=Math.min(command.throttle,.12);}",
" b.r191PursuitSeconds=(b.r191PursuitSeconds||0)+dt;",
"}",
"function rivalDecision154(b,dt,pilotEnvelope){"
].join('\n');
rep("function rivalDecision154(b,dt,pilotEnvelope){",pursuit);
rep("const effects=REDLINE_FLOW.effects(flow,tick);f.speed=Math.max(0,b.velocity);const command={throttle:d.throttle,boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*.97,brake:d.brake};","const effects=REDLINE_FLOW.effects(flow,tick);f.speed=Math.max(0,b.velocity);const command={throttle:d.throttle,boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*.97,brake:d.brake};r191TacticalPursuit(b,d,command,forward,dt);");
rep("let avoid=rivalPlan154.lane;","let avoid=rivalPlan154.lane+(b.r191Intent?.laneBias||0);");
rep("if(b.redShots)for(const fx of b.redShots){fx.age=fx.duration;fx.a.visible=false;fx.b.visible=false;}continue;","r188Reset(b);b.r191Intent=null;continue;");
rep("b.evasionTime=0;b.evasionCooldown=2+i;","b.r191Intent=null;b.r191PursuitSeconds=0;b.evasionTime=0;b.evasionCooldown=2+i;");
s=s.replaceAll("window.REDLINE_RELEASE='v190-stage2-candidate'","window.REDLINE_RELEASE='v191-stage2-preview'");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));write('game.html',html.replace(engine,next));
const pack=path.join(out,'iron-tide.pack');s=zlib.gunzipSync(fs.readFileSync(pack)).toString('utf8');
rep("renderer.toneMappingExposure=1.02;","renderer.toneMappingExposure=1.12;");
rep("new T.HemisphereLight(0xb5c7de,0x77695b,1.08)","new T.HemisphereLight(0xb5c7de,0x77695b,1.22)");
new vm.Script(s);fs.writeFileSync(pack,zlib.gzipSync(s,{level:6}));console.log('V191_TACTICAL_PURSUIT_AND_PORT_LIGHT_PASS');
};