'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.REDLINE_GAMEPLAY235=api;})(globalThis,function(){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),finite=Number.isFinite;
 const number=v=>finite(v)?clamp(v,-1,1):0;
 const seconds={cadet:.90,club:.77,adaptive:.77,elite:.66};
 const spacing={cadet:4,club:3,adaptive:3,elite:2.1};
 const warning=(level,attack)=> (seconds[level]??seconds.club)+(1-clamp(finite(attack)?attack:.5,0,1))*.16;
 const gap=level=>spacing[level]??spacing.club;
 // Prevent a held trigger or stick from taking effect immediately on focus/reconnection.
 function controllerGate(){return {device:null,armed:false};}
 function disarm(s){s.device=null;s.armed=false;}
 function controller(s,gp,deadzone){if(!gp||!gp.connected||!gp.axes||!gp.buttons){disarm(s);return false;}
 const id=String(gp.index??'0')+':'+String(gp.id??'unknown');if(s.device!==id){s.device=id;s.armed=false;}
 const axes=Array.from({length:4},(_,i)=>number(gp.axes[i]));
 const busy=[0,4,5,9].some(i=>gp.buttons[i]?.pressed===true||(finite(gp.buttons[i]?.value)&&gp.buttons[i].value>.15));
 if(!s.armed&&!busy&&axes.every(v=>Math.abs(v)<=Math.max(.10,clamp(deadzone,0,.35)+.03)))s.armed=true;
 return s.armed;
 }
 function stats(player,rivals,expected){if(!finite(player)||player<=0||!Number.isInteger(expected)||expected<1||expected>7||!Array.isArray(rivals)||rivals.length!==expected||!rivals.every(x=>finite(x)&&x>0))return null;
 const a=[...rivals].sort((x,y)=>x-y),i=a.length>>1,median=a.length%2?a[i]:(a[i-1]+a[i])/2;
 return {rank:1+a.filter(x=>x<player).length,medianGap:median-player,nearest:Math.min(...a.map(x=>Math.abs(x-player))),spread:a.at(-1)-a[0],winner:Math.min(player,a[0]),leaderGap:player-Math.min(player,a[0])};}
 return Object.freeze({warning,gap,controllerGate,disarm,controller,stats});
});
