'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v227 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old),r=read('rivals154.js');
 const pairs=[
  [
    "const pace=[.995,.998,.965,.935,.980,.90,.955][n]+.018*wave+.012*surge;",
    "const pace=[1,1,.995,.99,.998,.985,.992][n]+.008*wave+.004*surge;"
  ],
  [
    "Math.max(.88,Math.min(1,pace))",
    "Math.max(.96,Math.min(1,pace))"
  ],
  [
    "*[1,.99,.96,.94,.98,.92,.97][b.index%7]",
    "*[1,1,.995,.99,.998,.985,.992][b.index%7]"
  ],
  [
    "b.hitCount=(b.hitCount||0)+1;b.respawnT=REDLINE_DESTRUCTION.DEBRIS_TIME+.12;b.stunT=.55;",
    "b.hitCount=(b.hitCount||0)+1;b.r227LastDestroyed=raceT;b.respawnT=1.15;b.stunT=.25;"
  ],
  [
    "if(b.respawnT===0){b.velocity=0;b.speed=0;if(b.aiFlight154)b.aiFlight154.speed=0;b.stunT=.55;b.r226Grace=1.65;b.fireT=2.3;}",
    "if(b.respawnT===0){b.debris?.clear();const restart=Math.min(55,r219Envelope().maxCruise);b.velocity=restart;b.speed=restart;if(b.aiFlight154)b.aiFlight154.speed=restart;b.stunT=.25;b.r226Grace=1.65;b.fireT=2.3;}"
  ],
  [
    "b.r226Grace=0;b.fireT=3.05",
    "b.r226Grace=0;b.r227LastDestroyed=-Infinity;b.fireT=3.05"
  ],
  [
    "if(target===st&&(CLASH.bots.some",
    "if(target!==st&&raceT-(target.r227LastDestroyed??-Infinity)<6.5)continue;if(target!==st&&CLASH.bots.some(o=>o!==b&&o.targetBot===target&&o.telegraphT>0))continue;if(target===st&&(CLASH.bots.some"
  ],
  [
    "b.fireT=(rushArcade211()?4.3:2.8)+(1-attack)*2.2;",
    "b.fireT=(target===st?(rushArcade211()?4.3:2.8):rushArcade211()?5.8:2.8)+(1-attack)*2.2;"
  ]
];
 for(const [a,b] of pairs)s=edit(s,a,b);
 const rivalPairs=[
  [
    "elite?Math.max(.96,P.grip):P.grip",
    "elite?Math.max(.99,P.grip):Math.max(.88,P.grip)"
  ],
  [
    "elite?Math.max(.99,P.pace):P.pace",
    "elite?1:Math.max(.94,P.pace)"
  ],
  [
    "club:{pace:.87,grip:.85,delay:8,error:1}",
    "club:{pace:.94,grip:.92,delay:7,error:.65}"
  ],
  [
    "adaptive:{pace:.88,grip:.90,delay:6,error:.65}",
    "adaptive:{pace:.95,grip:.95,delay:6,error:.45}"
  ],
  [
    "const passing=elite&&q.mode==='OVERTAKE'",
    "const passing=(elite||s.level==='club'||s.level==='adaptive')&&q.mode==='OVERTAKE'"
  ],
  [
    "Math.max(2.7,ctx.radius*1.1)",
    "Math.max(2.5,ctx.radius*.85)"
  ],
  [
    "tr.lead.along<60&&!passing",
    "tr.lead.along<40&&!passing"
  ],
  [
    "(tr.lead.along-18)*.8",
    "(tr.lead.along-12)*1.15"
  ],
  [
    "danger>.82",
    "danger>.91"
  ]
];
 for(const [a,b] of rivalPairs)r=edit(r,a,b);
 new vm.Script(r);write('rivals154.js',r);new vm.Script(s);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V227_COMPETITIVE_PACE_PASS');
};
