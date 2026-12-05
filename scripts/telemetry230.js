'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.REDLINE_TELEMETRY230=api;})(typeof window!=='undefined'?window:null,function(){
 const fields=['contacts','misses','strikes'];
 const create=()=>({last:null,seconds:0,distance:0,boost:0,brake:0,lastContact:-Infinity,lastMiss:-Infinity,contacts:0,misses:0,strikes:0});
 function sample(s,t,speed,boost,brake,contact){if(!s||!Number.isFinite(t)||t<0||!Number.isFinite(speed))return;const dt=s.last===null?0:t-s.last;if(dt<0)return;s.last=t;if(dt>0&&dt<=.25){s.seconds+=dt;s.distance+=Math.abs(speed)*dt;if(boost)s.boost+=dt;if(brake)s.brake+=dt;}if(contact){if(t-s.lastContact>.4)s.contacts++;s.lastContact=t;}}
 function event(s,kind,t){if(!s)return;if(kind==='LASER STRIKE')s.strikes++;if(kind==='MISSED CHECKPOINT'&&Number.isFinite(t)&&t-s.lastMiss>1){s.misses++;s.lastMiss=t;}}
 const round=x=>Math.round(x*10)/10;
 function finish(s,total){if(!s||!Number.isFinite(total)||total<=0||s.seconds<total*.9||s.seconds>total+.25)return null;return {version:1,seconds:round(s.seconds),avgSpeed:round(s.distance/s.seconds),boostPct:Math.round(100*s.boost/s.seconds),brakePct:Math.round(100*s.brake/s.seconds),...Object.fromEntries(fields.map(k=>[k,s[k]]))};}
 function valid(x){return !!x&&x.version===1&&Number.isFinite(x.seconds)&&x.seconds>0&&x.seconds<=1800&&Number.isFinite(x.avgSpeed)&&x.avgSpeed>=0&&x.avgSpeed<1000&&['boostPct','brakePct'].every(k=>Number.isInteger(x[k])&&x[k]>=0&&x[k]<=100)&&fields.every(k=>Number.isInteger(x[k])&&x[k]>=0&&x[k]<=100000);}
 function advice(x){if(!valid(x))return '';if(x.misses)return 'Prioritize checkpoint alignment before adding boost.';if(x.contacts>=3)return 'Brake before tight turns and use smaller steering inputs.';if(x.strikes>=2)return 'Watch the incoming laser warning; break the lock or shield.';return 'Compare sector splits with your previous clean run.';}
 return {create,sample,event,finish,valid,advice};
});
