/* Offline Race Rush rules. No rank, progress or time manipulation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_RUSH211=api;})(globalThis,function(){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const TYPES=Object.freeze({charge:{label:'CAPACITOR',color:0x64d6ef,boost:.38,flow:6},shield:{label:'AEGIS',color:0xb0e4a1,shield:2.4,flow:5},pulse:{label:'PULSE CELL',color:0xcba2ff,flow:18},surge:{label:'SURGE CELL',color:0xffb957,boost:.22,flow:10}});
function segment(a,b,p){const d=b.map((x,i)=>x-a[i]),v=p.map((x,i)=>x-a[i]),l=dot(d,d);return l<=1e-10?{distance:dist(a,p),fraction:0}:{distance:dist(a.map((x,i)=>x+d[i]*clamp(dot(v,d)/l,0,1)),p),fraction:clamp(dot(v,d)/l,0,1)}}
function station(id,kind,point,sector,direction){return {id,kind,point,sector,direction,ready:0,claimed:new Map(),count:0}}
function eligible(s,p,t){if(t<s.ready||p.gate!==s.sector||p.speed<65||s.claimed.get(p.id)===p.lap||dot(p.to.map((x,i)=>x-p.from[i]),s.direction)<=.001)return null;const hit=segment(p.from,p.to,s.point);return hit.distance<=8?hit:null}
function collect(s,pilots,t){let best=null;for(const p of pilots){const hit=eligible(s,p,t);if(hit&&(!best||hit.fraction<best.hit.fraction||hit.fraction===best.hit.fraction&&String(p.id)<String(best.p.id)))best={p,hit}}if(!best)return null;s.claimed.set(best.p.id,best.p.lap);s.ready=t+360;s.count++;return {id:best.p.id,station:s.id,kind:s.kind,...TYPES[s.kind]}}
function reset(s){s.ready=0;s.claimed.clear();s.count=0}
function reward(flow,flight,type){const before=flow.energy;flow.energy=clamp(flow.energy+(type.flow||0),0,100);flow.earned+=(flow.energy-before);flight.energy=clamp(flight.energy+(type.boost||0),0,1);return {kind:type.label,amount:flow.energy-before,combo:1+Math.min(8,flow.chain)*.25}}
// Earn a single wake burst per verified sector. Same for player and rivals.
function draftReward(f,flight,t){if(f.r211DraftTick===t)return null;const delta=f.r211DraftTick==null?6:clamp(t-f.r211DraftTick,0,6);f.r211DraftTick=t;if(f.r211DraftGate!==f.lastGate){f.r211DraftGate=f.lastGate;f.r211DraftTicks=0;f.r211DraftPaid=false;}if(f.r211DraftPaid)return null;f.r211DraftTicks=f.draft>.37&&t-f.lastImpact>=60?(f.r211DraftTicks||0)+delta:Math.max(0,(f.r211DraftTicks||0)-delta*2);if(f.r211DraftTicks<72)return null;f.r211DraftPaid=true;return reward(f,flight,{label:'WAKE SURGE',flow:7,boost:.14});}
function routeSaving(points){let length=0;for(let i=1;i<points.length;i++)length+=dist(points[i-1],points[i]);return Math.max(0,length-dist(points[0],points.at(-1)))}
function phase(h,seed){let hash=seed>>>0;for(const c of h.id)hash=(Math.imul(hash^c.charCodeAt(0),16777619))>>>0;return {...h,phase:(h.phase+hash%h.period)%h.period}}
return Object.freeze({TYPES,station,segment,eligible,collect,reset,reward,draftReward,routeSaving,phase});
});
