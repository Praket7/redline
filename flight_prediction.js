/* REDLINE 152: visual-only prediction. The server owns all outcomes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_PREDICTION=api;})(globalThis,function(){
'use strict';
const MAX=12,STEP=1/60;
function create(F,move){let f=null,pending=[],course=null,model=null,offset=[0,0,0],yawOffset=0,stun=0,ack=-1,draft=0,raceTick=0;
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 const advance=cmd=>{if(!f)return;move(f,stun>0?{brake:true}:cmd,{...F.raceSettings(course,model),flowRegen:1+.5*draft,flowDrag:1-.2*draft,raceTick:++raceTick},STEP);stun=Math.max(0,stun-1);};
 function reset(){f=null;pending=[];offset=[0,0,0];yawOffset=0;ack=-1;stun=0;draft=0;raceTick=0;}
 function reconcile(p,c,tick=0){const authoritative=F.decodeState(p.flight);if(!authoritative||!Number.isSafeInteger(p.ack)||p.ack<ack)return false;
 const prior=f?[f.x+offset[0],f.y+offset[1],f.z+offset[2],f.yaw+yawOffset]:null;
 ack=p.ack;pending=pending.filter(x=>x.seq>ack);course=c;model=p.model;raceTick=Math.max(0,Number(tick)||0);draft=Math.max(0,Math.min(1,Number(p.flow?.draft)||0));f=authoritative;stun=Math.max(0,p.stunTicks||0);
 if(p.finished!=null)pending=[];else for(const cmd of pending)advance(cmd);
 const diff=prior?prior.slice(0,3).map((x,i)=>x-[f.x,f.y,f.z][i]):[0,0,0];
 const d=Math.hypot(...diff);offset=d<=7&&p.finished==null&&stun===0?diff:[0,0,0];yawOffset=prior&&d<=7?Math.max(-.18,Math.min(.18,wrap(prior[3]-f.yaw))):0;return true;}
 function push(cmd){if(!f||pending.length>=MAX||cmd.seq<=ack)return false;pending.push({...cmd});advance(cmd);return true;}
 function sample(dt,safe=()=>true){if(!f)return null;const k=Math.exp(-Math.max(0,dt)/.055);offset=offset.map(x=>x*k);yawOffset*=k;const p=[f.x,f.y,f.z],q=p.map((x,i)=>x+offset[i]);if(!safe(q)){offset=[0,0,0];yawOffset=0;}
 return {...f,p:p.map((x,i)=>x+offset[i]),yaw:f.yaw+yawOffset};}
 return {reset,reconcile,push,sample,get pending(){return pending.length;},get ack(){return ack;}};
}
return {create,MAX,STEP};});
