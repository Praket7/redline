'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm'),assert=require('node:assert/strict');
const dist=process.argv[2]||'dist159',pack=zlib.gunzipSync(fs.readFileSync(path.join(dist,'iron-tide.pack'))).toString();
const start=pack.indexOf('let secondaryAt=-Infinity'),end=pack.indexOf('// Approximate baked footprint occlusion',start);
assert(start>=0&&end>start);
const fixture=vm.runInNewContext(`
 let now=0,fx='full',flightMoving=true,reflectionsEnabled=true,mode='flight';
 let reflUniforms={uRoadReflect:{value:0},uSeaReflect:{value:0}},roadFilm={},seaFilm={},dualReflection;
 let renderer={shadowMap:{needsUpdate:false}},reflectionCalls=0,reflectionTriangles=0,lastReflectionTime=-Infinity,lastReflectionMode='',lastReflectionPlane=NaN,lastReflectionKey='';
 const performance={now:()=>now},window={REDLINE_QUALITY_BUDGET:()=>({fx})},captures=[];
 const onLand=x=>x>=0,cameraKey=cam=>String(cam.position.x);
 const renderPortReflection=(cam,plane)=>captures.push({now,plane});
 ${pack.slice(start,end)}
 ({step(t,x,y=30,opts={}){now=t;fx=opts.fx||'full';flightMoving=opts.moving??true;renderer.shadowMap.needsUpdate=!!opts.shadow;updatePortReflection({isPerspectiveCamera:true,position:{x,y,z:0}});
 return [reflUniforms.uRoadReflect.value,reflUniforms.uSeaReflect.value].join(',');},captures})
 `);
for(let i=0;i<=600;i++)assert.equal(fixture.step(i*1000/60,500+i*.6),'1,0');
assert(fixture.captures.length>=73&&fixture.captures.length<=81);
const times=fixture.captures.map(x=>x.now);
assert(times.slice(1).every((t,i)=>t-times[i]>=125));
const at=times.at(-1);assert.equal(fixture.step(at+50,-10),'0,0','no stale road capture in the sea');
assert.equal(fixture.step(at+130,-20,30,{shadow:true}),'0,0','space shadow and reflection passes');
assert.equal(fixture.step(at+260,-25),'0,1','recapture after crossing the shore');
assert.equal(fixture.step(at+265,-25,250),'0,0','no off-height capture');
assert.equal(fixture.step(at+280,-25),'0,1','capture immediately on reentry');
const n=fixture.captures.length;
for(let j=1;j<=600;j++)fixture.step(at+280+j*1000/60,-25-j*.6,30,{fx:'minimal'});
assert(fixture.captures.length-n<=38&&fixture.captures.length-n>=33);
console.log('V294_REFLECTION_BUDGET_PASS',JSON.stringify({full:times.length,minimal:fixture.captures.length-n}));
