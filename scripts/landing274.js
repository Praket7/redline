(()=>{'use strict';
const S=window.REDLINE_SESSION159,film=document.querySelector('#dam-film'),status=document.querySelector('#entry-status'),account=document.querySelector('#account-link'),motion=document.querySelector('#motion-toggle'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let busy=false,introActive=false,introPhase="idle",paused=reduce.matches||navigator.connection?.saveData===true,loaded=false,failed=false,playSerial=0;
let sourceIndex=0,sources=[];
const update=()=>{motion.textContent=paused?'Play film':'Pause film';motion.setAttribute('aria-label',paused?'Play background film':'Pause background film');};
function chooseSources(){
 const vp9=!!film.canPlayType('video/webm; codecs="vp9"');
 const fast=matchMedia('(min-width: 900px)').matches&&!navigator.connection?.saveData&&!['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
 const list=[];
 if(fast){if(vp9)list.push('./assets/ui282/dam-motion.webm');list.push('./assets/ui282/dam-motion.mp4');}
 if(vp9)list.push('./assets/ui274/dam-loop.webm');list.push('./assets/ui274/dam-loop.mp4');
 return list;
}
function play(){
 if(paused||failed||document.hidden||(introActive&&introPhase!=="portal"))return;
 if(!loaded){loaded=true;sources=chooseSources();film.src=sources[0];}
 const serial=++playSerial;
 film.play().catch(()=>{if(serial!==playSerial||film.error)return;paused=true;update();});
}
film.addEventListener('error',()=>{
 if(!loaded||failed)return;
 playSerial++;
 if(++sourceIndex<sources.length){film.src=sources[sourceIndex];play();return;}
 failed=true;paused=true;film.style.visibility='hidden';update();motion.hidden=true;
});
motion.addEventListener('click',()=>{paused=!paused;if(paused)film.pause();else play();update();});
reduce.addEventListener?.('change',e=>{paused=e.matches;if(paused)film.pause();else play();update();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();else play();});window.addEventListener('pagehide',()=>film.pause());window.addEventListener('pageshow',e=>{busy=false;document.querySelectorAll('[data-target]').forEach(b=>b.disabled=false);status.textContent='';if(e.persisted&&disposeIntro)disposeIntro('history-return');play();});
update();
// Frame 49 is the final bright laser-impact frame of the original 24fps bake.
const IMPACT=49/24,PORTAL_MS=1050;
const entryPaint=window.REDLINE_INTRO_PAINT280;
let introReport={phase:'idle',events:[],replays:0},disposeIntro=null;
function intro(){
 if(disposeIntro)disposeIntro('restart');
 if(reduce.matches||navigator.connection?.saveData||entryPaint?.mode==='expired'){const reason=entryPaint?.mode==='expired'?'entry-timeout':'motion-or-data';entryPaint?.release();introPhase='skipped';introReport.phase='skipped';introReport.events.push({phase:'skipped',reason});play();return;}
 introActive=true;introPhase='video';introReport={phase:'video',events:[],replays:introReport.replays+1,impactAt:IMPACT};
 const mark=(phase,extra={})=>{introPhase=phase;introReport.phase=phase;introReport.events.push({phase,at:performance.now(),...extra});};
 const box=document.createElement('div');box.className='startup274 startup275';box.setAttribute('role','dialog');box.setAttribute('aria-label','REDLINE intro');box.innerHTML='<div class="r275-veil"><video muted playsinline preload="auto" poster="./assets/ui274/fighter-stars.jpg" aria-hidden="true"></video><div class="r275-impact-glow"></div></div><div class="r275-portal-ring" aria-hidden="true"><i></i><i></i></div><span class="startup274-brand"><i class="redline-mark" aria-hidden="true"></i> REDLINE</span><button type="button">Skip intro</button>';
 document.body.append(box);const page=document.querySelector('.attract');page.inert=true;
 const v=box.querySelector('video'),skip=box.querySelector('button'),veil=box.querySelector('.r275-veil'),ring=box.querySelector('.r275-portal-ring');v.muted=true;
 let done=false,started=false,raf=0,frameId=0,timer=0,sourceTry=0,begin=0;
 const first=v.canPlayType('video/webm; codecs="vp9"')?'webm':'mp4';v.src='./assets/ui274/fighter-stars.'+first;
 function finish(reason){
  if(done)return;done=true;clearTimeout(timer);cancelAnimationFrame(raf);if(frameId&&v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(frameId);
  document.removeEventListener('visibilitychange',visibility);reduce.removeEventListener?.('change',motionChange);v.pause();v.removeAttribute('src');v.load();entryPaint?.release();box.remove();page.inert=false;introActive=false;disposeIntro=null;mark('finished',{reason});play();if(reason==='skip')document.querySelector('.attract-menu .primary')?.focus({preventScroll:true});
 }
 disposeIntro=finish;
 function portal(mediaTime,trigger){
  if(done||started)return;started=true;clearTimeout(timer);if(frameId&&v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(frameId);cancelAnimationFrame(raf);v.pause();
  mark('impact',{mediaTime,trigger});box.dataset.phase='portal';box.setAttribute('aria-label','Opening REDLINE portal');mark('portal',{mediaTime});entryPaint?.release();play();
  begin=performance.now();
  const draw=(now)=>{if(done)return;const t=Math.min(1,Math.max(0,(now-begin)/PORTAL_MS)),p=t*t*(3-2*t),max=Math.hypot(innerWidth/2,innerHeight/2)+24,r=Math.max(2,p*max);const mask='radial-gradient(circle at 50% 50%, transparent '+Math.max(0,r-1)+'px, #000 '+(r+1)+'px)';veil.style.maskImage=mask;veil.style.webkitMaskImage=mask;ring.style.width=ring.style.height=(2*r)+'px';ring.style.opacity=String(Math.min(1,.35+t*8)*Math.min(1,(1-t)*7));ring.style.setProperty('--spin',(t*50)+'deg');introReport.radius=p;
   if(t<1)raf=requestAnimationFrame(draw);else finish('complete');};
  draw(begin);timer=setTimeout(()=>finish('portal-watchdog'),PORTAL_MS+700);
 }
 function check(time,trigger){if(done||started)return;if(time+0.0001>=IMPACT){portal(time,trigger);return;}if(v.requestVideoFrameCallback)frameId=v.requestVideoFrameCallback((_,m)=>check(m.mediaTime,'video-frame'));else raf=requestAnimationFrame(()=>check(v.currentTime,'media-clock'));}
 function visibility(){if(done||started)return;if(document.hidden)v.pause();else v.play().catch(()=>finish('autoplay-blocked'));}
 function motionChange(e){if(e.matches)finish('reduced-motion');}
 function mediaError(){if(done||started)return;if(sourceTry===0&&first==='webm'){sourceTry++;v.src='./assets/ui274/fighter-stars.mp4';v.play().catch(()=>{});}else finish('media-unavailable');}
 v.addEventListener('error',mediaError);v.addEventListener('ended',()=>{if(!started)portal(v.currentTime,'ended-fallback');},{once:true});
 v.addEventListener('playing',()=>{if(!started&&!done){clearTimeout(timer);timer=setTimeout(()=>finish('media-watchdog'),5500);}});
 skip.addEventListener('click',()=>finish('skip'),{once:true});document.addEventListener('visibilitychange',visibility);reduce.addEventListener?.('change',motionChange);
 timer=setTimeout(()=>finish('startup-watchdog'),6500);entryPaint?.claim();
 v.play().catch(()=>{if(!done&&v.error)mediaError();else if(!done&&!sourceTry)finish('autoplay-blocked');});
 check(0,'start');skip.focus({preventScroll:true});
}

// One-use marker for navigation from inside REDLINE, not for a fresh external visit or reload.
let internalHome=false;try{internalHome=sessionStorage.getItem('redline276.homeReturn')==='1';sessionStorage.removeItem('redline276.homeReturn');}catch{}
if(!S){entryPaint?.fallback();return;}
if(internalHome){entryPaint?.release();introPhase='skipped';introReport.phase='skipped';introReport.events.push({phase:'skipped',reason:'internal-home'});play();}else intro();
function paint(s){account.textContent=s.authenticated?'Pilot account':'Sign in or create account';}
S.subscribe(paint);S.ready.then(paint);
function auth(target){const u=new URL('./account.html',location.href);if(target){u.searchParams.set('target',target);sessionStorage.setItem('redline274.authTarget',JSON.stringify({target,at:Date.now()}));}sessionStorage.setItem('redline159.internal','1');location.assign(u.href);}
account.addEventListener('click',e=>{e.preventDefault();if(S.snapshot().authenticated)go('passport');else auth();});
async function go(target){if(busy)return;busy=true;document.querySelectorAll('[data-target]').forEach(b=>b.disabled=true);status.textContent=target==='quick'?'Preparing Raven Sprint…':'Opening flight deck…';try{const s=await S.ready;if(!s.authenticated&&['ranked','career','passport'].includes(target)){auth(target);return;}if(!S.snapshot().authenticated)S.guest();sessionStorage.setItem('redline159.target',target==='quick'?'course':target);sessionStorage.setItem('redline159.internal','1');location.assign(target==='quick'?window.REDLINE_QUICK277.route:'./game.html?menu=1');}catch(e){busy=false;document.querySelectorAll('[data-target]').forEach(b=>b.disabled=false);status.textContent='Could not open the flight deck. Try again.';}}
document.querySelectorAll('[data-target]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.target)));
window.REDLINE_LANDING274={go,state:()=>({paused,loaded,failed})};window.REDLINE_INTRO275=()=>JSON.parse(JSON.stringify(introReport));
})();
