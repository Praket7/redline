/* The wall is presentation. A verified WebGL frame supplies everything beyond it. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.REDLINE_ENTRY290=factory(root);
})(typeof window==='undefined'?globalThis:window,function(win){
 'use strict';
 const doc=win.document,curtain=doc.getElementById('rlBootCurtain'),body=doc.body;
 const title=doc.getElementById('r290-title'),status=doc.getElementById('rl161BootProgress');
 const frame=doc.getElementById('r291-frame'),reveal=doc.getElementById('r290-reveal');
 const names={raven:'Raven Sprint',grand:'Grand Gorge',iron:'Iron Tide',frost:'Frost Vein'};
 const wall={raven:'rock',grand:'rock',iron:'steel',frost:'ice'};
 const messages={world:'Preparing circuit',aircraft:'Preparing aircraft',grid:'Assembling starting grid'};
 const seams={
  rock:[[54.9,0],[54.6,2],[55.7,6],[55.8,14],[55.3,17],[57.2,23],[56,32],[57.7,40],[58.5,44],[57.8,54],[59.7,64],[60,69],[60.9,71],[60.6,74],[61.7,78],[60.7,85],[61.7,92],[62,100]],
  ice:[[56.6,0],[56,5],[55.1,9],[56.4,14],[57.7,20],[57.5,28],[58.9,33],[59.9,37],[59.1,42],[58.3,50],[59.2,54],[59,58],[61.2,68],[63.1,76],[63.6,84],[64.6,92],[64.7,100]],
  steel:[[52.9,0],[59.8,48.3],[52.9,100]]
 };
 const ripMs=590;
 let course=null,releasing=null,assetTimer=null,releaseTimer=null,generation=0;
 const reduced=()=>win.matchMedia?.('(prefers-reduced-motion: reduce)').matches||body.classList.contains('rl-reduced-motion');
 function stage(step){
  if(!course||!messages[step]||curtain.dataset.r290Stage===step)return;
  curtain.dataset.r290Stage=step;status.textContent=messages[step];
 }
 function positionSeam(material){
  const w=win.innerWidth||1000,h=win.innerHeight||562,scale=Math.max(w/1672,h/941);
  const mapped=seams[material].map(([x,y])=>[50+(x-50)*1672*scale/w,50+(y-50)*941*scale/h]);
  const point=([x,y])=>x.toFixed(2)+'% '+y.toFixed(2)+'%';
  const left=mapped.map(point).join(','),right=mapped.slice().reverse().map(([x,y])=>point([x-.12,y])).join(',');
  const top=Math.min(0,mapped[0][1]),bottom=Math.max(100,mapped.at(-1)[1]);
  frame.style.setProperty('--r292-left','polygon(-1% '+top+'%,'+left+',-1% '+bottom+'%)');
  frame.style.setProperty('--r292-right','polygon(101% '+top+'%,101% '+bottom+'%,'+right+')');
  frame.style.setProperty('--r292-seam-x',mapped[Math.floor(mapped.length/2)][0].toFixed(1)+'%');
 }
 function asset(url){frame.style.setProperty('--r292-wall','url("'+url+'")');}
 function stopAsset(){if(assetTimer!==null)win.clearTimeout(assetTimer);assetTimer=null;}
 function resetVisual(){
  if(releaseTimer!==null)win.clearTimeout(releaseTimer);
  releaseTimer=null;releasing=null;
  delete body.dataset.r290Release;delete frame.dataset.r292Hi;
  if(frame.parentNode!==curtain)curtain.prepend(frame);
 }
 function begin(next){
  if(!Object.hasOwn(names,next)||course===next)return;
  stopAsset();resetVisual();const token=++generation;course=next;
  const material=wall[next];curtain.dataset.r290Flight=next;frame.dataset.r292Material=material;frame.dataset.r292Course=next;
  delete curtain.dataset.r290Stage;
  title.textContent=names[next];asset(win.REDLINE_POSTERS292[material]);positionSeam(material);stage('world');
  assetTimer=win.setTimeout(()=>{
   assetTimer=null;if(token!==generation||course!==next||doc.hidden||win.navigator.connection?.saveData)return;
   const hi=new win.Image();hi.fetchPriority='low';hi.decoding='async';
   hi.onload=()=>{if(token===generation&&course===next){asset(hi.src);frame.dataset.r292Hi='';}};
   hi.src='./assets/wall292/'+material+'.webp';
  },125);
 }
 function end(ready){
  if(!course)return;
  ++generation;const material=wall[course];course=null;stopAsset();
  delete curtain.dataset.r290Flight;delete curtain.dataset.r290Stage;
  if(ready&&!reduced()&&!doc.hidden){
   releasing=material;
   frame.style.setProperty('--r296-rip',ripMs+'ms');
   reveal.appendChild(frame);body.dataset.r290Release='';
   releaseTimer=win.setTimeout(resetVisual,ripMs+36);
  }else resetVisual();
 }
 function initial(){
  const q=new URLSearchParams(win.location.search);
  if(['room','rankings','ghost','menu','code','token_hash'].some(k=>q.has(k)))return null;
  const week=q.get('weekly'),now=Math.max(0,Math.floor((Date.now()-Date.UTC(2024,0,1))/604800000));
  if(week!==null&&/^(0|[1-9]\d{0,3})$/.test(week)&&+week<=now)return ['raven','grand','iron','frost'][+week%4];
  if(q.get('quick')==='1'||/^[1-4]$/.test(q.get('drill')||''))return 'raven';
  try{
   const s=win.sessionStorage;
   if(s.getItem('redline_v27_launch_after_world_swap')!=='1'||['redline_v128_online_after_swap','redline_v27_online_after_swap','redline_v37_session','redline_stage2_open_replay'].some(k=>s.getItem(k)))return null;
   const saved=JSON.parse(win.localStorage.getItem('redline_v16_options')||'{}').course;
   return Object.hasOwn(names,saved)?saved:'grand';
  }catch{return null;}
 }
 const opening=initial();if(opening)begin(opening);
 win.addEventListener('resize',()=>{const material=course?wall[course]:releasing;if(material)positionSeam(material);});
 win.addEventListener('pagehide',()=>{++generation;stopAsset();resetVisual();});
 win.addEventListener('pageshow',event=>{if(event.persisted&&course){const again=course;course=null;begin(again);}});
 return Object.freeze({begin,stage,end,revealDelay:()=>releasing?ripMs:0});
});
