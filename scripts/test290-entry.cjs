'use strict';
const assert=require('node:assert/strict'),create=require('./entry290-runtime');
function test(search='',options={}){
 const e=()=>({dataset:{},style:{setProperty(){}},classList:{contains:()=>false},removeAttribute(n){delete this[n];}});
 const ids=Object.fromEntries(['rlBootCurtain','r290-title','rl161BootProgress','r290-world','r290-cue'].map(k=>[k,e()]));
 const body=e();let now=0,next=0,requests=[],pending=[],queue=new Map();
 const win={document:{body,hidden:false,getElementById:n=>ids[n]},location:{search},navigator:{connection:{saveData:!!options.saveData}},
  sessionStorage:{getItem:n=>options.session?.[n]},localStorage:{getItem:()=>JSON.stringify({course:options.course})},
  addEventListener(){},matchMedia:()=>({matches:!!options.reduced}),performance:{now:()=>now},
  setTimeout(fn,ms){queue.set(++next,{t:now+ms,fn});return next;},clearTimeout:n=>queue.delete(n),
  Image:class{set src(v){this.url=v;requests.push(v);pending.push(this);}get src(){return this.url;}}
 };
 const entry=create(win);
 const clock=t=>{for(;;){const q=[...queue].sort((a,b)=>a[1].t-b[1].t)[0];if(!q||q[1].t>t)break;queue.delete(q[0]);now=q[1].t;q[1].fn();}now=t;};
 return {entry,clock,ids,body,requests,pending,veil:ids.rlBootCurtain.dataset,status:ids.rl161BootProgress};
}
for(const ms of [0,100,1000,10000]){
 const h=test('?quick=1',{course:'iron'});
 assert.equal(h.veil.r290Flight,'raven');
 h.clock(ms);h.pending.forEach(i=>i.onload());
 assert.equal(h.requests.length,+ (ms>=390));
 assert.equal('r290Story' in h.veil,ms>=180);
 assert.equal('r290Slow' in h.veil,ms>=2700);
 assert.equal('r290Art' in h.veil,ms>=390);
 h.entry.stage('aircraft');assert.equal(h.status.textContent,'Preparing aircraft');
 h.entry.stage('grid');assert.equal(h.status.textContent,'Assembling starting grid');
 h.entry.end(true);
 assert(!('r290Flight'in h.veil),'the cover must release at readiness, not at time threshold');
 assert.equal('r290Release' in h.body.dataset,ms>=180);
 h.clock(ms+180);assert(!('r290Release' in h.body.dataset));
}
const save=test('?quick=1',{reduced:true,saveData:true});save.clock(10000);assert.equal(save.requests.length,0);save.entry.end(true);assert(!('r290Release'in save.body.dataset));
const stale=test();stale.entry.begin('iron');stale.clock(400);stale.entry.end(false);stale.entry.begin('grand');stale.pending[0].onload();assert(!('r290Art'in stale.veil),'old preload must not contaminate new route');
assert.equal(test('?weekly=2').veil.r290Flight,'iron');assert.equal(test('?quick=1&room=other').veil.r290Flight,undefined);
assert.equal(test('',{course:'frost',session:{redline_v27_launch_after_world_swap:'1'}}).veil.r290Flight,'frost');
assert.equal(test('?weekly=not-a-week').veil.r290Flight,undefined);
console.log('ENTRY290_PASS adaptive 0/100/1000/10000ms, truthful stages, media preferences, overlap and route intent');
