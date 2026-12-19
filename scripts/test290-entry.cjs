'use strict';
const assert=require('node:assert/strict'),create=require('./entry290-runtime');
function test(search='',opts={}){
 const el=()=>({dataset:{},classList:{contains:()=>false},src:'',removeAttribute(k){this[k]='';},hasAttribute(k){return Boolean(this[k]);},appendChild(k){k.parentNode=this;},prepend(k){k.parentNode=this;}});
 const ids=Object.fromEntries(['rlBootCurtain','r290-title','rl161BootProgress','r290-world','r291-film','r291-frame','r290-reveal'].map(k=>[k,el()]));
 const body=el(),film=ids['r291-film'],frame=ids['r291-frame'];let now=0,next=0,requests=[],queue=new Map();
 ids.rlBootCurtain.prepend(frame);
 film.pause=()=>{};film.load=()=>{};film.play=()=>{requests.push(film.src);return Promise.resolve();};
 const win={document:{body,hidden:false,getElementById:n=>ids[n],addEventListener(){}},location:{search},
  REDLINE_POSTERS291:{raven:'data:image/webp;base64,raven',iron:'data:image/webp;base64,iron',grand:'data:image/webp;base64,grand',frost:'data:image/webp;base64,frost'},
  navigator:{connection:{saveData:!!opts.saveData}},sessionStorage:{getItem:n=>opts.session?.[n]},localStorage:{getItem:()=>JSON.stringify({course:opts.course})},
  addEventListener(){},matchMedia:()=>({matches:!!opts.reduced}),performance:{now:()=>now},
  setTimeout(fn,ms){queue.set(++next,{t:now+ms,fn});return next;},clearTimeout:n=>queue.delete(n),
 };
 const entry=create(win);
 function clock(t){for(;;){const q=[...queue].sort((a,b)=>a[1].t-b[1].t)[0];if(!q||q[1].t>t)break;queue.delete(q[0]);now=q[1].t;q[1].fn();}now=t;}
 return {entry,clock,ids,body,requests,film,frame,veil:ids.rlBootCurtain.dataset,status:ids.rl161BootProgress};
}
for(const ms of [0,100,1000,10000]){
 const h=test('?quick=1',{course:'iron'});
 assert.equal(h.veil.r290Flight,'raven');assert.equal(h.ids['r290-world'].src,'data:image/webp;base64,raven');
 h.clock(ms);
 assert.equal(h.requests.length,+(ms>=110));if(ms>=110){assert.equal(h.film.src,'./assets/entry291/raven.mp4');h.film.onplaying();assert('r291Playing'in h.frame.dataset);}
 h.entry.stage('aircraft');assert.equal(h.status.textContent,'Preparing aircraft');
 h.entry.stage('grid');assert.equal(h.status.textContent,'Assembling starting grid');
 h.entry.end(true);
 assert(!('r290Flight'in h.veil),'release at readiness independent of video or elapsed time');
 assert.equal('r290Release'in h.body.dataset,ms>=110);
 assert.equal(h.frame.parentNode,ms>=110?h.ids['r290-reveal']:h.ids.rlBootCurtain);
 h.clock(ms+260);assert(!('r290Release'in h.body.dataset));assert.equal(h.frame.parentNode,h.ids.rlBootCurtain);assert.equal(h.film.src,'');
}
for(const preference of [{reduced:true},{saveData:true}]){
 const save=test('?quick=1',preference);save.clock(10000);assert.equal(save.requests.length,0);save.entry.end(true);
 if(preference.reduced)assert(!('r290Release'in save.body.dataset));
}
const stale=test();stale.entry.begin('iron');stale.clock(140);const old=stale.film.onplaying;stale.entry.end(false);stale.entry.begin('grand');old();assert(!('r291Playing'in stale.frame.dataset),'old clip cannot enter a new route');
assert.equal(test('?weekly=2&quick=1').veil.r290Flight,'iron');assert.equal(test('?quick=1&room=other').veil.r290Flight,undefined);
assert.equal(test('',{course:'frost',session:{redline_v27_launch_after_world_swap:'1'}}).veil.r290Flight,'frost');
assert.equal(test('?weekly=not-a-week').veil.r290Flight,undefined);
console.log('ENTRY291_PASS immediate map poster, 0/100/1000/10000ms, truthful stages, media preferences, no wait for film');
