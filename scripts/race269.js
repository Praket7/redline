(function(root){'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>{const n=Math.hypot(...a);return n>1e-8?a.map(v=>v/n):[0,0,0]};
function laneRisk(ctx,lane){const f=norm(ctx.forward),side=norm([-f[2],0,f[0]]);if(Math.hypot(...side)<.1)return 0;const v=ctx.v||f.map(x=>x*ctx.speed),offset=dot(sub(ctx.target,ctx.p),side)+lane,r=Math.max(2.4,ctx.radius||2.4);let risk=0;
 for(const q of ctx.others||[]){if(q.active===false||q.id===ctx.id)continue;const d=sub(q.p,ctx.p),long=dot(d,f);if(long<-45||long>130||Math.abs(d[1])>20)continue;const dv=sub(q.v||f.map(x=>x*(q.speed||0)),v);for(const t of [.25,.5,.8,1.15]){const lat=dot(d,side)+dot(dv,side)*t-offset*Math.min(1,t/.65),a=long+dot(dv,f)*t,vert=d[1]+dv[1]*t;if(Math.abs(a)>r*3.2||Math.abs(vert)>r*1.5)continue;const z=clamp(1-Math.abs(lat)/(r*1.75),0,1)*clamp(1-Math.abs(a)/(r*3.2),0,1)*clamp(1-Math.abs(vert)/(r*1.5),0,1);risk=Math.max(risk,z);}}
 return risk;
}
function passSafe(ctx,lane){return laneRisk(ctx,lane)<.38;}
function boostReserve(profile,level,passing,fast){const base=fast?Math.max(.30,profile.reserve+.03):Math.max(.52,profile.reserve+.18);return Math.max(.20,base-(passing&&level!=='cadet'?.075:0));}
function transverseRelative(target,shooter,direction){const d=norm(direction),v=sub(target,shooter),along=dot(v,d);return Math.hypot(...v.map((x,i)=>x-along*d[i]));}
const api={laneRisk,passSafe,boostReserve,transverseRelative};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_RACE269=api;
})(globalThis);
