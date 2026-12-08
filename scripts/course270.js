(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>Math.hypot(...a),dist=(a,b)=>len(sub(a,b)),unit=a=>a.map(v=>v/(len(a)||1));
const briefs=Object.freeze({
raven:{name:'Raven river lines',text:'Carry speed around the open river bends. Take the inside line only where the canyon channel stays clear; leave room to align for the next gate.'},
grand:{name:'Canyon apex lines',text:'Cut the open river bends, but respect the canyon walls and the mandatory dam opening. An early turn gives room to accelerate out.'},
iron:{name:'Industrial corridor lines',text:'Use clear gaps between existing dock structures. Align before the narrow passages; a wider approach can preserve boost and momentum.'},
frost:{name:'Alpine contour lines',text:'Follow the mountain contours and use the shorter, clear lines through the checkpoint apertures. Save boost for the climb exits and wide descents.'}
});
function measure(points){if(points.length<3)return null;const a=points[0],b=points.at(-1),length=dist(a,b),baseline=points.slice(1).reduce((n,p,i)=>n+dist(points[i],p),0);if(length<1)return null;const heading=unit(sub(b,a)),entryAngle=Math.acos(clamp(dot(heading,unit(sub(points[1],a))),-1,1)),exitAngle=Math.acos(clamp(dot(heading,unit(sub(b,points.at(-2)))),-1,1));return {length,baseline,saving:baseline-length,entryAngle,exitAngle};}
function crossing(a,b,g){const x=dot(sub(a,g.center),g.normal),y=dot(sub(b,g.center),g.normal);if(x>=0||y<0||y<=x)return null;const t=-x/(y-x),p=a.map((v,i)=>v+(b[i]-v)*t);return dist(p,g.center)<g.radius?t:null;}
function validate(c,gates,clear,margin=3){if(!c||!c.entry?.every(Number.isFinite)||!c.exit?.every(Number.isFinite)||!Number.isFinite(c.saving)||c.saving<=0||!clear(c.entry,c.exit))return false;const hits=[];for(let i=0;i<gates.length;i++){const g=gates[i];if(crossing(c.entry,c.exit,g)!==null)hits.push(i);if(crossing(c.exit,c.entry,g)!==null)return false;}if(c.crossGate==null)return hits.length===0;if(hits.length!==1||hits[0]!==c.crossGate)return false;const g=gates[c.crossGate];return crossing(c.entry,c.exit,{...g,radius:g.radius-margin})!==null;}
function advance(c,state,from,to,t,speed,gate,lap){const d=sub(c.exit,c.entry),length=len(d),u=unit(d),proj=p=>dot(sub(p,c.entry),u),off=p=>len(sub(sub(p,c.entry),u.map(v=>v*proj(p)))),a=proj(from),b=proj(to),crossAt=x=>from.map((v,i)=>v+(to[i]-v)*clamp((x-a)/(b-a||1),0,1));
const width=c.width||12,eligible=gate===c.sector||(c.crossGate!=null&&gate===c.crossGate+1);
if(!eligible||speed<25||!Number.isFinite(t)||b<a-1.5)return {state:null,done:false};
if(state&&(state.lap!==lap||t-state.t>1200||off(to)>width||b<state.best-6))state=null;
if(!state&&gate===c.sector&&a<=0&&b>=0&&b>a&&off(crossAt(0))<=width*.65)state={t,lap,best:0};
if(!state)return {state:null,done:false};
if(off(to)>width)return {state:null,done:false};
state={...state,best:Math.max(state.best,b)};
if(a<length&&b>=length&&b>a&&off(crossAt(length))<=width*.65&&(c.crossGate==null||gate===c.crossGate+1))return {state:null,done:true,ticks:t-state.t};
return {state,done:false};
}
const api={briefs,measure,crossing,validate,advance};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_COURSE270=api;
})(globalThis);
