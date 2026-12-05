'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.REDLINE_PACE229=api;})(globalThis,function(){
 const KEY='redline_pace229_v1',MIN=-.24,MAX=.05,LIMIT=64;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),finite=Number.isFinite;
 const median=a=>{const s=a.slice().sort((x,y)=>x-y),i=s.length>>1;return s.length%2?s[i]:(s[i-1]+s[i])/2;};
 const validTime=t=>finite(t)&&t>=5&&t<=1800;
 function identity(c){if(!c||!['raven','grand','iron','frost'].includes(c.course)||!['easy','sport','expert'].includes(c.handling)||!Number.isInteger(c.bots)||c.bots<1||c.bots>7||typeof c.model!=='string'||!/^[a-z]+$/.test(c.model)||![c.thrust,c.agility,c.stability].every(finite))return null;
 return ['v229',c.course,c.model,c.handling,c.bots,c.assist?'assist':'manual',c.aim?'aim':'noaim',c.thrust,c.agility,c.stability].join(':');}
 function empty(){return {pace:0,samples:0,lastPlayer:null,lastPack:null,lastSpread:null};}
 function valid(r){return r&&finite(r.pace)&&r.pace>=MIN&&r.pace<=MAX&&Number.isSafeInteger(r.samples)&&r.samples>=1&&r.samples<=100000&&validTime(r.lastPlayer)&&validTime(r.lastPack)&&finite(r.lastSpread)&&r.lastSpread>=0&&r.lastSpread<=1800;}
 function load(store){try{const x=JSON.parse(store.getItem(KEY)||'null');if(x?.version===1&&Array.isArray(x.entries))return x.entries.filter(e=>Array.isArray(e)&&typeof e[0]==='string'&&e[0].startsWith('v229:')&&valid(e[1])).slice(0,LIMIT);}catch(_){}return [];}
 function read(store,key){if(!key)return empty();return load(store).find(x=>x[0]===key)?.[1]||empty();}
 function update(prev,obs){if(!obs||obs.clean!==true||obs.eligible!==true||!validTime(obs.player)||!Number.isInteger(obs.expected)||obs.expected<1||obs.expected>7||!Array.isArray(obs.rivals)||obs.rivals.length!==obs.expected||!obs.rivals.every(validTime))return null;
 const old=valid(prev)?prev:empty(),pack=median(obs.rivals),spread=Math.max(...obs.rivals)-Math.min(...obs.rivals);
 const error=Math.log(pack/obs.player),drive=Math.abs(error)<=.025?0:Math.sign(error)*(Math.abs(error)-.025);
 const delta=clamp(drive*.38,-.035,.035);
 return {pace:clamp(old.pace+delta,MIN,MAX),samples:Math.min(100000,old.samples+1),lastPlayer:obs.player,lastPack:pack,lastSpread:spread};}
 function record(store,key,obs){if(!key)return null;const next=update(read(store,key),obs);if(!next)return null;try{store.setItem(KEY,JSON.stringify({version:1,entries:[[key,next],...load(store).filter(e=>e[0]!==key)].slice(0,LIMIT)}));return next;}catch(_){return null;}}
 return Object.freeze({KEY,MIN,MAX,LIMIT,identity,empty,read,update,record,median});
});
