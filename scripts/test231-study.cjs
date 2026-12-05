'use strict';
const A=require('./study231.js'),assert=require('node:assert/strict');
const k='v229:raven:kestrel:expert:7:manual:noaim:80:75:70',other=k.replace('expert','sport');
const feedback={challenge:3,enjoyment:4,fairness:4,again:5};
const obs=(player=40,rivals=[31,32,33,34,35,36,37])=>({player,rivals,clean:true,rulesChanged:false,telemetry:{boostPct:20,brakePct:10,contacts:2,misses:0,strikes:1},sectors:[player/4,player/4,player/4,player/4],input:{covered:player,active:player*.8,moving:player*.9,trusted:1}});
for(const order of [0,1]){
 const s=A.create('1234567890abcdef12345678',order);
 assert.equal(A.begin(s,k).kind,'training');
 const p=A.begin(s,k);
 for(const patch of [{input:{covered:40,active:0,moving:40,trusted:1}},{input:{covered:40,active:40,moving:40,trusted:0}},{rulesChanged:true},{clean:false},{rivals:[33]},{sectors:[2]}])assert.equal(A.settle(s,p,{...obs(),...patch}),false);
 for(let i=0;i<3;i++){const p=A.begin(s,k);assert.equal(p.kind,'training');assert(A.settle(s,p,obs()));assert(!A.settle(s,p,obs()));assert(!A.begin(s,k));assert(!A.rate(s,{...feedback,enjoyment:6}));assert(A.rate(s,feedback));assert(!A.rate(s,feedback));assert.equal(A.begin(s,other),null);}
 const pace=s.pace;assert(pace<0&&pace>=-.18);const kinds=[];
 for(let i=0;i<4;i++){const p=A.begin(s,k);kinds.push(p.kind);assert.equal(p.pace,p.kind==='adaptive'?pace:0);assert(A.settle(s,p,{...obs(p.kind==='adaptive'?35:40),clean:false}));assert(A.rate(s,{...feedback,enjoyment:p.kind==='adaptive'?5:3}));assert.equal(s.pace,pace);}
 assert.deepEqual(kinds,order===0?['adaptive','baseline','baseline','adaptive']:['baseline','adaptive','adaptive','baseline']);assert(!A.begin(s,k));const out=A.summarize(s);assert.equal(out.training,3);assert.equal(out.pairedEvaluations,2);assert(out.meanAbsGapDelta<0);assert.equal(out.meanEnjoymentDelta,2);
 const store={data:null,getItem(){return this.data},setItem(k,v){this.data=v}};assert(A.save(store,s));assert.deepEqual(A.read(store),s);store.data='bad';assert.equal(A.read(store),null);
}
const x=A.createInput();for(let i=0;i<=400;i++)A.sampleInput(x,i/10,100,{drive:1});assert(!A.inputOK(x,40));x.trusted=1;assert(A.inputOK(x,40));A.sampleInput(x,60,100,{drive:1});assert(!A.inputOK(x,60));console.log('V231_PROTOCOL_PASS: both counterbalanced orders, invalid input, incomplete grids, settings mismatch, recovery, training-only adaptation, frozen evaluation, duplicate rejection, report persistence and paired metrics');
