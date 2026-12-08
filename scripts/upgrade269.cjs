'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=out=>{
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s),edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v269 anchor '+a.slice(0,120));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),r=read('rivals154.js');
const pure=fs.readFileSync(path.join(__dirname,'race269.js'),'utf8');
// Keep the browser/Node rival strategy standalone. Store the helper lexically, avoiding a second dependency request.
r=pure+'\n'+r;
r=edit(r,'if(s.level==="adaptive"&&tr.lead&&tr.lead.along<85)score+=projectedLaneRisk(s,ctx,lane);','if(s.level!=="cadet"&&((tr.lead&&tr.lead.along<100)||(tr.behind&&tr.behind.along>-35)))score+=REDLINE_RACE269.laneRisk(ctx,lane)*1.5;');
r=edit(r,'if(ctx.clear(add(ctx.target,side,s.lane)))pick.lane=s.lane;','if(ctx.clear(add(ctx.target,side,s.lane))&&REDLINE_RACE269.laneRisk(ctx,s.lane)<.68)pick.lane=s.lane;');
r=edit(r,'&&Math.abs(q.lane)>Math.max(2.5,ctx.radius*.85);const danger=','&&Math.abs(q.lane)>Math.max(2.5,ctx.radius*.85)&&REDLINE_RACE269.laneRisk(ctx,q.lane)<.78;const danger=');
r=edit(r,"(ctx.fastCourse?Math.max(.30,P.reserve+.03):Math.max(.52,P.reserve+.18))","REDLINE_RACE269.boostReserve(P,s.level,passing,ctx.fastCourse)");
r=edit(r,"&&q.mode!=='OVERTAKE')desired=","&&(q.mode!=='OVERTAKE'||tr.lead.ttc<.5&&tr.lead.along<ctx.radius*2))desired=");
// Keep the existing physical trajectory, collision checks, speed cap, and gate validation.
s=edit(s,"const guidedRival=verified&&verified.id===REDLINE_LOCK_STATE.id?verified.target:null;","const guidedRival=redlineUI.config.aimAssist&&verified&&verified.id===REDLINE_LOCK_STATE.id?verified.target:null;");
s=edit(s,"const v=r188Velocity(guidedRival),lat=v.clone().addScaledVector(assisted,-v.dot(assisted)).length();","const lat=REDLINE_RACE269.transverseRelative(r188Velocity(guidedRival).toArray(),[FL.vx||0,FL.vy||0,FL.vz||0],assisted.toArray());");
s=edit(s,"const chaseAim=config.view!==1;","const chaseAim=config.view!==1||!!window.REDLINE_MOBILE_CONTROLS?.available;");
s=edit(s,"const aim=redlineUI.config.view===1?(redlineUI.aim||{x:0,y:0}):{x:0,y:0};","const aim=redlineUI.config.view===1&&!window.REDLINE_MOBILE_CONTROLS?.available?(redlineUI.aim||{x:0,y:0}):{x:0,y:0};");
// Direct camera-ray hit remains exact, but target snap outside the ray is no longer allowed.
// The committed lock uses the bounded V262 guidance instead.
const a=s.indexOf('  const best=target();\n  if(config.aimAssist&&best&&bestDistWithin(best)){'),b=s.indexOf('  return point;',a);assert(a>=0&&b>a);s=s.slice(0,a)+s.slice(b);
// Keep the existing mobile reticle, with no additional popup. Warning is visible even without the desktop threat widget.
s=edit(s,'if(!b){if(r229ThreatEl)r229ThreatEl.hidden=true;','document.body.classList.toggle("r269-incoming",!!b);document.body.classList.toggle("r269-committed",!!b?.lockCommitted);if(!b){if(r229ThreatEl)r229ThreatEl.hidden=true;');
h=edit(h,'</head>','<style id="r269-combat-cue">html body.r267-mobile.rl-play.r269-incoming #rlReticle#rlReticle::before{border-color:#ffc46a!important;box-shadow:0 0 0 2px #10151a,0 0 9px #ffc46a!important}html body.r267-mobile.rl-play.r269-committed #rlReticle#rlReticle::before{border-color:#ff394f!important;box-shadow:0 0 0 2px #10151a,0 0 12px #ff394f!important}</style></head>');
s=edit(s,"window.REDLINE_RELEASE='v268-mobile-polish';","window.REDLINE_RELEASE='v269-race-balance';");
new vm.Script(r);new vm.Script(s);write('rivals154.js',r);
const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V269_BALANCE_BUILD_PASS');
};
