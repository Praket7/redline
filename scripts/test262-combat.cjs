'use strict';
const assert=require('node:assert/strict'),{RULES,guide,glass}=require('./combat262.js');
const angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.reduce((s,v,i)=>s+v*b[i],0))));
const raw=[0,0,-1],target=a=>[Math.sin(a),0,-Math.cos(a)];
let oldHits=0,newHits=0,movingHits=0,oldTotal=0;
for(const distance of [60,100,150,220,300])for(let n=0;n<=30;n++){const a=n*.004,b=target(a),old=raw.map((x,i)=>x*.65+b[i]*.35),len=Math.hypot(...old),oldRay=old.map(v=>v/len),normal=guide(raw,b,0),moving=guide(raw,b,80);const threshold=Math.asin(6/distance);
assert(Math.abs(Math.hypot(...normal)-1)<1e-9);assert(angle(raw,normal)<=RULES.maxCorrection+1e-6);assert(angle(normal,b)<=a+1e-6);
assert(angle(moving,b)+1e-6>=angle(normal,b));
oldTotal++;oldHits+=Number(angle(oldRay,b)<=threshold);newHits+=Number(angle(normal,b)<=threshold);movingHits+=Number(angle(moving,b)<=threshold);}
assert(newHits>oldHits);assert(movingHits<newHits);assert(newHits<oldTotal);
const g=glass();assert.deepEqual(g,glass());assert(g.cells.length>=60&&g.cells.length<=100);assert(g.main.length>=15);
let sides=new Set(),area=0;for(const d of g.main){let p=d.match(/([0-9.]+) ([0-9.]+)$/);assert(p);let x=+p[1],y=+p[2];assert(x===0||x===1000||y===0||y===600);if(x===0)sides.add('left');if(x===1000)sides.add('right');if(y===0)sides.add('top');if(y===600)sides.add('bottom');}
for(const c of g.cells){let ps=c.points.split(' ').map(p=>p.split(',').map(Number));for(const [x,y] of ps)assert(x>=0&&x<=1000&&y>=0&&y<=600);let signed=ps.reduce((n,p,i)=>{const q=ps[(i+1)%ps.length];return n+p[0]*q[1]-q[0]*p[1]},0)/2;area+=Math.abs(signed);assert(c.dy>=640&&c.dy<=940&&c.delay<170);}
assert.equal(sides.size,4);assert(Math.abs(area-600000)<2000,'fracture cells cover the entire pane');
console.log('V262_UNIT_PASS',JSON.stringify({oldHits,newHits,movingHits,fixtures:oldTotal,cells:g.cells.length,coverage:area/600000,sides:[...sides]}));
