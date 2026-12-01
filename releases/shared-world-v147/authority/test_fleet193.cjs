'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),F=require('./flight.cjs');
const profiles=require('./fleet193_profiles.json'),A=globalThis.REDLINE_AIRFRAMES;
for(const [id,p] of Object.entries(profiles)){assert.deepEqual(A.get(id),p);const e=A.envelope('sport',80,id);assert(Object.values(e).every(Number.isFinite));assert.equal(e.maxCruise,(153+.8*43)*p.cruise);let f=F.createFlight();for(let i=0;i<600;i++){F.stepFlight(f,{throttle:1,steer:.12,boost:i<180},{thrust:80,agility:75,stability:70,handlingMode:'sport',airframe:id},1/60);assert([f.x,f.y,f.z,f.speed,f.yaw,f.energy].every(Number.isFinite),id);}console.log('PROFILE_PASS',id,Math.round(f.speed));}
assert.equal(Object.keys(A.all).length,9);console.log('FLEET193_PROFILE_PASS');