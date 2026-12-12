'use strict';
const a=require('node:assert/strict'), M=require('./mastery278.js'), ready=require('./ready278.js'), C=require('../dist159/course153.js');
const week=604800000,start=Date.UTC(2024,0,1);
a.equal(M.currentWeek(start+week-1),0);a.equal(M.currentWeek(start+week),1);
for(let i=0;i<4;i++){
 const e=M.eventFor(String(i),start+5*week);a.equal(e.week,i);a.equal(e.ends-e.starts,week);
 const v=C.variant(e.course,e.variant);a(v&&v.indices.length>=2);
 const p=C.variant('raven','drill'+(i+1));a.deepEqual(p.indices,[i]);
}
for(const x of ['2.0','01','Infinity','-1','40'])a.equal(M.eventFor(x,start+week),null);
a.equal(M.match('?drill=9'),null);a.equal(M.match('?drill=2&room=fake'),null);
a.deepEqual(M.match('?drill=2'),{kind:'drill',course:'raven',variant:'drill2',gate:2});
a.equal(M.compare('11250'),11.25);a.equal(M.compare('09'),null);a.equal(M.compare('9000000'),null);
a.equal(M.rules({kind:'weekly',course:'iron'},{model:'kestrel',bots:3}).bots,0);
a.deepEqual(M.feedback({splits:[{gate:1,split:12},{gate:2,split:16}],reference:[11,13],medals:{bronze:35,silver:25,gold:20},clean:true,time:28}),{gateLoss:{gate:2,loss:3},next:{name:'silver',target:25,gap:3}});
a.equal(M.feedback({clean:false,time:60,medals:{bronze:50}}).next,null);
let focus=false,called=0;
const controls={strong:{},p:{},'[data-r278-start]':{focus(){focus=true}},'[data-r278-back]':{}},shell={inert:false},panel={hidden:true,querySelector:k=>controls[k]};
const doc={body:{dataset:{}},getElementById:k=>k==='rlShell'?shell:panel};
const r=ready(doc);
r.open('Raven',{start:()=>called++,back:()=>{throw Error('unexpected back')}});
a(r.armed&&focus&&shell.inert&&!panel.hidden);
controls['[data-r278-start]'].onclick();controls['[data-r278-start]'].onclick();
a.equal(called,1);a(!r.armed&&!shell.inert&&panel.hidden);
a.deepEqual(M.sharedTimes([12,12,9,14,17,1,2,'3'],10),[1,2,9,10,12]);
console.log('V278_UNIT_PASS');
