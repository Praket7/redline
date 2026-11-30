'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 const t=JSON.parse(fs.readFileSync(path.join(__dirname,'ui172-templates.json'),'utf8'));
 function rep(s,a,b){assert.equal(s.split(a).length-1,1,'v172 '+a.slice(0,120));return s.replace(a,()=>b)}
 function span(s,a,b,v){const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,'v172 span '+a);return s.slice(0,i)+v+'\n '+s.slice(j)}
 let html=read('game.html'),m=html.match(/<script src="\.\/(assets\/engine163\/[a-f0-9]+\.js)"><\/script>/);assert(m);let s=read(m[1]),home=read('home169.js');
 function common(x){x=span(x,'const head=()=>','const title=',t.nav);return x;}
 // The lightweight home extraction ends at the title anchor, so replace header separately.
 s=common(s);home=span(home,'const head=()=>','function r157DailyCourse',t.nav);
 s=span(s,'function renderLanding(){','function meter(',t.landing);
 home=span(home,'function renderLanding(){','// Runtime appended',t.landing);
 s=span(s,'function renderCourses(){','function settingRow(',t.courses);
 const prep=fs.readFileSync(path.join(__dirname,'ui172-launch.js'),'utf8');
 s=rep(s,'function onClick(e){',prep+'\n function onClick(e){');
 s=rep(s,"if(el.dataset.op==='signout166'){","if(el.dataset.u172Mode){const k=el.dataset.u172Mode;localStorage.setItem('redline172.mode',k);if(config.bots>0)localStorage.setItem('redline172.rivals',String(config.bots));config.bots=['race','combat'].includes(k)?Math.max(1,Number(localStorage.getItem('redline172.rivals'))||config.bots||3):0;REDLINE_S4.clear();if(k!=='trial')REDLINE_S2.setGhost('off');save();show('course');return;}if(el.dataset.op==='daily-race172'){prepare172('daily');launch();return;}if(el.dataset.op==='launch'&&current==='course'){prepare172();launch();return;}if(el.dataset.op==='test-flight172'){REDLINE_S4.restore({kind:'mode',mode:'free',bots:0,course:config.course});config.bots=0;save();launch();return;}if(el.dataset.op==='signout166'){");
 s=rep(s,"REDLINE_S4.clear();launch();return;}\n  if(el.dataset.p123Control)","prepare172();launch();return;}\n  if(el.dataset.p123Control)");
 s=rep(s,"function onChange(e){","function onChange(e){if(e.target.id==='u172Aircraft'){const id=e.target.value;if(Object.hasOwn(REDLINE_AIRFRAMES.all,id)){config.model=id;save();redlineSyncAirframe();updateGarageChoices(false);}return;}");
 s=rep(s,"if(!REDLINE_ONLINE.isRacing&&config.course==='frost'&&REDLINE_S4.selection()?.mode!=='free')REDLINE_S4.clear();","if(!REDLINE_ONLINE.isRacing&&config.course==='frost'&&REDLINE_S4.selection()&&!['free','combat'].includes(REDLINE_S4.selection().mode))REDLINE_S4.clear();");
 // Only standard solo modes use the original results, physics and records paths.
 s=rep(s,"const launchButton=screens.querySelector(","const summary172=screens.querySelector('#u172RaceSummary');if(summary172)summary172.textContent=v111Course().name+' · '+redlineAirframeLabel(config.model);const launchButton=screens.querySelector(");
 // Horizontal fleet selection: retain the exact original model loading and selection.
 s=rep(s,"if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();track.scrollTop+=e.deltaX;}return true;","if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();track.scrollLeft+=e.deltaY;}return true;");
 s=rep(s,"const top=track.scrollTop+target.getBoundingClientRect().top-track.getBoundingClientRect().top-(track.clientHeight-target.clientHeight)/2;","const left=track.scrollLeft+target.getBoundingClientRect().left-track.getBoundingClientRect().left-(track.clientWidth-target.clientWidth)/2;");
 s=rep(s,"if(track.scrollHeight>track.clientHeight+2)track.scrollTo({top,","if(track.scrollWidth>track.clientWidth+2)track.scrollTo({left,");
 s=rep(s,"Scroll or use arrow keys to browse. Click an aircraft, then choose your circuit.","Swipe or use arrow keys. Selecting an aircraft equips it for your next race.");
 s=rep(s,'<details class="v111-personal"><summary>PILOT & TRAIL SETTINGS</summary>\${REDLINE_PRODUCT.garageModule()}</details>'.replace('\\$','$'),'');
 s=rep(s,'<button class="v111-cta" data-op="course-next"><b>CHOOSE CIRCUIT</b>', '<button class="r157-btn" data-op="test-flight172">Test flight</button><button class="v111-cta" data-op="course-next"><b>Race setup</b>');
 s=s.replace("['TURN @ 120',stats.turnDeg,'°/S'","['HANDLING',stats.turnDeg,'°/S'").replace("['ACCEL',stats.acceleration,'U/S²'","['ACCELERATION',stats.acceleration,'U/S²'").replace("['BOOST TARGET',stats.boostSpeed","['BOOST SPEED',stats.boostSpeed");

 // Hide queue actions unless relevant; never show a false active ranked service.
 s=rep(s,"<button class=\"rl5-small\" data-op=\"net-rank-cancel170\" '+(!signed?'disabled':'')+'>Cancel queue</button><button class=\"rl5-small\" data-op=\"net-rank-rejoin\" '+(!signed?'disabled':'')+'>Resume queue / match</button>","'+(signed&&rank170Busy?'<button class=\"rl5-small\" data-op=\"net-rank-cancel170\">Cancel queue</button>':signed&&rank170Profile?.queue?'<button class=\"rl5-small\" data-op=\"net-rank-rejoin\">Resume queue / match</button><button class=\"rl5-small\" data-op=\"net-rank-cancel170\">Cancel queue</button>':'')+'");
 s=rep(s,"<p role=\"status\" id=\"rank170Status\">","<p class=\"u172-match-state\" role=\"status\" id=\"rank170Status\">");
 // Saved settings are restored on leaving a fixed event, not when retrying it.
 s=rep(s,"function go(target){","function go(target){if(['landing','course','solo','career','multiplayer'].includes(target)&&!REDLINE_ONLINE.isRacing)restoreDaily172(false);");
 home=rep(home,"config=readConfig();","config=readConfig();restoreDaily172(true);");
 // Eliminate the 160 ms course-menu flash on pending direct launch.
 s=rep(s,"setTimeout(()=>{if(!REDLINE_ONLINE.isRacing)launch();},160);","if(!REDLINE_ONLINE.isRacing)launch();");
 // Keep old data-management tools accessible; use the current central account session for sign-out.
 s=s.replace('Race rivals with tactical systems and a hit objective.','Race rivals and land at least one direct hit.').replace('Local skill progression','Career challenge points').replace('Local profile (not ranked)','Local player XP').replace('Flight Passport total','Local race total').replace("rank=best.length?'LOCAL ONLY':'UNRANKED'","rank=best.length?'Local records':'No records yet'").replace('No sessions recorded in this version yet.','Complete your first race to see your results here.');

 // Career links and settings section behavior are shared for all pages.
 s=rep(s,"screens.scrollTop=0;if(screen==='career')","ui172Decorate(screen);screens.scrollTop=0;if(screen==='career')");
 s=rep(s,"if(el.dataset.p123Section){screens.querySelectorAll('[data-p123-section]').forEach(b=>b.classList.toggle('active',b===el));screens.querySelector('#p123-'+el.dataset.p123Section)?.scrollIntoView({behavior:config.reducedMotion?'instant':'smooth',block:'start'});return;}","if(el.dataset.p123Section){ui172Settings(el.dataset.p123Section);return;}");
 s=rep(s,"function show(screen){",fs.readFileSync(path.join(__dirname,'ui172-decorate.js'),'utf8')+'\n function show(screen){');
 // Simplify end-of-race actions without losing the replay or data analysis.
 s=rep(s,"<button class=\"v111-surface\" data-op=\"replay\"><span class=\"v112-action-symbol\">↻</span> RESTART</button>","<button class=\"v111-cta\" data-op=\"replay\"><b>${REDLINE_S4.selection()?.mode==='daily'?'Retry challenge':'Race again'}</b></button>");
 s=rep(s,'<button class="v111-cta" data-op="track-menu"><b>NEXT RACE</b>','<button class="v111-surface" data-op="track-menu"><b>Change setup</b>');
 // Mode-aware overlay styling does not touch native cockpit geometry/instruments.
 s=rep(s,"function frame(dt){s4UpdateHud();","function frame(dt){s4UpdateHud();if(current==='race'){const special=REDLINE_S4.selection()?.mode;document.body.dataset.u172Race=REDLINE_ONLINE.isRacing?'online':special==='free'?'free':special==='combat'?'combat':config.bots===0?'trial':'race';}");
 // Update the root launcher; identical mode preparation and pending spec carry.
 home=rep(home,"function enter(target,{race=false,multiplayer=false}={}){",prep+"\nfunction enter(target,{race=false,multiplayer=false,daily=false}={}){");
 home=rep(home,"if(race){REDLINE_S4.clear();sessionStorage.setItem('redline_v27_launch_after_world_swap','1');sessionStorage.setItem('redline_s4_pending','null');}","if(race){prepare172(daily?'daily':undefined,true);sessionStorage.setItem('redline_v27_launch_after_world_swap','1');sessionStorage.setItem('redline_s4_pending',JSON.stringify(REDLINE_S4.selection()));}");
 home=rep(home,"if(op==='quick157'){enter('course',{race:true});return;}","if(op==='quick157'||op==='daily-race172'){enter('course',{race:true,daily:op==='daily-race172'});return;}");
 // Auth form still owns guest credentials. The guest enters online directly.
 let shell=read('shell159.js');shell=shell.replaceAll('Continue as guest','Play online as guest');

 s=rep(s,'function redlineCenterSelectedModel(smooth=true){',"window.addEventListener('resize',()=>{if(current==='solo')requestAnimationFrame(()=>redlineCenterSelectedModel(false));});\n function redlineCenterSelectedModel(smooth=true){");
 s=rep(s,'<path d="M6 15l6-6 6 6"','<path d="M15 6l-6 6 6 6"');
 s=rep(s,'<path d="M6 9l6 6 6-6"','<path d="M9 6l6 6-6 6"');
 // Fit the real hangar camera to the actual preview viewport, including mobile.
 s=rep(s,"const v115CameraKey=screen+'|'+innerWidth+'|'+innerHeight;","const stage172=screen==='solo'?document.querySelector('.rl-garage .rl-model-stage')?.getBoundingClientRect():null;const v115CameraKey=screen+'|'+innerWidth+'|'+innerHeight+'|'+(stage172?[Math.round(stage172.left),Math.round(stage172.top),Math.round(stage172.width),Math.round(stage172.height),model?.uuid].join('|'):'');");
 s=rep(s,"if(compact){left=w*.05;right=w*.95;}","if(compact&&!stage172){left=w*.05;right=w*.95;}if(stage172&&stage172.width>40){left=stage172.left+12;right=stage172.right-12;}");
 s=rep(s,"const boundedR=Math.min(150,r);","const body172=screen==='solo'&&model?v115WorldBody(model):null;const size172=body172?.getSize(new THREE.Vector3());const center172=body172?.getCenter(new THREE.Vector3());const height172=Math.max(120,(stage172?.height||h)*.78);const fit172=size172?Math.max(22,Math.hypot(size172.x,size172.z)*.66/(tangent*available/h),size172.y*.85/(tangent*height172/h)):r;const boundedR=Math.min(150,screen==='solo'&&stage172?fit172:r);");
 s=rep(s,"if(!compact&&(screen==='landing'||screen==='solo'))camera.setViewOffset(w,h,w*.5-focusX,0,w,h);","if(screen==='solo'&&stage172)camera.setViewOffset(w,h,w*.5-focusX,h*.5-(stage172.top+stage172.height*.48),w,h);else if(!compact&&(screen==='landing'||screen==='solo'))camera.setViewOffset(w,h,w*.5-focusX,0,w,h);");
 s=rep(s,"camera.lookAt(new THREE.Vector3(5,screen==='solo'?7.2:6.0,4));camera.updateMatrixWorld(true);","camera.lookAt(center172||new THREE.Vector3(5,screen==='solo'?7.2:6.0,4));camera.updateMatrixWorld(true);");
 s=s.replace("const personal=screens.querySelector('.v111-personal');","const personal=screens.querySelector('[data-op=\"test-flight172\"]');");
 // The daily race's constraints must survive an engine/map handoff.
 s=rep(s,"if(!REDLINE_ONLINE.isRacing)launch();","if(!REDLINE_ONLINE.isRacing){if(REDLINE_S4.selection()?.mode==='daily'){REDLINE_S2.setGhost('off');}launch();}");


 // Warm the live authority on genuine site entry, without waiting for authentication or the race engine.
 const warm173="(()=>{const url='https://redline-shared-authority.onrender.com/health153',key='redline173.health';let active=null,background=null,last=null,at=0,state='connecting';\nfunction valid(h){return h?.ok===true&&h.protocol===145&&h.version===153&&h.physicsRevision===153&&h.courseRules===153&&h.release>=156&&h.destructibleHazards===true&&h.authenticated===true&&['grand','iron','frost'].every(k=>/^[0-9a-f]{64}$/.test(h.maps?.[k]||''));}\ntry{const c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.at<30000&&Date.now()>=c.at&&valid(c.health)){last=c.health;at=c.at;state='ready';}}catch{}\nfunction paint(){document.querySelectorAll('[data-rl173-server]').forEach(el=>{el.dataset.state=state;el.textContent=state==='ready'?'Online ready':state==='unavailable'?'Online unavailable':'Connecting…';});}\nfunction set(v){state=v;paint();}\nfunction probe(){if(last&&Date.now()-at<30000)return Promise.resolve(last);if(active)return active;set('connecting');active=(async()=>{try{const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(40000)});if(!r.ok)return null;const h=await r.json();if(!valid(h))return null;last=h;at=Date.now();try{sessionStorage.setItem(key,JSON.stringify({at,health:h}));}catch{}set('ready');return h;}catch{return null;}finally{active=null;}})();return active;}\nfunction start(){if(background)return background;if(last&&Date.now()-at<30000){paint();return Promise.resolve(last);}background=(async()=>{const end=Date.now()+110000;while(Date.now()<end){const h=await probe();if(h)return h;await new Promise(r=>setTimeout(r,2500));}set('unavailable');return null;})().finally(()=>{background=null;});return background;}\nwindow.REDLINE_WARM173={probe,start,paint,snapshot:()=>({state,at})};document.addEventListener('DOMContentLoaded',paint,{once:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-at>600000)start();});start();})();";
 new vm.Script(warm173,{filename:'warm173.js'});
 const warmHead173='<head><link rel="preconnect" href="https://redline-shared-authority.onrender.com"><script>'+warm173+'</script>';
 write('index.html',rep(read('index.html'),'<head>',warmHead173));
 html=rep(html,'<head>',warmHead173);
 home=rep(home,"screens.innerHTML=head()+renderLanding();","screens.innerHTML=head()+renderLanding();window.REDLINE_WARM173?.paint();");
 s=rep(s,"ui172Decorate(screen);screens.scrollTop=0;","ui172Decorate(screen);window.REDLINE_WARM173?.paint();screens.scrollTop=0;");
 s=rep(s,"const r=await fetch(endpoint,{cache:'no-store',signal:controller.signal});\n         if(r.ok){const h=await r.json();","const prewarm=endpoint.href==='https://redline-shared-authority.onrender.com/health153'&&window.REDLINE_WARM173;const h=prewarm?await prewarm.probe():await fetch(endpoint,{cache:'no-store',signal:controller.signal}).then(r=>r.ok?r.json():null);\n         if(h){");
 s=rep(s,"Waking the shared race server. Free hosting may take up to 60–110 seconds; please keep this tab open.","Connecting to race server…");
 s=rep(s,"<div class=\"rl-overline\">REDLINE / MULTIPLAYER</div><h1 class=\"rl-section-title\">RACE <em>TOGETHER.</em></h1><p class=\"rl-section-desc\">Challenge other pilots, or create a private party and fly with friends.</p>","<div class=\"u173-online-heading\"><h1 class=\"rl-section-title\">Online</h1><span class=\"u173-server\" data-rl173-server role=\"status\">Connecting…</span></div>");
 // Browse the online menu without initializing race geometry. Build the correct world on actual room entry.
 home=rep(home,"if(!race&&!multiplayer)u.searchParams.set('menu','1');","if(!race)u.searchParams.set('menu','1');");
 shell=rep(shell,"if(!guest&&target!=='multiplayer'&&!sessionStorage.getItem('redline_v37_session'))next.searchParams.set('menu','1');","next.searchParams.set('menu','1');");
 s=rep(s,"if(target==='multiplayer'&&window.REDLINE_MENU166){REDLINE_NAV166('multiplayer');return;}","");
 s=rep(s,"if(verified.authenticated&&new URLSearchParams(location.search).get('menu')==='1'","if((verified.authenticated||verified.guest)&&new URLSearchParams(location.search).get('menu')==='1'");
 s=rep(s,"if(REDLINE_WORLD===c)return true;redlineUI.config.course=c;","if(!window.REDLINE_MENU166&&REDLINE_WORLD===c)return true;redlineUI.config.course=c;");
 s=rep(s,"sessionStorage.setItem('redline_v128_online_after_swap','1');location.reload();return false;}\n function selectJoinedModel","sessionStorage.setItem('redline_v128_online_after_swap','1');const next=new URL(location.href);next.searchParams.delete('menu');location.replace(next.href);return false;}\n function selectJoinedModel");

 // Ensure the returning-player portal paints intermediate aperture frames even on a slow scheduler.
 let intro173=read('intro168.js');const portalStart173=intro173.indexOf("if(!game&&s.destination==='dashboard'){const page="),portalEnd173=intro173.indexOf("function paint(t){",portalStart173);
 assert(portalStart173>=0&&portalEnd173>portalStart173,'v173 portal anchor');
 intro173=intro173.slice(0,portalStart173)+"if(!game&&s.destination==='dashboard'){const page=document.getElementById('rlShell');if(page){overlay.classList.add('rl169-clip');page.style.zIndex='2147483646';page.style.background='#0c0e13';page.style.clipPath='circle(0px at 50% 50%)';veil.style.opacity='0';let t=0;const cleanPage=()=>{page.style.zIndex='';page.style.background='';page.style.clipPath='';};window.addEventListener('redline:intro-finished',cleanPage,{once:true});const tick=now=>{if(finished)return;t=Math.min(t+.16,Math.max(t,Math.min(1,(now-begin)/1500)));const p=t*t*(3-2*t);s.portalRadius=p;s.portalFrames++;page.style.clipPath='circle('+(p*max)+'px at 50% 50%)';ring.style.transform='translate(-50%,-50%) scale('+Math.max(.001,p)+')';ring.style.opacity=String(Math.min(1,t*8)*Math.min(1,(1-t)*5));if(t<1)raf=requestAnimationFrame(tick);else raf=requestAnimationFrame(()=>finish('complete'));};raf=requestAnimationFrame(tick);portalTimer=setTimeout(()=>finish('complete'),3500);return;}}\n"+intro173.slice(portalEnd173);
 new vm.Script(intro173,{filename:'intro168.js'});write('intro168.js',intro173);

 // Streamline sign-up without pretending that a server-issued session has been created.
 shell=shell.replace('Your verified profile and online career travel with you.','Save your progress and race online.').replace('Email verification or localhost link problem?','Help with an older account').replace('If you already clicked the confirmation email, return here and sign in. Otherwise copy the original verification link from your email and paste it below. It is sent only to Supabase for verification.','For older accounts, use your original confirmation link.').replace('If your email is new and unconfirmed, check your inbox and spam for the confirmation link. If you already verified your email, select Sign in. If the link fails, use the verification help below.','The server still requires confirmation. Sign in after confirming, or play as guest.').replace('Guest access: public and private multiplayer only.','Casual and private races.').replace('We could not verify your saved account session. Your race history has not been erased.','Could not connect. Your progress is saved.');
 s=s.replaceAll('Verify your email and sign in to compete.','Sign in to compete.').replaceAll('Both pilots must finish for rating to change. Incomplete matches are not rated.','Both pilots must finish for RP.').replaceAll('Verified 1v1 · Grand Gorge · 3 laps · Identical Kestrels · No AI.','1v1 · Grand Gorge · Kestrel · 3 laps').replace('Live head-to-head combat on the same circuit. Private races do not affect rating.','No rating changes.').replace('Guest access: join casual or private races. Sign in to earn competitive rating and verified progress.','Guests: casual and private races.').replace('Choose a race type. Your callsign is shared with other pilots.','').replace('Pilot network, account and advanced online tools','More online options');


 // v174: make room entry a deliberate, one-shot transition rather than an implicit reload.
 s=rep(s,"sessionStorage.setItem('redline_v128_online_after_swap','1');const next=new URL(location.href);next.searchParams.delete('menu');location.replace(next.href);return false;}","sessionStorage.setItem('redline_v128_online_after_swap','1');sessionStorage.setItem('redline159.internal','1');sessionStorage.setItem('redline159.target','multiplayer');persist();const next=new window.URL(location.href);next.searchParams.delete('menu');next.searchParams.delete('entry');window.REDLINE_ROOM174={phase:'world-handoff',course:c};location.replace(next.href);return false;}");
 s=rep(s,"cred=saved;if(ranked170()){redlineUI.config.model='kestrel';redlineUI.config.handlingMode='sport';redlineSyncAirframe();}resuming=true;","cred=saved;resuming=true;window.REDLINE_ROOM174={phase:'restoring',ranked:!!saved.ranked170};");
 s=rep(s,"try{const t=Date.now(),data=await rpc('redline_sync_room_v130',secrets());networkSync(data);room=data.room;if(!ensureRoomWorld(room))return;","try{if(ranked170()){redlineUI.config.model='kestrel';redlineUI.config.handlingMode='sport';redlineUI.config.beginnerAssist=false;redlineUI.config.aimAssist=false;redlineSyncAirframe();}const t=Date.now(),data=await rpc('redline_sync_room_v130',secrets());if(!networkSync(data))throw Error('Room metadata mismatch');room=data.room;if(!ensureRoomWorld(room))return;window.REDLINE_ROOM174.phase='connecting';");
 s=rep(s,"redlineUI.go('lobby');if(sessionStorage.getItem('redline_v137_select_model')==='1')","redlineUI.go('lobby');setStatus(ranked170()?'RANKED LOBBY':'LOBBY');startPolling();sessionStorage.removeItem('redline_v128_online_after_swap');window.REDLINE_ROOM174.phase='lobby';if(sessionStorage.getItem('redline_v137_select_model')==='1')");
 s=rep(s,"catch(e){cred=null;room=null;rankInfo=null;rankKnown=false;showError('Room reconnect failed. Open Multiplayer and retry: '+e.message);}","catch(e){cred=null;room=null;rankInfo=null;rankKnown=false;window.REDLINE_ROOM174={phase:'failed',error:String(e.message||e).slice(0,250)};redlineUI.go('multiplayer');setStatus('RECONNECT FAILED','Room reconnect failed. Retry from Online.');showError('Room reconnect failed: '+e.message);}");
 s=rep(s,"(window.REDLINE_MENU166?Promise.resolve():REDLINE_ONLINE.resume()).then(()=>{","(window.REDLINE_MENU166?Promise.resolve():REDLINE_ONLINE.resume()).then(()=>{");
 // Never replay the cinematic on a room handoff, and never flash the home screen.
 s=rep(s,"const target159=sessionStorage.getItem('redline159.target');","const target159=sessionStorage.getItem('redline_v128_online_after_swap')==='1'?'multiplayer':sessionStorage.getItem('redline159.target');");
 // Preserve the genuine account and server checks, but display the actual connection status.
 s=s.replace("let status='OFFLINE',error=''","let status='CONNECTING',error=''");
 s=s.replace("safeText(error||'SERVER: '+status)","safeText(error||'')");
 // Compact ranked lobby: fixed vehicle is a rule, not a row of disabled selectors.
 s=s.replace("REDLINE NETWORK / \${ranked?'COMPETITIVE BETA':'PRIVATE PARTY'}".replace('\\$','$'),"REDLINE / \${ranked?'RANKED':'PRIVATE ROOM'}".replace('\\$','$'));
 s=s.replace("Both pilots must complete all 36 server-checked gates to earn rating. Leaving or an incomplete match does not award rating. Ranked uses the shared authoritative flight simulation.","Both pilots must finish to earn RP.");
 s=s.replace("The host starts once every pilot is ready. Share the private invite link with up to five friends.","Host starts when all pilots are ready.");
 s=s.replace("CASUAL SHARED WORLD · All human pilots share authoritative movement, gates, hazards and combat.","");
 s=s.replace("Swipe or use arrow keys. Selecting an aircraft equips it for your next race.","Select aircraft");


 // v174 final ranked presentation: keep semantic buttons and existing RPCs, reduce redundant copy.
 s=rep(s,'<section class="rl5-rank-panel" id="rank170Panel"><div><div><small>COMPETITIVE / SEASON ONE</small>',"<section class=\"rl5-rank-panel '+(rank170Busy?'u174-searching':'')+'\" id=\"rank170Panel\"><div><div><small>SEASON 01</small>");
 s=rep(s,"<p class=\"u172-match-state\" role=\"status\" id=\"rank170Status\">","<div class=\"u174-radar\" aria-hidden=\"true\"><i></i><i></i><i></i><span></span><img src=\"assets/fleet165/kestrel.webp\" alt=\"\"></div><p class=\"u172-match-state\" role=\"status\" id=\"rank170Status\">");
 s=rep(s,"<b>FIND RANKED MATCH</b><span>→</span>","<b>Find ranked match</b><span>→</span>");
 s=rep(s,"<div class=\"rl-overline\">REDLINE / \${ranked?'RANKED':'PRIVATE ROOM'}</div>".replace('\\$','$'),"");
 s=rep(s,"<span class=\"rl-net-label\">\${ranked?'SKILL-BASED MATCHMAKING':'ROOM CODE / SHARE WITH FRIENDS'}</span>".replace('\\$','$'),"<span class=\"rl-net-label\">\${ranked?'CIRCUIT':'ROOM CODE'}</span>".replace('\\$','$'));
 s=rep(s,"\${courseName()} · \${totalGates()} CHECKPOINTS · \${host?'YOU ARE THE HOST':'WAITING FOR HOST'} · \${members.length}/\${cap} PILOTS · \${safeText(status)} · \${networkLabel()} \${onlineFresh()?'● LIVE':'○ CONNECTING'}".replaceAll('\\$','$'),"\${ranked?'3 laps · ':courseName()+' · '}\${members.length}/\${cap} pilots · \${members.filter(p=>p.ready&&p.online).length} ready · \${SHARED.connected?'Connected':'Connecting…'}".replaceAll('\\$','$'));
 s=rep(s,"<b>START RACE</b><span>\${allReady?'SYNCED COUNTDOWN':'WAIT FOR READY'}</span>".replace('\\$','$'),"<b>Start race</b><span>\${allReady?'→':'Waiting for pilots'}</span>".replace('\\$','$'));
 s=rep(s,"<b>\${self?.ready?'MARK NOT READY':'READY UP'}</b><span>\${self?.ready?'✓ READY':'SET READY'}</span>".replaceAll('\\$','$'),"<b>\${self?.ready?'Not ready':'Ready'}</b><span>\${self?.ready?'✓':'→'}</span>".replaceAll('\\$','$'));
 s=rep(s,"<small>\${rankName(prof)} \${p.id===room.host_id?'· HOST':''}</small>".replaceAll('\\$','$'),"<small>\${prof?rankName(prof):ranked?'Rating pending':''} \${p.id===room.host_id?'· HOST':''}</small>".replaceAll('\\$','$'));

 // Style sheets are applied last on both the engine and lightweight home.
 const css=fs.readFileSync(path.join(__dirname,'ui172.css'),'utf8')+"\n/* Final spacing and focus pass: fixed header has its own reserved space. */\n@media(min-width:701px){#rlScreens .u172-play{padding-top:94px!important}#rlScreens .u172-header nav button{display:flex!important;align-items:center;gap:7px!important}}\n#rlScreens .rl5-menu .rl-section-title,#rlScreens .p123 h1{font-size:clamp(30px,4vw,48px)!important;line-height:1.12!important}\n#rlScreens .rl5-menu .rl-back{display:none!important}\n#rlScreens .rl5-menu .rl5-rank-panel{max-width:780px;margin-inline:auto}\n#rlScreens .u172-match-state{font-size:16px!important;line-height:1.5!important;color:#f5f5f5!important}\n#rlScreens .rl5-menu #rlOnlineName{max-width:340px}\n#rlScreens .v111-fleet-list .v111-nav-arrow svg{transform:none!important}\n#rlScreens .v111-fleet .rl-model-stage{overflow:hidden}\n@media(max-width:700px){#rlScreens .u172-play{padding-top:24px!important}#rlScreens .u172-header nav button{display:flex!important;flex-direction:column!important}}\n";
 for(const f of ['flight158.css','home169.css'])write(f,read(f)+'\n'+css);
 for(const [n,v] of [['home169.js',home],['shell159.js',shell]]){new vm.Script(v,{filename:n});write(n,v)}
 const file='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';new vm.Script(s,{filename:file});write(file,s);if(file!==m[1])fs.unlinkSync(path.join(out,m[1]));write('game.html',html.replace(m[1],file));console.log('V172_UI_BUILD_PASS');
};