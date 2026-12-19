'use strict';
const assert=require('node:assert/strict'),create=require('./entry290-runtime');
function test(search='',opts={}){
 const el=()=>({dataset:{},style:{values:{},setProperty(k,v){this.values[k]=v;}},classList:{contains:()=>false},appendChild(k){k.parentNode=this;},prepend(k){k.parentNode=this;}});
 const ids=Object.fromEntries(['rlBootCurtain','r290-title','rl161BootProgress','r291-frame','r290-reveal'].map(k=>[k,el()]));
 const body=el(),frame=ids['r291-frame'];let now=0,next=0,requests=[],pending=[],queue=new Map();
 ids.rlBootCurtain.prepend(frame);
 const win={document:{body,hidden:false,getElementById:n=>ids[n]},location:{search},innerWidth:390,innerHeight:844,
  REDLINE_POSTERS292:{rock:'data:image/webp;base64,rock',ice:'data:image/webp;base64,ice',steel:'data:image/webp;base64,steel'},
  navigator:{connection:{saveData:!!opts.saveData}},sessionStorage:{getItem:n=>opts.session?.[n]},localStorage:{getItem:()=>JSON.stringify({course:opts.course})},
  addEventListener(){},matchMedia:()=>({matches:!!opts.reduced}),performance:{now:()=>now},
  setTimeout(fn,ms){queue.set(++next,{t:now+ms,fn});return next;},clearTimeout:n=>queue.delete(n),
  Image:class{set src(s){this.URL=s;requests.push(s);pending.push(this)}get src(){return this.URL;}}
 };
 const entry=create(win);
 function clock(t){for(;;){const q=[...queue].sort((a,b)=>a[1].t-b[1].t)[0];if(!q||q[1].t>t)break;queue.delete(q[0]);now=q[1].t;q[1].fn();}now=t;}
 return {entry,clock,ids,body,requests,pending,frame,veil:ids.rlBootCurtain.dataset,status:ids.rl161BootProgress};
}
for(const ms of [0,100,1000,10000]){
 const h=test('?quick=1',{course:'iron'});
 assert.equal(h.veil.r290Flight,'raven');assert.equal(h.frame.dataset.r292Material,'rock');
 assert.match(h.frame.style.values['--r292-wall'],/data:image/);
 assert.match(h.frame.style.values['--r292-left'],/^polygon/);
 h.clock(ms);assert.equal(h.requests.length,+(ms>=125));if(ms>=125){assert.match(h.requests[0],/rock\.webp/);h.pending[0].onload();}
 h.entry.stage('aircraft');assert.equal(h.status.textContent,'Preparing aircraft');
 h.entry.stage('grid');assert.equal(h.status.textContent,'Assembling starting grid');
 h.entry.end(true);
 assert(!('r290Flight'in h.veil),'launch at actual readiness independent of asset timing');
 assert('r290Release'in h.body.dataset);assert.equal(h.entry.revealDelay(),590);assert.equal(h.frame.style.values['--r296-rip'],'590ms');
 assert.equal(h.frame.parentNode,h.ids['r290-reveal']);
 h.clock(ms+590);assert('r290Release'in h.body.dataset);
 h.clock(ms+626);assert(!('r290Release'in h.body.dataset));assert.equal(h.frame.parentNode,h.ids.rlBootCurtain);
}
const noMotion=test('?weekly=2',{reduced:true,saveData:true});noMotion.clock(10000);assert.equal(noMotion.requests.length,0);assert.equal(noMotion.frame.dataset.r292Material,'steel');noMotion.entry.end(true);assert.equal(noMotion.entry.revealDelay(),0);
const stale=test();stale.entry.begin('iron');stale.clock(140);const old=stale.pending[0].onload;stale.entry.end(false);stale.entry.begin('frost');old();assert.match(stale.frame.style.values['--r292-wall'],/ice/);assert.equal(stale.frame.dataset.r292Material,'ice');
assert.equal(test('?quick=1&room=other').veil.r290Flight,undefined);
assert.equal(test('?weekly=not-a-week').veil.r290Flight,undefined);
console.log('ENTRY292_PASS three inline textures, 0/100/1000/10000ms, real readiness, reduced motion and no stale swap');
