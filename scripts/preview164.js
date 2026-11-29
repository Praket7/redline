(()=>{'use strict';
const hero=document.querySelector('.hero'),poster=document.getElementById('aircraft'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!hero||!poster)return;
let canvas=null,loading=null,inHangar=false,visible=true,started=false;
poster.dataset.ready='true';poster.dataset.model='kestrel';poster.dataset.motion='video';poster.muted=true;poster.loop=true;poster.playsInline=true;poster.playbackRate=.5;poster.defaultPlaybackRate=.5;
const active=()=>!document.hidden&&visible&&!inHangar&&!reduce.matches&&!document.getElementById('rl159Intro');
function play(){if(active()){if(!started){started=true;poster.src='./assets/cinematic164/kestrel.mp4';}poster.playbackRate=.5;poster.play().catch(()=>{});}else poster.pause();}
window.REDLINE_AUTH_HANGAR161=()=>({ready:true,settled:true,mesh:'Exact Kestrel flight mesh',environment:'hangar-161',motion:poster.paused?'poster':'turntable',rendererReused:false,mode:'compressed-video',time:poster.currentTime});
function sync(){const want=!!document.getElementById('fleet162');if(want!==inHangar){inHangar=want;if(want){poster.pause();poster.id='aircraft164Poster';poster.hidden=true;if(!canvas){canvas=document.createElement('canvas');canvas.id='aircraft';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Interactive aircraft hangar');hero.insertBefore(canvas,poster.nextSibling);loading=window.REDLINE_ASSETS163.script('./kestrel159.js').catch(()=>{canvas.remove();canvas=null;loading=null;poster.id='aircraft';poster.hidden=false;});}else{canvas.id='aircraft';canvas.hidden=false;}}else{if(canvas){canvas.id='aircraft164Interactive';canvas.hidden=true;}poster.id='aircraft';poster.hidden=false;}}play();}
const observer=new MutationObserver(sync);observer.observe(document.getElementById('view'),{childList:true,subtree:true});
if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;play()},{threshold:.03});io.observe(hero);addEventListener('pagehide',()=>io.disconnect(),{once:true});}
document.addEventListener('visibilitychange',play);reduce.addEventListener?.('change',play);window.addEventListener('redline:intro-finished',play);addEventListener('pagehide',()=>{observer.disconnect();poster.pause();},{once:true});sync();
})();