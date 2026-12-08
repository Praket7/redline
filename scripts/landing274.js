(()=>{'use strict';
const S=window.REDLINE_SESSION159,film=document.querySelector('#dam-film'),status=document.querySelector('#entry-status'),account=document.querySelector('#account-link'),motion=document.querySelector('#motion-toggle'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let busy=false,introActive=false,paused=reduce.matches||navigator.connection?.saveData===true,loaded=false,failed=false,playSerial=0;
const update=()=>{motion.textContent=paused?'▶ Play film':'Ⅱ Pause film';motion.setAttribute('aria-label',paused?'Play background film':'Pause background film');};
function play(){if(paused||failed||document.hidden||introActive)return;if(!loaded){loaded=true;film.src=film.canPlayType('video/webm; codecs="vp9"')?'./assets/ui274/dam-loop.webm':'./assets/ui274/dam-loop.mp4';}const serial=++playSerial;film.play().catch(()=>{if(serial!==playSerial||film.error&&!film.src.endsWith('.mp4'))return;paused=true;update();});}
film.addEventListener('error',()=>{if(!film.src.endsWith('.mp4')){playSerial++;film.src='./assets/ui274/dam-loop.mp4';play();}else{playSerial++;failed=true;paused=true;film.style.visibility='hidden';update();motion.hidden=true;}});
motion.addEventListener('click',()=>{paused=!paused;if(paused)film.pause();else play();update();});
reduce.addEventListener?.('change',e=>{paused=e.matches;if(paused)film.pause();else play();update();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();else play();});window.addEventListener('pagehide',()=>film.pause());window.addEventListener('pageshow',()=>{busy=false;document.querySelectorAll('[data-target]').forEach(b=>b.disabled=false);status.textContent='';play();});
update();
function intro(){
 if(reduce.matches||navigator.connection?.saveData||sessionStorage.getItem('redline274.introSeen')==='1'){play();return;}
 sessionStorage.setItem('redline274.introSeen','1');introActive=true;const box=document.createElement('div');box.className='startup274';box.setAttribute('role','dialog');box.setAttribute('aria-label','REDLINE intro');box.innerHTML='<video muted playsinline preload="auto" poster="./assets/ui274/fighter-stars.jpg" aria-hidden="true"></video><span class="startup274-brand"><i>///</i> REDLINE</span><button type="button">Skip intro</button>';document.body.append(box);document.querySelector('.attract').inert=true;const v=box.querySelector('video'),skip=box.querySelector('button');v.muted=true;v.src=v.canPlayType('video/webm; codecs="vp9"')?'./assets/ui274/fighter-stars.webm':'./assets/ui274/fighter-stars.mp4';
 let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);v.pause();v.removeAttribute('src');v.load();box.remove();document.querySelector('.attract').inert=false;introActive=false;play();};
 const timer=setTimeout(finish,4500);v.addEventListener('ended',finish,{once:true});v.addEventListener('error',finish,{once:true});skip.addEventListener('click',finish,{once:true});reduce.addEventListener?.('change',e=>{if(e.matches)finish();});v.play().catch(finish);skip.focus({preventScroll:true});
}
intro();
function paint(s){account.textContent=s.authenticated?'Pilot account':'Create account / Sign in';}
S.subscribe(paint);S.ready.then(paint);
function auth(target){const u=new URL('./account.html',location.href);if(target){u.searchParams.set('target',target);sessionStorage.setItem('redline274.authTarget',JSON.stringify({target,at:Date.now()}));}sessionStorage.setItem('redline159.internal','1');location.assign(u.href);}
account.addEventListener('click',e=>{e.preventDefault();if(S.snapshot().authenticated)go('passport');else auth();});
async function go(target){if(busy)return;busy=true;document.querySelectorAll('[data-target]').forEach(b=>b.disabled=true);status.textContent='Opening flight deck…';try{const s=await S.ready;if(!s.authenticated&&['ranked','career','passport'].includes(target)){auth(target);return;}if(!S.snapshot().authenticated)S.guest();sessionStorage.setItem('redline159.target',target);sessionStorage.setItem('redline159.internal','1');location.assign('./game.html?menu=1');}catch(e){busy=false;document.querySelectorAll('[data-target]').forEach(b=>b.disabled=false);status.textContent='Could not open the flight deck. Try again.';}}
document.querySelectorAll('[data-target]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.target)));
window.REDLINE_LANDING274={go,state:()=>({paused,loaded,failed})};
})();
