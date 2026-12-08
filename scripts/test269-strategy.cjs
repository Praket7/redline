'use strict';
const assert=require('node:assert/strict'),R=require('./race269.js'),AI=require('../dist159/rivals154.js');
const ctx={id:'self',p:[0,0,0],v:[110,0,0],forward:[1,0,0],target:[45,0,0],radius:2.4,width:12,speed:110,others:[{id:'lead',p:[24,0,0],v:[78,0,0],speed:78},{id:'right',p:[-2,0,7],v:[115,0,0],speed:115}],clear:()=>true,cruise:180,boost:220,lateral:400,brake:400,samples:[],energy:.95,tick:180,pack:true};
const mid=R.laneRisk(ctx,0),left=R.laneRisk(ctx,-7.68),right=R.laneRisk(ctx,7.68);
assert(mid>left&&right>left);assert(R.passSafe(ctx,-7.68));assert(!R.passSafe(ctx,0));for(const level of ['club','elite','adaptive']){const s=AI.create(0,level,91);assert(AI.chooseLane(s,ctx,AI.traffic(s,ctx)).lane<0);}
assert.equal(R.transverseRelative([110,0,35],[110,0,35],[1,0,0]),0);assert.equal(R.transverseRelative([110,0,35],[110,0,0],[1,0,0]),35);assert.equal(R.transverseRelative([170,0,0],[110,0,0],[1,0,0]),0);
assert(R.boostReserve(AI.PROFILES.viper,'club',true,true)<R.boostReserve(AI.PROFILES.viper,'club',false,true));assert.equal(R.boostReserve(AI.PROFILES.viper,'cadet',true,true),R.boostReserve(AI.PROFILES.viper,'cadet',false,true));
let seed=269,count=0;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<2400;i++){const q={...ctx,others:[{id:'lead',p:[rand()*100-20,rand()*20-10,rand()*24-12],v:[rand()*220,0,rand()*40-20],speed:rand()*180}],energy:rand(),speed:rand()*220,tick:i+180};const lane=(rand()-.5)*24,risk=R.laneRisk(q,lane);assert(Number.isFinite(risk)&&risk>=0&&risk<=1);const a=AI.create(i%7,['cadet','club','elite','adaptive'][i%4],i+1),d=AI.decide(a,q,null);assert(Number.isFinite(d.desired)&&d.desired>=0&&d.desired<=q.boost&&d.throttle>=0&&d.throttle<=1);count++;}
console.log('V269_STRATEGY_PASS',JSON.stringify({mid,left,right,count,relativeAim:true}));
