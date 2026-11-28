/* REDLINE v156: deterministic, monotonic per-race obstacle damage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_ENV156=api;})(globalThis,function(){'use strict';
 const breakable=h=>h.kind==='rock'||h.kind==='ice';
 function create(hazards){return Object.fromEntries(hazards.filter(breakable).map(h=>[h.id,{hp:2,brokenTick:null}]));}
 function active(hazards,state){return hazards.filter(h=>!state||state[h.id]?.hp!==0);}
 function damage(state,id,tick){const v=state?.[id];if(!v||v.hp<=0||!Number.isSafeInteger(tick)||tick<0)return null;v.hp--;if(v.hp===0)v.brokenTick=tick;return {hazard:id,hp:v.hp,brokenTick:v.brokenTick};}
 function snapshot(state){return Object.entries(state||{}).map(([id,v])=>({id,hp:v.hp,brokenTick:v.brokenTick}));}
 function validate(hazards,rows){const s=create(hazards);if(!Array.isArray(rows)||rows.length!==Object.keys(s).length)return null;const seen=new Set();for(const row of rows){if(!row||!Object.hasOwn(s,row.id)||seen.has(row.id)||!Number.isInteger(row.hp)||row.hp<0||row.hp>2||((row.hp===0)!==Number.isSafeInteger(row.brokenTick))||(row.hp===0&&row.brokenTick<0)||(row.hp>0&&row.brokenTick!==null))return null;seen.add(row.id);s[row.id]={hp:row.hp,brokenTick:row.brokenTick};}return s;}
 return Object.freeze({REVISION:156,create,active,damage,snapshot,validate,breakable});});
