'use strict';
const assert=require('node:assert/strict'),{World}=require('./world.cjs');
const w=Object.create(World.prototype);w.tick=200;w.startTick=0;w.wireRelease=156;w.course='grand';w.events=[];w.eventSerial=0;w.collider={raycast:()=>null};w.activeHazards=()=>[];w.players=new Map();
function pilot(id,z){return {id,connected:true,finished:null,f:{x:0,y:90,z,yaw:0,pitch:0,speed:100,vx:0,vy:0,vz:-100},ammo:2,reload:9999,fireReady:0,shieldUntil:0,hull261:2,grace261:0,rebuild261:0,flow:require('./flow.cjs').create(),queue:[],seq:1,input:{}};}
const a=pilot('a',0),b=pilot('b',-50);w.players.set('a',a);w.players.set('b',b);
const fire=()=>{a.ammo=2;a.fireReady=0;w.combat(a,{fire:true});};
b.shieldUntil=210;fire();assert.equal(b.hull261,2);assert.equal(w.events.at(-1).blocked,true);
w.tick=220;fire();assert.equal(b.hull261,1);assert.equal(b.rebuild261,0);assert.equal(b.f.speed,85);
w.tick=225;fire();assert.equal(b.hull261,1,'grace must block double hit');
w.tick=250;b.f.x=15;fire();assert.equal(b.hull261,1,'evasive target must miss');
b.f.x=0;fire();assert.equal(b.hull261,0);assert.equal(b.f.speed,0);assert.equal(b.rebuild261,319);assert.equal(w.events.at(-1).destroyed,true);
w.tick=270;fire();assert.equal(b.hull261,0);
console.log('V261_AUTHORITY_COMBAT_PASS');
