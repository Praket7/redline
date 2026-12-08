(function(root){'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const defaults=Object.freeze({move:100,turn:85,invert:false});
function prefs(p={}){return {move:clamp(Number(p.move)||100,50,150),turn:clamp(Number(p.turn)||85,50,150),invert:p.invert===true};}
function vector(x,y,r,sensitivity=100){const u=x/Math.max(1,r),v=y/Math.max(1,r),m=Math.hypot(u,v);if(!Number.isFinite(m)||m<=.09)return {x:0,y:0};const z=clamp((m-.09)/.91,0,1),f=clamp((.55*z+.45*z*z)*sensitivity/100,0,1)/m;return {x:u*f||0,y:v*f||0};}
function createState({now=()=>Date.now(),settings=defaults}={}){let active=false,p=prefs(settings),fireUntil=0,fireId=null;const slots={move:null,attitude:null},axes={move:{x:0,y:0},attitude:{x:0,y:0}},held=new Map();
function reset(){slots.move=slots.attitude=null;axes.move={x:0,y:0};axes.attitude={x:0,y:0};held.clear();fireUntil=0;fireId=null;}
function begin(kind,id){if(!active||!Object.hasOwn(slots,kind)||slots[kind]!==null||Object.values(slots).includes(id)||held.has(id))return false;slots[kind]=id;return true;}
function move(kind,id,x,y,r){if(!active||!Object.hasOwn(slots,kind)||slots[kind]!==id)return null;return axes[kind]=vector(x,y,r,kind==='move'?p.move:p.turn);}
function end(kind,id){if(!Object.hasOwn(slots,kind)||slots[kind]!==id)return false;slots[kind]=null;axes[kind]={x:0,y:0};return true;}
function press(action,id){if(!active||!['boost','fire'].includes(action)||held.has(id)||Object.values(slots).includes(id)||[...held.values()].includes(action))return false;held.set(id,action);if(action==='fire'){fireUntil=now()+100;fireId=id;}return true;}
function release(id,cancel=false){if(cancel&&fireId===id){fireUntil=0;fireId=null;}return held.delete(id);}
function snapshot(){return {enabled:active,throttle:-axes.move.y||0,strafe:axes.move.x||0,lift:(p.invert?axes.attitude.y:-axes.attitude.y)||0,steer:axes.attitude.x||0,boost:active&&[...held.values()].includes('boost'),fire:active&&([...held.values()].includes('fire')||now()<fireUntil),brake:false};}
return {begin,move,end,press,release,reset,snapshot,configure(v){p=prefs(v);reset();return {...p};},get active(){return active;},setActive(next){next=!!next;if(active===next)return false;active=next;if(!next)reset();return true;}};
}
const api={defaults,prefs,vector,createState};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_TOUCH268=api;
})(globalThis);
