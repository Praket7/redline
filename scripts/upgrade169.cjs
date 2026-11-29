'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 function rep(s,a,b,n=1){assert.equal(s.split(a).length-1,n,'v169 '+a.slice(0,110));return s.split(a).join(b)}
 if(!fs.existsSync(path.join(out,'intro168.js')))return;
 let index=read('index.html'),html=read('game.html');const m=html.match(/<script src="\.\/(assets\/engine163\/[a-f0-9]+\.js)"><\/script>/);assert(m);let engine=read(m[1]);
 // Original templates and pure product-state modules are shared with the real racing engine.
 const product=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].filter(x=>x[1].includes('REDLINE v25 Flight Passport'));
 assert.equal(product.length,1);
 function between(source,a,b){const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,'Missing original module '+a);return source.slice(i,j);}
 const stage=between(engine,'/* REDLINE Stage 4 / offline-first product systems.','// v52: Initialize FPS telemetry');
 const controls=between(engine,'const v111Course=','  const title=');
 const landing=between(engine,'function r157DailyCourse(){',' function meter(name,n)');
 const names=between(engine,'function redlineAirframeLabel(','const REDLINE_S4_MATERIALS=');
 // Externalize the original course previews, retaining local capture overrides.
 const artMatch=html.match(/window\.RL137_ART=(\{[\s\S]*?\});window\.RL137_ART_GET=/);assert(artMatch);
 const original=JSON.parse(artMatch[1]),art={};fs.mkdirSync(path.join(out,'assets/home169'),{recursive:true});
 for(const [id,value] of Object.entries(original)){
  if(!value)continue;
  const a=value.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/);if(!a){assert(typeof value==='string'&&!value.startsWith('javascript:'));art[id]=value;continue;}
  const bytes=Buffer.from(a[2],'base64'),file=id+'-'+crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12)+'.'+(a[1]==='jpeg'?'jpg':a[1]);fs.writeFileSync(path.join(out,'assets/home169',file),bytes);art[id]='assets/home169/'+file;
 }
 art.frost='assets/frost/preview.webp';
 html=html.replace(artMatch[0],'window.RL137_ART='+JSON.stringify(art)+';window.RL137_ART_GET=');
 const artCode='window.RL137_ART='+JSON.stringify(art)+';window.RL137_ART_GET=id=>{if(id==="frost")return window.RL137_ART.frost;try{const x=localStorage.getItem("redline_map_capture_v137_"+id);if(x&&/^data:image\\/(webp|jpeg);base64,/.test(x))return x}catch{}return window.RL137_ART[id]||"";};';
 const dashboard=product[0][1]+'\n'+stage+'\n'+artCode+'\n'+
 '(function(){"use strict";const REDLINE_PRODUCT=window.REDLINE_PRODUCT,REDLINE_S4=window.REDLINE_S4;let config={},current="landing";const esc=s=>String(s??"").replace(/[&<>"\\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\x22":"&quot;","\\x27":"&#39;"})[c]);const v111Art=id=>window.RL137_ART_GET(id);\n'+names+'\n'+controls+'\n'+landing+'\n'+fs.readFileSync(path.join(__dirname,'home169.js'),'utf8')+'\n})();';
 new vm.Script(dashboard,{filename:'home169.js'});write('home169.js',dashboard);
 // Original stylesheet cascade, not a recreated dashboard theme.
 const styles=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|<link rel="stylesheet" href="\.\/(design157\.css|flight158\.css)">/g)].map(x=>x[1]??read(x[2])).join('\n');
 write('home169.css',styles+'\nbody.rl169-home{background:#0c0e13!important}body.rl169-home #shell{display:none!important}body.rl169-home #rlShell{display:block!important}body.rl169-home #rlScreens{display:block!important}body:not(.rl169-home) #rlShell{display:none!important}#rlScreens .r169-opening{position:fixed;bottom:16px;right:16px;background:#12161f;color:#fff;border:1px solid #6d737f;padding:12px 20px;z-index:1000;box-shadow:0 4px 24px #0008}\n');
 index=rep(index,'<script defer src="./shell159.js"></script>','<link id="rl169HomeStyle" rel="stylesheet" href="./home169.css" media="not all"><script defer src="./home169.js"></script><script defer src="./shell159.js"></script>');
 index=rep(index,'</body>','<div id="rlShell" hidden><div id="rlScreens" role="region" aria-label="REDLINE game menus"></div></div></body>');
 // Do not skip validation on the lightweight landing page: only authenticated users see it.
 index=rep(index,'window.REDLINE_ENTRY168_BOOT={candidate,destination,internal,fallback,','window.REDLINE_ENTRY168_BOOT={candidate:false,destination:null,internal,fallback,');
 let shell=read('shell159.js');
 shell=rep(shell,"function render(){const s=S.snapshot();serial++;","function render(){const s=S.snapshot();serial++;if(!s.authenticated)window.REDLINE_HOME169?.hide();if(s.authenticated&&!q.has('room')&&!q.has('rankings')&&!q.has('ghost')&&!['hangar','career','records','daily'].includes(q.get('tab'))){window.REDLINE_HOME169.show();return;}");
 new vm.Script(shell,{filename:'shell159.js'});write('shell159.js',shell);
 let intro=read('intro168.js');
 intro=rep(intro,"else ready=!!a&&a.status!=='checking'&&!a.authenticated&&!a.guest&&!!document.querySelector('#view h2');","else if(a?.authenticated&&window.REDLINE_HOME169?.ready()){ready=true;s.destination='dashboard';}else ready=!!a&&a.status!=='checking'&&!a.authenticated&&!a.guest&&!!document.querySelector('#view h2');");
 intro=rep(intro,"document.getElementById(game?'rlScreens':'shell')?.setAttribute('inert','');","document.getElementById(game||s.destination==='dashboard'?'rlScreens':'shell')?.setAttribute('inert','');");
 intro=rep(intro,"let t=Math.min(1,Math.max(0,(now-begin)/1500));if(progress<.2&&t>=.2)t=.2;progress=t;","let t=Math.min(1,Math.max(0,(now-begin)/1500));t=Math.min(t,progress+.18);progress=t;");
 // On the lightweight page, animate the actual destination's clip-path via the browser animation engine.
 // Black backdrop remains in place behind the revealed page; the decorative ring is transform-only.
 const revealAnchor="const begin=performance.now(),max=Math.hypot(innerWidth/2,innerHeight/2)+80;ring.style.width=ring.style.height=(max*2)+'px';let progress=0;";
 intro=rep(intro,revealAnchor,revealAnchor+"if(!game&&s.destination==='dashboard'){const page=document.getElementById('rlShell');if(page?.animate){overlay.classList.add('rl169-clip');page.style.zIndex='2147483646';page.style.background='#0c0e13';veil.style.opacity='0';const a=page.animate([{clipPath:'circle(0px at 50% 50%)'},{clipPath:'circle('+max+'px at 50% 50%)'}],{duration:1500,easing:'cubic-bezier(.38,.08,.25,1)',fill:'both'});ring.animate([{transform:'translate(-50%,-50%) scale(.001)',opacity:0},{opacity:1,offset:.13},{opacity:.9,offset:.75},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],{duration:1500,easing:'cubic-bezier(.38,.08,.25,1)',fill:'both'});const cleanPage=()=>{page.style.zIndex='';page.style.background='';a.cancel();};const end=()=>{if(finished)return;s.portalFrames=Math.max(s.portalFrames,1);cleanPage();finish('complete');};window.addEventListener('redline:intro-finished',cleanPage,{once:true});function sample(){if(finished)return;s.portalRadius=Math.min(.999,Number(a.currentTime||0)/1500);s.portalFrames++;raf=requestAnimationFrame(sample);}raf=requestAnimationFrame(sample);a.finished.then(end).catch(()=>{});portalTimer=setTimeout(end,2200);return;}}");
 new vm.Script(intro,{filename:'intro168.js'});write('intro168.js',intro);
 let css=read('intro167.css');css+='\nhtml:has(.rl169-clip) body{background:#020305!important}#rl159Intro.rl169-clip{isolation:auto!important}#rl159Intro.rl169-clip .rl167-ring{box-shadow:0 0 16px #ff312d,inset 0 0 12px #ff312d}\n';write('intro167.css',css);
 // A stale room must never force world construction on a menu visit.
 engine=rep(engine,"&&new URLSearchParams(location.search).get('menu')==='1'&&!sessionStorage.getItem('redline_v37_session')","&&new URLSearchParams(location.search).get('menu')==='1'");
 engine=rep(engine,"REDLINE_ONLINE.resume().then(()=>{","(window.REDLINE_MENU166?Promise.resolve():REDLINE_ONLINE.resume()).then(()=>{");
 engine=engine.replaceAll('v168-reliable-entry-candidate','v169-instant-dashboard-candidate');const file='assets/engine163/'+crypto.createHash('sha256').update(engine).digest('hex').slice(0,24)+'.js';new vm.Script(engine,{filename:file});write(file,engine);if(file!==m[1])fs.unlinkSync(path.join(out,m[1]));html=html.replace(m[1],file).replaceAll('v168-reliable-entry-candidate','v169-instant-dashboard-candidate');write('game.html',html);write('index.html',index);
 console.log('V169_ORIGINAL_HOME_PASS',JSON.stringify({dashboardBytes:Buffer.byteLength(dashboard),styleBytes:Buffer.byteLength(styles),raceHTML:Buffer.byteLength(html)}));
};