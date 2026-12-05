'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.REDLINE_STUDY231=api;})(globalThis,function(){
 const KEY='redline_study231_v1',PROTOCOL='redline-v231-paired-v1',TRAIN=3,EVAL=4,MAX=TRAIN+EVAL,finite=Number.isFinite,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const median=a=>{const v=[...a].sort((a,b)=>a-b),i=v.length>>1;return v.length%2?v[i]:(v[i-1]+v[i])/2;};
 const round=x=>Math.round(x*1000)/1000;
 const time=t=>finite(t)&&t>=5&&t<=1800;
 const config=k=>typeof k==='string'&&/^v229:(raven|grand|iron|frost):[a-z]+:(easy|sport|expert):[1-7]:(assist|manual):(aim|noaim):\d+(\.\d+)?:\d+(\.\d+)?:\d+(\.\d+)?$/.test(k);
 function create(id,order){if(!/^[a-f0-9]{24}$/.test(id)||![0,1].includes(order))throw Error('invalid study identity');return {protocol:PROTOCOL,source:'self-attested-local-playtest',id,order,enabled:true,key:null,pace:0,rows:[],attempts:[],pending:null};}
 function phase(s){if(!s.enabled||s.pending||s.rows.length>=MAX)return null;const i=s.rows.length;if(i<TRAIN)return {index:i,kind:'training',pace:s.pace};
 const j=i-TRAIN,pair=Math.floor(j/2),adaptive=(j%2===((s.order+pair)%2));return {index:i,kind:adaptive?'adaptive':'baseline',pair,pace:adaptive?s.pace:0};}
 function begin(s,k){const p=phase(s);return p&&config(k)&&(!s.key||s.key===k)?{...p,key:k}:null;}
 function createInput(){return {last:null,covered:0,active:0,moving:0,trusted:0};}
 function sampleInput(s,t,speed,cmd){if(!s||!finite(t)||!finite(speed)||t<0)return;const dt=s.last===null?0:t-s.last;if(dt<0)return;s.last=t;if(dt<=0||dt>.25)return;s.covered+=dt;if(Math.abs(speed)>10)s.moving+=dt;if(cmd&&[cmd.drive,cmd.steer,cmd.strafe,cmd.lift].some(x=>finite(x)&&Math.abs(x)>.08))s.active+=dt;}
 function inputOK(s,total){return !!s&&time(total)&&s.trusted>0&&s.covered>=total*.85&&s.covered<=total+.25&&s.active>=Math.min(total*.12,8)&&s.moving>=total*.25;}
 function feedback(x){return x&&['challenge','enjoyment','fairness','again'].every(k=>Number.isInteger(x[k])&&x[k]>=1&&x[k]<=5);}
 function validTelemetry(t){return !!t&&['boostPct','brakePct'].every(k=>Number.isInteger(t[k])&&t[k]>=0&&t[k]<=100)&&['contacts','misses','strikes'].every(k=>Number.isInteger(t[k])&&t[k]>=0&&t[k]<100000);}
 function outcome(s,p,o){if(!p||!o||o.rulesChanged||!time(o.player)||!Array.isArray(o.rivals)||o.rivals.length!==Number(p.key.split(':')[4])||!o.rivals.every(time)||!inputOK(o.input,o.player)||!validTelemetry(o.telemetry)||!Array.isArray(o.sectors)||!o.sectors.length||o.sectors.length>200||!o.sectors.every(x=>finite(x)&&x>=0&&x<=o.player)||Math.abs(o.sectors.reduce((a,b)=>a+b,0)-o.player)>Math.max(.3,o.player*.005))return null;
 if(p.kind==='training'&&!o.clean)return null;
 const pack=median(o.rivals),first=Math.min(...o.rivals),last=Math.max(...o.rivals);
 return {index:p.index,kind:p.kind,pair:p.pair??null,pace:p.pace,key:p.key,player:round(o.player),rivals:o.rivals.map(round),rank:1+o.rivals.filter(t=>t<o.player).length,medianGap:round((pack-o.player)/o.player),leaderGap:round(first-o.player),nearestGap:round(Math.min(...o.rivals.map(t=>Math.abs(t-o.player)))),spread:round(last-first),clean:!!o.clean,telemetry:Object.fromEntries(['boostPct','brakePct','contacts','misses','strikes'].map(k=>[k,o.telemetry[k]])),sectors:o.sectors.map(round),input:{covered:round(o.input.covered),active:round(o.input.active),moving:round(o.input.moving),interactionObserved:o.input.trusted>0},feedback:null};}
 function settle(s,p,o){const a=begin(s,p?.key);if(!a||a.index!==p.index||a.kind!==p.kind||a.pace!==p.pace)return false;const r=outcome(s,p,o);if(!r)return false;s.key=p.key;s.pending=r;return true;}
 function rate(s,x){if(!s.pending||!feedback(x))return false;const r={...s.pending,feedback:{challenge:x.challenge,enjoyment:x.enjoyment,fairness:x.fairness,again:x.again}};s.rows.push(r);s.pending=null;
 if(r.kind==='training'){const errors=s.rows.filter(x=>x.kind==='training').slice(-3).map(x=>Math.log(median(x.rivals)/x.player)),e=median(errors),drive=Math.sign(e)*Math.max(0,Math.abs(e)-.025);s.pace=clamp(s.pace+clamp(.48*drive,-.06,.06),-.24,.05);}
 return true;}
 function fail(s,p,reason){if(!p||!['abandoned','unsettled','invalid','recovery'].includes(reason))return;s.attempts.push({index:p.index,kind:p.kind,reason});s.attempts=s.attempts.slice(-64);}
 function read(store){try{const s=JSON.parse(store.getItem(KEY)||'null');if(s?.protocol!==PROTOCOL||s.source!=='self-attested-local-playtest'||!/^[a-f0-9]{24}$/.test(s.id)||![0,1].includes(s.order)||typeof s.enabled!=='boolean'||!(s.key===null||config(s.key))||!finite(s.pace)||s.pace<-.24||s.pace>.05||!Array.isArray(s.rows)||s.rows.length>MAX||!Array.isArray(s.attempts)||s.attempts.length>64)return null;
 if(!s.rows.every((r,i)=>r&&r.index===i&&r.key===s.key&&time(r.player)&&Array.isArray(r.rivals)&&r.rivals.length>0&&r.rivals.every(time)&&feedback(r.feedback))||s.pending&&(!time(s.pending.player)||s.pending.index!==s.rows.length||s.pending.key!==s.key||s.rows.length>=MAX))return null;return s;}catch(_){return null;}}
 function save(store,s){try{store.setItem(KEY,JSON.stringify(s));return true;}catch(_){return false;}}
 function summarize(s){const pairs=[];for(let i=0;i<2;i++){const rows=s.rows.filter(r=>r.pair===i),a=rows.find(r=>r.kind==='adaptive'),b=rows.find(r=>r.kind==='baseline');if(a&&b&&feedback(a.feedback)&&feedback(b.feedback))pairs.push({pair:i,absGapDelta:round(Math.abs(a.medianGap)-Math.abs(b.medianGap)),enjoymentDelta:a.feedback.enjoyment-b.feedback.enjoyment,fairnessDelta:a.feedback.fairness-b.feedback.fairness,againDelta:a.feedback.again-b.feedback.again,challengeDistanceDelta:Math.abs(a.feedback.challenge-3)-Math.abs(b.feedback.challenge-3)});}
 return {training:s.rows.filter(r=>r.kind==='training').length,pairedEvaluations:pairs.length,pairs,meanAbsGapDelta:pairs.length?round(pairs.reduce((n,p)=>n+p.absGapDelta,0)/pairs.length):null,meanEnjoymentDelta:pairs.length?pairs.reduce((n,p)=>n+p.enjoymentDelta,0)/pairs.length:null,failedAttempts:s.attempts.length};}
 return Object.freeze({KEY,PROTOCOL,TRAIN,EVAL,MAX,create,phase,begin,createInput,sampleInput,inputOK,outcome,settle,rate,fail,read,save,summarize});
});
