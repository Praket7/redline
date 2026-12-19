/* Presentation only. Never awaits a timer, image or animation to release a race. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.REDLINE_ENTRY290=factory(root);
})(typeof window==='undefined'?globalThis:window,function(win){
 'use strict';
 const doc=win.document,curtain=doc.getElementById('rlBootCurtain'),body=doc.body;
 const title=doc.getElementById('r290-title'),status=doc.getElementById('rl161BootProgress'),art=doc.getElementById('r290-world');
 const names={raven:'Raven Sprint',grand:'Grand Gorge',iron:'Iron Tide',frost:'Frost Vein'};
 const tones={raven:'#93c6db',grand:'#e1ad83',iron:'#efbb8a',frost:'#a6d3ef'};
 const cues={raven:'Follow the river through gate one.',grand:'Set up wide before the canyon bends.',iron:'Stay above the dock until the first gate.',frost:'Line up the descent before using boost.'};
 const messages={world:'Preparing circuit',aircraft:'Preparing aircraft',grid:'Assembling starting grid'};
 let course=null,started=0,timers=[],generation=0,releaseToken=0,releaseTimer=null;
 function later(ms,fn){timers.push(win.setTimeout(fn,ms));}
 function clear(){for(const id of timers)win.clearTimeout(id);timers=[];}
 function reduced(){return win.matchMedia?.('(prefers-reduced-motion: reduce)').matches||body.classList.contains('rl-reduced-motion');}
 function stage(step){
  if(!course||!messages[step]||curtain.dataset.r290Stage===step)return;
  curtain.dataset.r290Stage=step;status.textContent=messages[step];
 }
 function clearReveal(){
  releaseToken++;
  if(releaseTimer!==null)win.clearTimeout(releaseTimer);
  releaseTimer=null;delete body.dataset.r290Release;
 }
 function begin(next){
  if(!Object.hasOwn(names,next)||course===next)return;
  clear();clearReveal();const token=++generation;course=next;started=win.performance.now();
  curtain.dataset.r290Flight=next;delete curtain.dataset.r290Stage;delete curtain.dataset.r290Story;delete curtain.dataset.r290Slow;delete curtain.dataset.r290Art;
  body.style.setProperty('--r290-accent',tones[next]);title.textContent=names[next];
  doc.getElementById('r290-cue').textContent=cues[next];art.removeAttribute('src');
  stage('world');
  // Show the seam immediately. Very fast loads never get a title or a network image.
  later(180,()=>{curtain.dataset.r290Story='';});
  later(390,()=>{
   if(doc.hidden||win.navigator.connection?.saveData)return;
   const candidate=new win.Image();candidate.fetchPriority='low';candidate.decoding='async';
   candidate.onload=()=>{if(token!==generation||course!==next)return;art.src=candidate.src;curtain.dataset.r290Art='';};
   candidate.src='./assets/entry290/'+next+'.webp';
  });
  later(2700,()=>{curtain.dataset.r290Slow='';});
 }
 function end(reveal){
  if(!course)return;
  const duration=win.performance.now()-started;clear();++generation;course=null;
  delete curtain.dataset.r290Flight;delete curtain.dataset.r290Story;delete curtain.dataset.r290Slow;delete curtain.dataset.r290Art;delete curtain.dataset.r290Stage;
  art.removeAttribute('src');
  // Ready race frame remains visible and interactive beneath this cosmetic overlay.
  if(reveal&&duration>=180&&!reduced()&&!doc.hidden){
   const token=++releaseToken;body.dataset.r290Release='';
   releaseTimer=win.setTimeout(()=>{if(token===releaseToken){delete body.dataset.r290Release;releaseTimer=null;}},170);
  }
 }
 function initial(){
  const q=new URLSearchParams(win.location.search);
  if(['room','rankings','ghost','menu','code','token_hash'].some(k=>q.has(k)))return null;
  if(q.get('quick')==='1'||/^[1-4]$/.test(q.get('drill')||''))return 'raven';
  const week=q.get('weekly'),now=Math.max(0,Math.floor((Date.now()-Date.UTC(2024,0,1))/604800000));
  if(week!==null&&/^(0|[1-9]\d{0,3})$/.test(week)&&+week<=now)return ['raven','grand','iron','frost'][+week%4];
  try{
   const s=win.sessionStorage;
   if(s.getItem('redline_v27_launch_after_world_swap')!=='1'||['redline_v128_online_after_swap','redline_v27_online_after_swap','redline_v37_session','redline_stage2_open_replay'].some(k=>s.getItem(k)))return null;
   const saved=JSON.parse(win.localStorage.getItem('redline_v16_options')||'{}').course;
   return Object.hasOwn(names,saved)?saved:'grand';
  }catch{return null;}
 }
 const opening=initial();if(opening)begin(opening);
 win.addEventListener('pagehide',()=>{clear();clearReveal();++generation;});
 // Browsers may restore the old document with its race button and a painted cover.
 win.addEventListener('pageshow',event=>{if(event.persisted&&course){const restart=course;end(false);begin(restart);}});
 return Object.freeze({begin,stage,end});
});
