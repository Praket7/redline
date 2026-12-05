const assert=require('node:assert/strict'),T=require('./telemetry230.js');
const s=T.create();for(let i=0;i<=1200;i++)T.sample(s,i/60,100,i<=600,i>900,i>=30&&i<120);
T.event(s,'MISSED CHECKPOINT',3);T.event(s,'MISSED CHECKPOINT',3.1);T.event(s,'MISSED CHECKPOINT',6);T.event(s,'LASER STRIKE',8);
const r=T.finish(s,20);assert(T.valid(r));assert.equal(r.seconds,20);assert.equal(r.avgSpeed,100);assert.equal(r.boostPct,50);assert.equal(r.brakePct,25);assert.equal(r.contacts,1);assert.equal(r.misses,2);assert.equal(r.strikes,1);assert(T.advice(r).includes('checkpoint'));
const empty=T.create();T.sample(empty,0,100,0,0,0);T.sample(empty,10,100,0,0,0);assert.equal(T.finish(empty,10),null);assert.equal(T.valid({...r,boostPct:101}),false);assert.equal(T.valid({...r,contacts:-1}),false);assert.equal(T.valid({...r,avgSpeed:NaN}),false);assert.equal(T.advice(null),'');
console.log('V230_TELEMETRY_PASS',JSON.stringify(r));
