'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,'V293 game entry anchor: '+a.slice(0,125));return s.replace(a,()=>b);};
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);let e=read(old);
 const edit=(a,b)=>{e=patch(e,a,b);};
 const route=fs.readFileSync(path.join(__dirname,'entry293-router.js'),'utf8');new vm.Script(route);
 html=patch(html,'<script src="./session159.js"></script>','<script>'+route+'</script><script src="./session159.js"></script>');
 html=patch(html,`href="./" onclick="sessionStorage.removeItem('redline_v27_launch_after_world_swap');sessionStorage.removeItem('redline_s4_pending');sessionStorage.setItem('redline159.internal','1')">Cancel and return</a>`,
 `href="./game?menu=1&amp;tab=play" onclick="if(window.REDLINE_ENTRY293)window.REDLINE_ENTRY293.cancel(event)">Cancel and return</a>`);
 edit("const target=({play:'course',hangar:'solo',career:'career',records:'records',daily:'daily',ranked:'ranked',casual:'casual'})[q.get('tab')]||storedTarget;",
 "const target=window.REDLINE_ENTRY293?.publicPlay?'course':(({play:'course',hangar:'solo',career:'career',records:'records',daily:'daily',ranked:'ranked',casual:'casual'})[q.get('tab')]||storedTarget);");
 edit("].includes(target)?target:session.guest?'course':'landing');", "].includes(target)?target:'course');");
 edit("window.REDLINE_BOOT_PHASE='session-check';const verified=await window.REDLINE_SESSION159.ready;",
 `window.REDLINE_BOOT_PHASE='session-check';
  const session293=window.REDLINE_SESSION159,publicPlay293=window.REDLINE_ENTRY293?.publicPlay;
  let verified=await session293.ready;
  // Same local guest access as the title's Play button. Never impersonate a
  // signed-in pilot or grant public entry to an invite/account/Ranked link.
  if(publicPlay293&&!verified.authenticated&&!verified.guest&&['signedout','unavailable'].includes(verified.status)){
   session293.guest();verified=session293.snapshot();
  }`);
 edit("(verified.authenticated||verified.guest)&&new URLSearchParams(location.search).get('menu')==='1'&&!sessionStorage.getItem('redline_v27_launch_after_world_swap')",
 "(verified.authenticated||verified.guest)&&(publicPlay293||new URLSearchParams(location.search).get('menu')==='1')&&!sessionStorage.getItem('redline_v27_launch_after_world_swap')");
 // The flight-only preference preload is redundant in Play setup: choosing a
 // craft still preloads it, and race launch waits for the actual flight model.
 edit("setTimeout(()=>{if(window.redlineUI?.config?.model==='blade')loadBladeFlightArt().catch(()=>{});if(window.redlineUI?.config?.model==='copper')",
 "setTimeout(()=>{if(window.REDLINE_ENTRY293?.publicPlay||window.REDLINE_MENU166)return;if(window.redlineUI?.config?.model==='blade')loadBladeFlightArt().catch(()=>{});if(window.redlineUI?.config?.model==='copper')");
 const title=read('index.html');
 write('index.html',patch(title,'href="./game.html?menu=1">Open Race Setup','href="./game?menu=1&amp;tab=play">Open Race Setup'));
 new vm.Script(e);const n='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 write(n,e);write('game.html',html.replace(old,n));fs.unlinkSync(path.join(out,old));
};
