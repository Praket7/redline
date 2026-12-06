(function(root){'use strict';
const RULES=Object.freeze({assist:.63,minAssist:.40,cone:.145,maxCorrection:.095});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=v=>{const m=Math.hypot(...v);return m>1e-9?v.map(x=>x/m):[0,0,-1];};
// A finite angular correction, not a guaranteed hit. Rapid target movement reduces assistance.
function guide(raw,target,lateralSpeed=0){const a=norm(raw),b=norm(target),angle=Math.acos(clamp(a.reduce((n,v,i)=>n+v*b[i],0),-1,1));if(angle<1e-7)return a;const weight=clamp(RULES.assist-Math.abs(lateralSpeed)*.003,RULES.minAssist,RULES.assist);const correction=Math.min(angle*weight,RULES.maxCorrection),t=correction/angle;const sin=Math.sin(angle);if(Math.abs(sin)<1e-6)return a;return norm(a.map((v,i)=>(v*Math.sin((1-t)*angle)+b[i]*Math.sin(t*angle))/sin));}
// A bounded radial tessellation. Every spoke reaches the actual screen boundary,
// and falling cells share precisely the same vertices as the first-hit fracture.
function glass(){const W=1000,H=600,c=[736,234],N=15;let seed=262;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const angles=Array.from({length:N},(_,i)=>i*Math.PI*2/N+(rand()-.5)*.21);
 // Include the four rectangle corners so the cell union covers the complete pane.
 for(const p of [[0,0],[W,0],[W,H],[0,H]])angles.push(Math.atan2(p[1]-c[1],p[0]-c[0]));
 const aa=angles.map(a=>(a+Math.PI*2)%(Math.PI*2)).sort((a,b)=>a-b),rays=[];
 for(const a of aa){const x=Math.cos(a),y=Math.sin(a),r=Math.min(x>0?(W-c[0])/x:x<0?-c[0]/x:Infinity,y>0?(H-c[1])/y:y<0?-c[1]/y:Infinity);
 const points=[c];for(const f of [.14,.37,.68]){const rr=r*(f+(rand()-.5)*.08),bend=(rand()-.5)*Math.min(15,rr*.18);points.push([clamp(c[0]+x*rr-y*bend,0,W),clamp(c[1]+y*rr+x*bend,0,H)]);}points.push([clamp(c[0]+x*r,0,W),clamp(c[1]+y*r,0,H)]);rays.push(points);}
 const fmt=p=>p.map(v=>v.toFixed(1)).join(' '),path=ps=>'M'+ps.map(fmt).join('L');
 const main=rays.map(path),branches=[],cells=[];
 for(let i=0;i<rays.length;i++){const a=rays[i],b=rays[(i+1)%rays.length];
 for(let j=1;j<4;j++){// Small interrupted ring fractures rather than a uniform spider-web.
 if(j===1||rand()>.21)branches.push(path([a[j],b[j]]));
 if(j>1&&rand()>.32){const x=a[j],y=b[j+1],t=.26+rand()*.25;branches.push(path([x,[x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t]]));}}
 for(let j=0;j<4;j++){const ps=j===0?[c,a[1],b[1]]:[a[j],a[j+1],b[j+1],b[j]];const points=ps.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');const cy=ps.reduce((n,p)=>n+p[1],0)/ps.length;cells.push({points,delay:Math.round((1-cy/H)*75+rand()*90),dx:Math.round((rand()-.5)*160),dy:Math.round(640+rand()*300),rot:Math.round((rand()-.5)*62),opacity:(.025+rand()*.065).toFixed(3)});}}
 return {main,branches,cells,center:c};}
const api={RULES,guide,glass};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_COMBAT262=api;
})(globalThis);
