/* Native race-entry footage. Media events never control simulation readiness. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.REDLINE_ENTRY290=factory(root);
})(typeof window==='undefined'?globalThis:window,function(win){
 'use strict';
 const doc=win.document,curtain=doc.getElementById('rlBootCurtain'),body=doc.body;
 const title=doc.getElementById('r290-title'),status=doc.getElementById('rl161BootProgress'),art=doc.getElementById('r290-world'),video=doc.getElementById('r291-film');
 const frame=doc.getElementById('r291-frame'),reveal=doc.getElementById('r290-reveal');
 const names={raven:'Raven Sprint',grand:'Grand Gorge',iron:'Iron Tide',frost:'Frost Vein'};
 const messages={world:'Preparing circuit',aircraft:'Preparing aircraft',grid:'Assembling starting grid'};
 let course=null,started=0,filmTimer=null,releaseTimer=null,generation=0;
 const reduced=()=>win.matchMedia?.('(prefers-reduced-motion: reduce)').matches||body.classList.contains('rl-reduced-motion');
 function stage(step){
  if(!course||!messages[step]||curtain.dataset.r290Stage===step)return;
  curtain.dataset.r290Stage=step;status.textContent=messages[step];
 }
 function stopFilm(){
  if(filmTimer!==null)win.clearTimeout(filmTimer);filmTimer=null;
  video.pause();delete frame.dataset.r291Playing;video.onplaying=null;video.onerror=null;
  if(video.hasAttribute('src')){video.removeAttribute('src');video.load();}
 }
 function resetVisual(){
  if(releaseTimer!==null)win.clearTimeout(releaseTimer);releaseTimer=null;
  delete body.dataset.r290Release;stopFilm();
  if(frame.parentNode!==curtain)curtain.prepend(frame);
  art.removeAttribute('src');
 }
 function startFilm(next,ticket){
  if(ticket!==generation||course!==next||doc.hidden||reduced()||win.navigator.connection?.saveData)return;
  video.muted=true;video.playsInline=true;video.defaultMuted=true;
  video.onplaying=()=>{if(ticket===generation&&course===next)frame.dataset.r291Playing='';};
  video.onerror=()=>{if(ticket===generation)delete frame.dataset.r291Playing;};
  video.src='./assets/entry291/'+next+'.mp4';
  video.play()?.catch?.(()=>{});
 }
 function begin(next){
  if(!Object.hasOwn(names,next)||course===next)return;
  resetVisual();const token=++generation;course=next;started=win.performance.now();
  curtain.dataset.r290Flight=next;delete curtain.dataset.r290Stage;
  title.textContent=names[next];art.src=win.REDLINE_POSTERS291[next];
  stage('world');
  // An inline exact-frame poster paints in the same document as the text.
  // Start the small clip after the first paint; never wait for its decode.
  filmTimer=win.setTimeout(()=>{filmTimer=null;startFilm(next,token);},110);
 }
 function end(ready){
  if(!course)return;
  const duration=win.performance.now()-started;++generation;course=null;
  if(filmTimer!==null)win.clearTimeout(filmTimer);filmTimer=null;
  delete curtain.dataset.r290Flight;delete curtain.dataset.r290Stage;
  if(ready&&duration>=110&&!reduced()&&!doc.hidden){
   video.pause();
   // Keep the painted frame above the live WebGL camera only for the fade.
   // The real race is already ready; no media event can delay its handoff.
   reveal.appendChild(frame);body.dataset.r290Release='';
   releaseTimer=win.setTimeout(resetVisual,245);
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
 win.addEventListener('pagehide',()=>{++generation;stopFilm();});
 win.addEventListener('pageshow',event=>{if(event.persisted&&course)startFilm(course,generation);});
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)video.pause();else if(course)video.hasAttribute('src')?video.play()?.catch?.(()=>{}):startFilm(course,generation);});
 return Object.freeze({begin,stage,end});
});
