'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const edit=(s,a,b)=>{assert.equal(s.split(a).length,2,'V287 continuity anchor: '+a.slice(0,150));return s.replace(a,()=>b);};

// Resolve the destination before publishing a view. In particular, restoring
// a room has an asynchronous authority handshake, not an Online menu phase.
function r287Ready(){
 if(!window.REDLINE_SESSION159?.snapshot().authenticated&&!window.REDLINE_SESSION159?.snapshot().guest){
  if(!window.rl159ReadyPending){
   window.rl159ReadyPending=true;
   window.REDLINE_SESSION159.ready.then(s=>{if(s.authenticated||s.guest)readyUp();else window.REDLINE_ENTRY168.returnAuth(s.status==='signedout'?'signedout':'unavailable');});
  }
  return;
 }
 r224ScopeCareer();
 ready=true;
 if(location.hash.includes('access_token=')){try{historyReplace277(new URL(location.pathname+location.search,location.href));}catch{}}
 function take(key){const v=sessionStorage.getItem(key);sessionStorage.removeItem(key);return v;}
 try{const g=JSON.parse(sessionStorage.getItem('redline_v128_shared_ghost')||'null');if(REDLINE_ONLINE.validSharedGhost(g))window.REDLINE_SHARED_GHOST=g;}catch{}
 applySettings();mode='ready';document.body.classList.add('rl-menu');
 const q=new URLSearchParams(location.search),storedTarget=take('redline159.target');
 const target=({play:'course',hangar:'solo',career:'career',records:'records',daily:'daily',ranked:'ranked',casual:'casual'})[q.get('tab')]||storedTarget;
 const swap=take('redline_v128_online_after_swap')==='1',oldSwap=take('redline_v27_online_after_swap')==='1';
 const pendingReplay=take('redline_stage2_open_replay')==='1';
 const local=take('redline_v27_launch_after_world_swap')==='1';
 const pending=local?take('redline_s4_pending'):null;
 const online=swap||oldSwap||q.has('room')||q.has('rankings')||q.has('ghost');
 const session=window.REDLINE_SESSION159.snapshot();
 const onlineDestination=target==='ranked'&&session.authenticated?'ranked':'multiplayer';
 const stored=sessionStorage.getItem('redline_v37_session');
 let room=null;
 try{const v=JSON.parse(stored||'null');if(v?.code&&v?.id&&v?.secret)room=v;}catch{}
 if(!online&&pendingReplay){
  show('course');REDLINE_S2.open();
  return;
 }
 if(!online&&r277BootQuick&&!local&&!REDLINE_ONLINE.active){launch();return;}
 if(!window.REDLINE_MENU166&&room&&!REDLINE_ONLINE.active){
  // Do not mount a placeholder, including while the authority is still
  // connecting. Actual lobby/race/results commits release the same curtain.
  show('loading');
  const progress=document.getElementById('rl161BootProgress');
  if(progress)progress.textContent='Reconnecting to your race room…';
  const opening=rl159LoadGeneration;
  const settled=()=>{
   if(current!=='loading'||rl159LoadGeneration!==opening||window.REDLINE_NAVIGATING166)return;
   show(REDLINE_ONLINE.active?'lobby':onlineDestination);
  };
  REDLINE_ONLINE.resume().then(settled,settled);
  return;
 }
 if(online){show(onlineDestination);return;}
 if(local&&!REDLINE_ONLINE.isRacing){
  let selection=null;try{selection=JSON.parse(pending||'null');}catch{}
  REDLINE_S4.restore(selection);
  if(REDLINE_S4.selection()?.mode==='daily')REDLINE_S2.setGhost('off');
  launch();return;
 }
 show(['landing','solo','course','daily','academy','settings','records','career','passport','multiplayer','ranked','casual'].includes(target)?target:session.guest?'course':'landing');
}

