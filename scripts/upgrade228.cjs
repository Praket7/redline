'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v228 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),r=read('rivals154.js');
 for(const [a,b] of [["const ctx={pack:rushEnabled211()", "const ctx={fastCourse:REDLINE_WORLD==='grand'||REDLINE_WORLD==='iron',pack:rushEnabled211()"], ["target.r227LastDestroyed??-Infinity)<6.5", "target.r227LastDestroyed??-Infinity)<((REDLINE_WORLD==='grand'||REDLINE_WORLD==='iron')&&rushArcade211()?11:6.5)"], ["rushArcade211()?5.8:2.8", "rushArcade211()?((REDLINE_WORLD==='grand'||REDLINE_WORLD==='iron')?9:5.8):2.8"], ["const command={throttle:cl(d.desired/Math.max(1,pilotEnvelope.cruise),0,1),boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*Math.min(1,style215.pace)*.92,brake:d.brake}", "const command={throttle:cl(d.desired/Math.max(1,pilotEnvelope.cruise),0,1),boost:d.boost&&d.desired>=pilotEnvelope.boostSpeed*Math.min(1,style215.pace)*((REDLINE_WORLD==='grand'||REDLINE_WORLD==='iron')?.88:.92),brake:d.brake}"]])s=edit(s,a,b);
 for(const [a,b] of [["cap>ctx.boost*.97&&desired>=cruise*.96&&danger<(elite?.42:.25)", "cap>ctx.boost*(ctx.fastCourse?.91:.97)&&desired>=cruise*(ctx.fastCourse?.94:.96)&&danger<(ctx.fastCourse?(elite?.58:.34):(elite?.42:.25))"], ["if(q.blocked||danger>.91)", "if(q.blocked||danger>(ctx.fastCourse?.95:.91))"], ["Math.max(.52,P.reserve+.18)", "(ctx.fastCourse?Math.max(.30,P.reserve+.03):Math.max(.52,P.reserve+.18))"]])r=edit(r,a,b);
 s=edit(s,'2*145*lengths[i]','2*175*lengths[i]');
 s=edit(s,'*(IRON?2.8:7.5);','*(IRON?1.9:7.5);');
 s=edit(s,'(b.aiDecision154?.lane||0)*.65+r215Style(b).lane+lane220','(b.aiDecision154?.lane||0)*.48+r215Style(b).lane+lane220');
 new vm.Script(r);write('rivals154.js',r);new vm.Script(s);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V228_LONG_COURSE_PACE_PASS');
};
