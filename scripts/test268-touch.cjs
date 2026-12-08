'use strict';
const assert=require('node:assert/strict'),T=require('./mobile268.js');
let now=0;const s=T.createState({now:()=>now});s.setActive(true);
assert(s.begin('move',1)&&s.begin('attitude',2)&&s.press('boost',3)&&s.press('fire',4));assert(!s.press('boost',5));assert(!s.begin('move',6));assert(!s.press('fire',1));
s.move('move',1,0,-50,50);s.move('attitude',2,-50,-50,50);let p=s.snapshot();assert.equal(p.throttle,1);assert(p.steer<-.59&&p.lift>.59&&p.boost&&p.fire);
s.end('attitude',2);assert(s.snapshot().boost&&s.snapshot().throttle===1&&s.snapshot().steer===0);
s.release(4);now=50;assert(s.snapshot().fire);now=101;assert(!s.snapshot().fire);
s.press('fire',4);s.release(4,true);assert(!s.snapshot().fire);s.configure({move:50,turn:150,invert:true});assert(!s.snapshot().boost&&s.snapshot().throttle===0);
s.begin('attitude',8);s.move('attitude',8,0,-50,50);assert.equal(s.snapshot().lift,-1);s.setActive(false);assert(!s.snapshot().enabled&&!s.snapshot().fire&&s.snapshot().lift===0);
let count=0;for(const k of [50,85,100,150])for(let x=-100;x<=100;x+=5)for(let y=-100;y<=100;y+=5){const v=T.vector(x,y,50,k);assert(Math.hypot(v.x,v.y)<=1+1e-9);assert(Number.isFinite(v.x)&&Number.isFinite(v.y));count++;}
assert(T.vector(10,0,50).x<T.vector(10,0,50,150).x);assert.deepEqual(T.vector(2,2,50),{x:0,y:0});assert.equal(T.vector(50,0,50).x,1);assert.deepEqual(T.prefs({move:999,turn:-1,invert:'yes'}),{move:150,turn:50,invert:false});
console.log('V268_UNIT_PASS',JSON.stringify({vectorCases:count,multitouch:true,shortTap:true,cancellation:true,inversion:true,sensitivity:true}));