module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 // An explicit game URL or refresh stays in the game. Only a real portal
 // continuation plays the cross-document clip; the title owns new intros.
 h=edit(h,`const q=new URLSearchParams(location.search),flags=['redline159.internal','redline_v27_launch_after_world_swap','redline_v27_online_after_swap','redline_v128_online_after_swap','redline_stage2_open_replay'],internal=flags.some(k=>sessionStorage.getItem(k)==='1'),continuation=q.get('entry')==='portal';window.REDLINE_ENTRY168_BOOT={internal,continuation,cleanQuery:continuation};if(continuation){document.documentElement.classList.add('rl167-starting');return;}if(internal||matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.classList.add('rl167-routing');const u=new URL('./',location.href);for(const k of ['room','rankings','ghost'])if(q.has(k))u.searchParams.set(k,q.get(k));location.replace(u.href);`,
  `const continuation=new URLSearchParams(location.search).get('entry')==='portal';window.REDLINE_ENTRY168_BOOT={internal:!continuation,continuation,cleanQuery:continuation};if(continuation)document.documentElement.classList.add('rl167-starting');`);

 h=edit(h,"window.REDLINE_SESSION159.subscribe(s=>{if(s.status==='signedout'&&window.redlineUI?.ready)location.replace('./'+location.search);});",
  "window.REDLINE_SESSION159.subscribe(s=>{if(s.status==='signedout'&&window.redlineUI?.ready&&!window.REDLINE_EXPLICIT_SIGNOUT287){if(window.REDLINE_ENTRY168)window.REDLINE_ENTRY168.returnAuth('signedout');else location.replace('./account.html');}});");
 let s=read(old);
 const start=s.indexOf(' function readyUp(){'),end=s.indexOf(" function init(){$('rlRaceShade')",start);
 assert(start>=0&&end>start);
 s=s.slice(0,start)+' '+r287Ready.toString().replace('function r287Ready(', 'function readyUp(')+'\n'+s.slice(end);
 // One committed world handoff. Do not let older async work repaint a fallback
 // menu in the document that is being replaced.
 s=edit(s,"window.REDLINE_ROOM174={phase:'world-handoff',course:c};location.replace(next.href);",
  "window.REDLINE_ROOM174={phase:'world-handoff',course:c};r280Handoff.begin();window.REDLINE_NAVIGATING166=true;location.replace(next.href);");
 s=edit(s,'next.searchParams.delete(\'menu\');location.replace(next.href);}function v115Paint',
  "next.searchParams.delete('menu');r280Handoff.begin();location.replace(next.href);}function v115Paint");
 s=edit(s,"mode='count';cd=3.2;raceT=0;lapT=0;\n   redlineUI.show('race');",
  "mode='count';cd=3.2;raceT=0;lapT=0;\n   redlineUI.beginSharedRacePresentation();redlineUI.show('race');");
 s=edit(s," return {init,config,prepareQuick277,rankThumb:",
  " return {init,config,prepareQuick277,beginSharedRacePresentation:()=>{r280Handoff.begin();r277Start.begin(persistent);},rankThumb:");
 s=edit(s,"if(el.dataset.op==='signout166'){if(el.disabled)return;if(window.REDLINE_SESSION159.snapshot().guest)",
  "if(el.dataset.op==='signout166'){if(el.disabled)return;window.REDLINE_EXPLICIT_SIGNOUT287=true;if(window.REDLINE_SESSION159.snapshot().guest)");
 s=edit(s,"sessionStorage.removeItem('redline159.target');sessionStorage.setItem('redline159.internal','1');location.replace('./');});return;}",
  "sessionStorage.removeItem('redline159.target');sessionStorage.setItem('redline159.internal','1');sessionStorage.setItem('redline276.homeReturn','1');location.replace('./');});return;}");
 // Begin replay on its first drawn frame rather than exposing the stale race
 // canvas while the replay controls already claim the screen.
 s=edit(s,"syncReplay();});syncReplay();return true;}\n function close(){if(!playback)",
  "syncReplay();});try{if(!render(0)||Rn.getContext().isContextLost()){close();return false;}}catch(err){close();console.warn('Replay first frame unavailable',err);return false;}syncReplay();return true;}\n function close(){if(!playback)");
 // Restoring an account must not send a pilot through the title intro again.
 let entry=read('intro168.js');
 entry=edit(entry,"location.pathname.endsWith('/game.html')",String.raw`/(?:^|\/)game(?:\.html)?\/?$/.test(location.pathname)`);
 entry=edit(entry,"const u=new URL('./',location.href);const q=new URLSearchParams(location.search);if(q.has('room'))u.searchParams.set('room',q.get('room'));u.searchParams.set('entry','auth');u.searchParams.set('reason',reason==='signedout'?'signedout':'unavailable');carryTo(u.href,!finished&&!requestedSkip&&!skip);",
 "const u=new URL('./account.html',location.href);const q=new URLSearchParams(location.search);for(const k of ['room','rankings','ghost','tab'])if(q.has(k))u.searchParams.set(k,q.get(k));let requested=null;try{requested=sessionStorage.getItem('redline159.target');}catch{}if(['ranked','career','passport','course','solo','casual','multiplayer'].includes(requested))u.searchParams.set('target',requested);u.searchParams.set('reason',reason==='signedout'?'signedout':'unavailable');carryTo(u.href,false);");
 write('intro168.js',entry);
 let shell=read('shell159.js');
 shell=edit(shell,'location.replace("./game.html?menu=1");return;',"const next=new URL('./game.html?menu=1',location.href);for(const k of ['room','rankings','ghost','tab'])if(q.has(k))next.searchParams.set(k,q.get(k));location.replace(next.href);return;");
 shell=edit(shell,"if(q.has('room'))next.searchParams.set('room',q.get('room'));next.searchParams.set('menu','1');","for(const k of ['room','rankings','ghost','tab'])if(q.has(k))next.searchParams.set(k,q.get(k));next.searchParams.set('menu','1');");
 write('shell159.js',shell);
 // Keep the game intro cache key content-addressed; account still keeps its
 // existing CTA and OAuth callback paths.
 const nextIntro='./intro168.js?v='+hash(entry).slice(0,12);
 for(const n of ['index.html','account.html']){
  let page=read(n);const oldIntro=page.match(/\.\/intro168\.js(?:\?v=[\w-]+)?/)?.[0];
  if(oldIntro)page=edit(page,oldIntro,nextIntro);
  const oldShell=page.match(/\.\/shell159\.js(?:\?v=[\w-]+)?/)?.[0];
  if(oldShell)page=edit(page,oldShell,'./shell159.js?v='+hash(shell).slice(0,12));
  write(n,page);
 }
 const gameIntro=h.match(/\.\/intro168\.js(?:\?v=[\w-]+)?/)?.[0];if(gameIntro)h=edit(h,gameIntro,nextIntro);
 const next='assets/engine163/'+hash(s).slice(0,24)+'.js';
 new vm.Script(s,{filename:next});write(next,s);write('game.html',edit(h,old,next));fs.unlinkSync(path.join(out,old));
};
