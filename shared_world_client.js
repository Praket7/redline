/* REDLINE v153 ONE-WORLD client.
 * Every online ship comes from the SAME persistent authoritative World.
 * This client never submits positions, predicts only its own presentation and
 * never asserts hits, checkpoint progress or race finishes.
 */
function createRedlineSharedWorld(){
 const state={enabled:false,racing:false,connected:false,world:null,course:null,id:null,host:false,
   ws:null,token:null,seq:0,tick:-1,startTick:null,snapshots:[],members:[],currentSelf:null,
   eventsSeen:new Set(),beams:[],pending:{fire:false,emp:false,shield:false,refuel:false,reload:false},nextSend:0,
   lastSeen:0,lastTickWall:0, status:'OFFLINE',resumeAttempts:0, reconnectTimer:null,
   socketGeneration:0, remote:null, lastHud:0, finishing:false,format:'full',gateTotal:0,formatChoice:'full',supportsFormats:false,supportsBots:false,botChoice:0,rivalDifficulty:'club',environment:null};
 const activeHazards=()=>window.REDLINE_ENV156.active(window.REDLINE_COURSES153.hazards(state.course),state.environment);
 const gateCount=()=>({grand:12,iron:20,frost:40}[state.course]||12),lapCount=()=>state.course==='frost'?1:3;
 const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
 const angles=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
 const cfg=()=>typeof window.REDLINE_AUTHORITY_WSS==='string'?window.REDLINE_AUTHORITY_WSS.trim():'';
 const saveKey='redline_v145_gateway_reconnect';
 let outcomeShown=false;
 const prediction=REDLINE_PREDICTION.create(REDLINE_FLIGHT,(f,cmd,settings,dt)=>{
   const previous=[f.x,f.y,f.z];REDLINE_FLIGHT.stepFlight(f,cmd,settings,dt);
   const bound=state.course==='frost'?4950:1380;
   for(const [k,v] of [['x','vx'],['z','vz']]){const old=f[k];f[k]=limit(old,-bound,bound);if(old!==f[k]&&Math.sign(f[v])===Math.sign(old))f[v]=0;}
   const gust=window.REDLINE_COURSES153.weather(state.course,[f.x,f.y,f.z],settings.raceTick);f.x=limit(f.x+gust[0]*dt,-bound,bound);f.z=limit(f.z+gust[2]*dt,-bound,bound);f.y=limit(f.y+gust[1]*dt,settings.minAltitude,settings.maxAltitude);
   const wanted=[f.x,f.y,f.z],r=state.course==='grand'?7.5:2.4,steps=Math.max(1,Math.ceil(Math.hypot(...wanted.map((x,i)=>x-previous[i]))/(state.course==='grand'?3:1)));
   const dynamic=window.REDLINE_COURSES153.sweep(state.course,previous,wanted,r,settings.raceTick,activeHazards());let safe=previous;for(let i=1;i<=steps;i++){const p=previous.map((v,j)=>v+(wanted[j]-v)*i/steps),v=new THREE.Vector3(...p);
     const contact=(dynamic&&i/steps>=dynamic.t?dynamic:null)||CLIFF_COLLIDER.contact(v,r,new THREE.Vector3(...previous))||(p[1]<gh(p[0],p[2])+3.6?{nx:0,ny:1,nz:0}:null);
     if(contact){[f.x,f.y,f.z]=safe;REDLINE_FLIGHT.impact(f,contact.nx,contact.ny,contact.nz);break;}safe=p;}
 });
 state.prediction=prediction;
 const validURL=()=>{
   const url=cfg(); if(!url)throw Error('Single-world server not configured. Deploy the persistent authority and set REDLINE_AUTHORITY_WSS in authority-config.js.');
   const p=new URL(url,location.href);
   if(p.protocol!=='wss:'&&!(p.protocol==='ws:'&&['localhost','127.0.0.1'].includes(p.hostname)))throw Error('A public multiplayer server must use WSS.');
   if(!/\/ws\/?$/.test(p.pathname))throw Error('The authority endpoint must end with /ws.');
   return p.toString();
 };
 // Render Free may take a minute to wake. Do not create an offline world or
 // reject a valid player just because the container is still starting.
 const warmPromises=new Map();
 async function ensureAuthority(course=null){
   const endpoint=new URL(validURL());
   endpoint.protocol=endpoint.protocol==='wss:'?'https:':'http:';
   endpoint.pathname='/health153';endpoint.search='';endpoint.hash='';
   const key=course||"base";if(warmPromises.has(key))return warmPromises.get(key);
   const warmPromise=(async()=>{
     const deadline=performance.now()+110000;
     state.status='WAKING SERVER';
     while(performance.now()<deadline){
       const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),14000);
       try{
         const r=await fetch(endpoint,{cache:'no-store',signal:controller.signal});
         if(r.ok){const h=await r.json();if(h.ok===true&&h.physicsRevision!==153){state.status='UPDATE REQUIRED';return false;}if(h.ok===true&&h.protocol===145&&h.version===153&&h.physicsRevision===153&&h.courseRules===153&&h.release>=156&&h.destructibleHazards===true&&
           (endpoint.hostname==='localhost'||endpoint.hostname==='127.0.0.1'||h.authenticated===true)&&
           (course?[course]:['grand','iron']).every(k=>h.maps?.[k]&&h.maps[k]===window.REDLINE_COLLISION_HASHES?.[k])){
           state.supportsFormats=h.formats===true&&h.release>=155;state.supportsBots=h.bots===true&&h.release>=155;state.supportedAirframes=Array.isArray(h.airframes)?h.airframes:['kestrel','blade','copper','spirit'];state.status='SERVER READY';return true;}}
       }catch(_){}finally{clearTimeout(timer);}
       await new Promise(r=>setTimeout(r,1800));
     }
     state.status='SERVER UNAVAILABLE';throw Error('The shared-world server did not become ready. Retry in a moment; solo mode remains available.');
   })();
   warmPromises.set(key,warmPromise);try{const ok=await warmPromise;if(!ok)throw Error("Online requires the matching REDLINE v153 server. Solo racing remains available.");return ok;}finally{warmPromises.delete(key);}
 }
 const send=(op,extra={})=>{
   if(!state.ws||state.ws.readyState!==WebSocket.OPEN||state.ws.bufferedAmount>64000)return false;
   state.ws.send(JSON.stringify({op,...extra}));return true;
 };
 const gameNow=()=>performance.now();
 const showStatus=()=>state.connected?'ONE SHARED WORLD · '+state.members.filter(p=>p.connected).length+' PILOTS':'SHARED SERVER · '+state.status;
 function disconnect(){
   prediction.reset();state.socketGeneration++;clearTimeout(state.reconnectTimer);state.reconnectTimer=null;
   const ws=state.ws;state.ws=null;state.connected=false;state.status='OFFLINE';
   if(ws){ws.onclose=ws.onerror=ws.onmessage=ws.onopen=null;ws.close();}
 }
 async function connect(credentials,view,name,model){
   const url=validURL();
   await ensureAuthority(view.course);
   if(!state.supportedAirframes?.includes(model))throw Error('Selected airframe requires the updated REDLINE authority. Choose another aircraft or play solo.');
   if(model==='delorean')await loadDeLoreanFlightArt();
   const resuming=state.enabled&&state.racing&&state.id===credentials.id;
   disconnect();state.enabled=true;if(!resuming){state.racing=false;state.world=null;state.environment=null;state.snapshots=[];state.eventsSeen.clear();state.tick=-1;state.format='full';state.gateTotal=0;state.formatChoice='full';state.botChoice=0;state.rivalDifficulty='club';state.resumeAttempts=0;outcomeShown=false;}state.course=view.course;if(!['grand','iron','frost'].includes(state.course))throw Error('Unsupported course');
   if(!resuming)state.members=[];state.id=credentials.id;state.roomStart=view.started_at||state.roomStart||null;
   state.pending={fire:false,emp:false,shield:false,refuel:false,reload:false};if(!resuming)state.finishing=false;
   const gen=state.socketGeneration;
   let persisted=null;try{persisted=JSON.parse(sessionStorage.getItem(saveKey)||'null');}catch{}
   const token=persisted?.room===credentials.code&&persisted?.id===credentials.id?persisted.token:null;
   await new Promise((resolve,reject)=>{
     const ws=new WebSocket(url);state.ws=ws;
     const timer=setTimeout(()=>{if(ws.readyState!==WebSocket.CLOSED)ws.close();reject(Error('Shared-world gateway handshake timed out'));},15000);
     let joined=false;
     ws.onopen=()=>ws.send(JSON.stringify({op:'join',room:credentials.code,course:state.course,
       id:credentials.id,secret:credentials.secret,model,name,token,physicsRevision:153,release:156}));
     ws.onmessage=e=>{
       let m;try{m=JSON.parse(e.data);}catch{return;}
       if(m.type==='error'){
         state.status='REJECTED';if(!joined){clearTimeout(timer);reject(Error(m.message||'Gateway rejected membership'));}else {console.warn('[ONE WORLD]',m.message);state.status='REJECTED';if(state.host&&!state.racing){const el=document.getElementById('rlOnlineState');if(el)el.textContent=m.message||'Start rejected';}}return;
       }
       if(m.type==='joined'){
         if(m.protocol!==145||m.physicsRevision!==153||m.release!==156||m.id!==credentials.id||m.course!==state.course){clearTimeout(timer);reject(Error('Authority protocol/identity mismatch'));ws.close();return;}
         if(resuming&&state.world!==m.world){clearTimeout(timer);reject(Error('Authority world changed during reconnect. Rejoin a new race; cannot merge two worlds.'));ws.close();return;}
         state.id=m.id;state.host=m.host;state.world=m.world;state.seq=m.ack||0;
         state.connected=true;state.status='CONNECTED';state.lastSeen=gameNow();joined=true;
         try{sessionStorage.setItem(saveKey,JSON.stringify({room:credentials.code,id:m.id,token:m.token}));}catch{}
         clearTimeout(timer);resolve();return;
       }
       if(m.type==='snapshot')onSnapshot(m);
     };
     ws.onerror=()=>{if(!joined){clearTimeout(timer);reject(Error('Cannot reach shared-world server'));}};
     ws.onclose=()=>{
       if(!joined){clearTimeout(timer);reject(Error('Shared-world connection closed'));return;}
       if(gen!==state.socketGeneration)return;
       prediction.reset();state.connected=false;state.status='RECONNECTING';
       // Stop showing old movement after an outage. Keep last authoritative scene frozen.
       reconnect(credentials,view,name,model);
     };
   });
   return true;
 }
 function reconnect(credentials,view,name,model){
   if(!state.enabled||state.resumeAttempts>=8){state.status='RECONNECT FAILED';return;}
   clearTimeout(state.reconnectTimer);
   const delay=Math.min(6500,750*Math.pow(1.5,state.resumeAttempts++));
   state.reconnectTimer=setTimeout(()=>{
     if(!state.enabled)return;
     connect(credentials,view,name,model).then(()=>{state.resumeAttempts=0;})
       .catch(err=>{console.warn('[ONE WORLD] reconnect',err.message);state.connected=false;state.status='RECONNECTING';reconnect(credentials,view,name,model);});
   },delay);
 }
 function resultsOverlay(msg){
   if(!state.racing)return;
   const mine=msg.players.find(p=>p.id===state.id);
   if(mine?.finished==null||!Number.isFinite(mine.finished))return;
   state.finishing=true;mode='done';
   const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const rows=msg.players.slice().sort((a,b)=>(a.finished??Infinity)-(b.finished??Infinity)||b.gates-a.gates||a.id.localeCompare(b.id));
   const rank=rows.findIndex(p=>p.id===state.id)+1;
   const resultRows=rows.map((p,i)=>'<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #34404a"><span>'+(p.finished==null?'—':i+1)+'. '+esc(p.name)+(p.id===state.id?' · YOU':'')+'</span><b>'+(p.finished==null?(p.connected?'RACING':'DISCONNECTED'):p.finished.toFixed(3)+'s')+'</b></div>').join('');
   if(outcomeShown){const existing=document.getElementById('rl155LiveRows');if(existing&&existing.innerHTML!==resultRows)existing.innerHTML=resultRows;return;}outcomeShown=true;
   const overlay=document.createElement('section');overlay.id='rl145AuthoritativeResults';
   overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Server-verified race results');
   overlay.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(5,8,14,.95);color:#eef4fa;display:grid;place-items:center;font:15px system-ui,sans-serif;';
   const panel=document.createElement('div');panel.style.cssText='background:#101723;border:1px solid #34404a;border-radius:20px;padding:30px;max-width:540px;width:min(90vw,540px);max-height:85vh;overflow:auto';
   panel.innerHTML='<small style="color:#ff5b6a;letter-spacing:.18em">REDLINE / ONE SHARED WORLD</small><h2 style="font-size:36px;margin:14px 0">FINISH · #'+rank+'</h2><p>Server-verified finish: '+mine.finished.toFixed(3)+' seconds</p><p style="color:#b1beca">All aircraft below raced in one authoritative world. Final results update when remaining pilots finish.</p>'+
     '<p>'+esc(state.format==='full'?'STANDARD RACE':window.REDLINE_COURSES153.variant(state.course,state.format)?.name)+'</p><div id="rl155LiveRows">'+resultRows+'</div>'+
     '<button id="rl145Leave" style="margin-top:24px;width:100%;padding:15px;border:0;border-radius:10px;background:#e74756;color:#fff;font-weight:700;cursor:pointer">RETURN TO MULTIPLAYER</button>';
   overlay.append(panel);document.body.append(overlay);
   panel.querySelector('#rl145Leave').addEventListener('click',()=>window.REDLINE_ONLINE.leave().then(()=>{overlay.remove();redlineUI.go('multiplayer');}));
   REDLINE_AUDIO_ENGINE.musicFinish?.();
 }
 function onSnapshot(msg){
   if(!state.connected || msg.world!==state.world||msg.course!==state.course || !Number.isInteger(msg.tick)||msg.tick<=state.tick)return;
   if(msg.physicsRevision!==153||msg.courseRules!==153||msg.release!==156){disconnect();state.status="PHYSICS MISMATCH";return;}
   const routeRevision={grand:37,iron:136,frost:149}[state.course];
   if(msg.revision!==routeRevision){disconnect();state.status='ROUTE REVISION MISMATCH';return;}
   if(msg.collisionVerified!==true||msg.collisionHash!==window.REDLINE_COLLISION_HASHES?.[state.course]){disconnect();state.status='TERRAIN MESH MISMATCH';return;}
   if(!Array.isArray(msg.players)||msg.players.some(p=>!Array.isArray(p.p)||p.p.length!==3||!p.p.every(Number.isFinite)))return;
   const environment=window.REDLINE_ENV156.validate(window.REDLINE_COURSES153.hazards(state.course),msg.environment);
   if(!environment||Object.entries(environment).some(([id,v])=>v.hp>(state.environment?.[id]?.hp??2)||(v.brokenTick!==null&&v.brokenTick>msg.raceTick))){disconnect();state.status='ENVIRONMENT STATE MISMATCH';return;}
   state.environment=environment;
   const fmt=msg.format||'full',plan=fmt==='full'?null:window.REDLINE_COURSES153.variant(state.course,fmt);if(fmt!=='full'&&!plan){disconnect();state.status='UNKNOWN RACE FORMAT';return;}const total=plan?plan.indices.length:gateCount()*lapCount();if(msg.gateTotal!=null&&msg.gateTotal!==total){disconnect();state.status='GATE COUNT MISMATCH';return;}state.format=fmt;state.gateTotal=total;state.tick=msg.tick;state.startTick=msg.startTick;state.lastSeen=state.lastTickWall=gameNow();
   state.currentSelf=msg.players.find(p=>p.id===state.id)||null;
   if(state.currentSelf&&!prediction.reconcile(state.currentSelf,state.course,msg.raceTick)){prediction.reset();}
   state.members=msg.players.map(p=>({id:p.id,model:p.model,name:p.name,bot:p.bot===true,slot:p.slot+1,
     online:p.connected,connected:p.connected,ready:!!(window.REDLINE_ONLINE?.room?.players||[]).find(x=>x.id===p.id)?.ready,finished_ms:p.finished==null?null:p.finished*1000}));
   state.snapshots.push({at:state.lastSeen,tick:msg.tick,players:msg.players});
   if(state.snapshots.length>14)state.snapshots.shift();
   if(state.remote)for(const p of msg.players){
     if(p.id===state.id)continue;
     state.remote.pose({...p,seq:msg.tick,race:state.roomStart,lap:Math.floor(p.gates/gateCount())+1,
       gate:plan?plan.indices[Math.min(p.gates,plan.indices.length-1)]:p.gates%gateCount(),progress:p.gates/(plan?plan.indices.length:gateCount())},true,Date.now());
   }
   for(const e of (msg.events||[])){
     if(e.tick<msg.tick-60)continue;
     const key=e.serial??(e.tick+':'+e.type+':'+(e.id||'')+':'+(e.attacker||''));
     if(state.eventsSeen.has(key))continue;
     state.eventsSeen.add(key);
     if(e.type==='laser'&&Array.isArray(e.origin)&&Array.isArray(e.end)){
       const pts=[new THREE.Vector3(...e.origin),new THREE.Vector3(...e.end)];
       const geom=new THREE.BufferGeometry().setFromPoints(pts);
       const line=new THREE.Line(geom,new THREE.LineBasicMaterial({color:0xff3754,depthTest:true,transparent:true,opacity:.95}));
       S.add(line);state.beams.push({line,until:gameNow()+210});
     }
     if(e.type==='hazard-damage'&&e.id===state.id){clashSpeak(e.hp===0?'HAZARD CLEARED':'HAZARD DAMAGED',1000);}
     if(e.type==='hit'&&e.id===state.id){st.shake=Math.max(st.shake,1);redlineUI.notify?.('DIRECT HIT','SERVER-VERIFIED IMPACT','warning');}
     if(e.type==='impact'&&e.id===state.id&&!redlineUI.config.reducedMotion)st.shake=Math.max(st.shake,e.severity*.6);
     if(e.type==='gate'&&e.id===state.id)REDLINE_AUDIO_ENGINE.play('checkpoint');
     if(e.type==='flow'&&e.id===state.id)flowNotice152(e);
     if(e.type==='flow-impact'&&e.id===state.id)flowImpactNotice152();if(e.type==='hazard'&&e.id===state.id){clashSpeak('HAZARD CONTACT · USE THE CLEAR LINE',1100);}
     if(e.type==='ability'&&e.id===state.id){REDLINE_AUDIO_ENGINE.play(e.kind);clashSpeak(e.kind==='emp'?'EMP DISCHARGED':e.kind==='shield'?'AEGIS SHIELD':e.kind==='refuel'?'BOOST RESERVE RESTORED':'LASER CELLS RESTORED',1050);}
     if(e.type==='emp'&&e.id===state.id){CLASH.pulseT=.58;}

     if(e.type==='finish'&&e.id===state.id)state.finishing=true;
   }
   if(state.eventsSeen.size>2000)state.eventsSeen.clear();
   if(msg.startTick!=null&&!state.racing)enterRace();
   resultsOverlay(msg);
 }
 function bindRemote(hooks){state.remote=hooks;}
 // Visual interpolation uses the same world snapshots as every other browser.
 // No independent client physics or position publication occurs.
 function sampled(id){
   const history=state.snapshots;if(!history.length)return null;
   const elapsed=limit((gameNow()-state.lastTickWall)/1000,0,.06);
   const renderTick=state.tick-6+elapsed*60;let a=history[0],b=history.at(-1);
   for(let i=0;i<history.length-1;i++)if(history[i].tick<=renderTick&&history[i+1].tick>=renderTick){a=history[i];b=history[i+1];break;}
   if(renderTick>=history.at(-1).tick)a=b=history.at(-1);
   const p=a.players.find(p=>p.id===id),q=b.players.find(p=>p.id===id);
   if(!p)return q||null;if(!q||a.tick===b.tick)return p;
   const t=limit((renderTick-a.tick)/(b.tick-a.tick),0,1);
   return {...q,p:p.p.map((v,i)=>v+(q.p[i]-v)*t),yaw:angles(p.yaw,q.yaw,t),
     pitch:angles(p.pitch,q.pitch,t),roll:angles(p.roll,q.roll,t),speed:p.speed+(q.speed-p.speed)*t};
 }
 function enterRace(){
   if(state.racing||!state.connected||state.startTick==null||!redlineUI?.ready)return false;
   if(state.course!==REDLINE_WORLD){state.status='COURSE NOT LOADED';return false;}
   state.racing=true;state.finishing=false;sectorRequested153=false;
   redlineUI.config.bots=0;REDLINE_S4.clear();reset();redlineSyncAirframe();
   startEngineAudio();mode='count';cd=3.2;raceT=0;lapT=0;
   redlineUI.show('race');redlineUI.updateMouseUnlocked();
   return true;
 }
 function start(){if(!state.connected||!state.host)throw Error('The host must be connected');const fmt=state.supportsFormats?state.formatChoice:'full';if(!send('start',{format:fmt,bots:state.supportsBots?Math.min(state.botChoice,Math.max(0,6-state.members.filter(p=>!p.bot).length)):0,difficulty:state.rivalDifficulty}))throw Error('Could not send the start command to the authority');}
 function setModel(model){if(state.enabled&&state.connected){if(!state.supportedAirframes?.includes(model))throw Error('This airframe is not supported by the current multiplayer server');send('model',{model});}}
 function close(){disconnect();document.getElementById('rl145AuthoritativeResults')?.remove();outcomeShown=false;state.enabled=false;state.racing=false;state.environment=null;state.members=[];state.snapshots=[];state.currentSelf=null;
   for(const b of state.beams){S.remove(b.line);b.line.geometry.dispose();b.line.material.dispose();}state.beams=[];}
 function queueAbility(kind){if(['fire','shield','emp','refuel','reload'].includes(kind))state.pending[kind]=true;}
 function update(dt){
   if(!state.enabled||!state.racing||state.finishing)return;
   const now=gameNow();
   if(state.connected&&state.startTick!==null&&state.tick>=state.startTick)mode='run';else mode='count';
   const held=redlineUI?.racePanelOpen?.();const gp=held?null:readGamepad();
   REDLINE_MOUSE_ALT.step(dt,(redlineUI.config.mouseSensitivity||40)/50,(redlineUI.config.pitchSensitivity||72)/100,st.yaw);
   const mov=REDLINE_MOVE.vector(),touch=window.REDLINE_MOBILE_CONTROLS?.snapshot?.(),touched=!!touch?.enabled;
   const steering=touched&&Math.abs(touch.steer)>.001;const padSteering=Math.abs(gp?.steer||0)>.001;if(padSteering)REDLINE_MOUSE_ALT.align(st.yaw);
   const cmd={
     throttle:touched&&Math.abs(touch.throttle)>.001?touch.throttle:mov.throttle||(gp?.throttle||0),
     strafe:touched&&Math.abs(touch.strafe)>.001?touch.strafe:mov.strafe||(gp?.strafe||0),
     steer:steering?touch.steer:padSteering?gp.steer:((REDLINE_MOUSE_ALT.held&&REDLINE_MOUSE_ALT.style==='classic')?REDLINE_MOUSE_ALT.steer:0),
     headingTarget:!steering&&!padSteering&&REDLINE_MOUSE_ALT.held&&REDLINE_MOUSE_ALT.style==='locked'?REDLINE_MOUSE_ALT.headingTarget:undefined,
     lift:touched&&touch.lift!==0?touch.lift:(REDLINE_BINDINGS.isDown(K,'climb')?1:REDLINE_BINDINGS.isDown(K,'descend')?-1:(Math.abs(REDLINE_MOUSE_ALT.command)>.045?REDLINE_MOUSE_ALT.command:(gp?.lift||0))),
     pitch:REDLINE_MOUSE_ALT.style==='locked'?REDLINE_MOUSE_ALT.pitch:st.pm,
     boost:!!(REDLINE_BINDINGS.isDown(K,'boost')||gp?.boost||(touched&&touch.boost)),
     brake:!!(REDLINE_BINDINGS.isDown(K,'brake')||gp?.brake||(touched&&touch.brake)),
     fire:!!(state.pending.fire||(gp?.fire)||(touched&&touch.fire)),
     shield:!!state.pending.shield,emp:!!state.pending.emp,refuel:!!state.pending.refuel,reload:!!state.pending.reload
   };
   if(held||mode!=='run'||document.hidden||!document.hasFocus())Object.assign(cmd,{throttle:0,strafe:0,steer:0,lift:0,boost:false,fire:false,shield:false,emp:false,refuel:false,reload:false,brake:true});
   if(cmd.brake){cmd.headingTarget=undefined;cmd.pitch=0;REDLINE_MOUSE_ALT.align(st.yaw);REDLINE_MOUSE_ALT.level();}
   state.visualCommand=cmd;
   // The enclosing fixed clock calls update at 60 Hz. Do not use wall-time gating here.
   if(state.connected&&mode==='run'&&now-state.lastSeen<300){
     const packet={seq:state.seq+1,...cmd};
     if(send('input',{input:packet})){state.seq=packet.seq;prediction.push(packet);state.pending.fire=state.pending.shield=state.pending.emp=state.pending.refuel=state.pending.reload=false;}
   }
   // Race state is authoritative; only the local presentation is predicted.
   const base=state.currentSelf;
   const pred=state.connected&&mode==='run'&&now-state.lastSeen<300?prediction.sample(dt,p=>!CLIFF_COLLIDER.contact(new THREE.Vector3(...p),state.course==='grand'?7.5:2.4)&&p[1]>=gh(p[0],p[2])+3.6&&!window.REDLINE_COURSES153.sweep(state.course,p,p,state.course==='grand'?7.5:2.4,Math.max(0,state.tick-state.startTick),activeHazards())):null;
   const own=base&&pred?{...base,p:pred.p,yaw:pred.yaw,pitch:pred.pitch,roll:pred.roll,speed:pred.speed,energy:pred.energy}:base;
   if(pred){for(const k of ['vx','vy','vz','ax','ay','az','yawAccel','turnRate','strafeSpeed','boostBlend','boosting','roll','pitch'])FL[k]=pred[k];}
   if(own){
     st.p.set(...own.p);st.yaw=own.yaw;st.pv=own.pitch;st.roll=own.roll;st.spd=own.speed;
     st.boost=limit((own.energy||0)*100,0,100);st.las=own.ammo||0;
     if(own.flow){CLASH.flow=own.flow.energy;CLASH.combo=own.flow.combo;CLASH.shieldT=own.shield?1:0;}
     if(CLASH.shieldFx){CLASH.shieldFx.visible=!!own.shield;CLASH.shieldFx.position.copy(st.p);}
     CLASH.pulseT=Math.max(0,CLASH.pulseT-dt);if(CLASH.wave){CLASH.wave.visible=CLASH.pulseT>0;if(CLASH.wave.visible){CLASH.wave.position.copy(st.p);CLASH.wave.scale.setScalar(4+90*(1-CLASH.pulseT/.58));CLASH.wave.material.opacity=.38*CLASH.pulseT/.58;}}

     FL.x=own.p[0];FL.y=own.p[1];FL.z=own.p[2];FL.yaw=own.yaw;FL.speed=own.speed;
     dr.position.copy(st.p);dr.rotation.set(st.pv,st.yaw,st.roll,'YXZ');
     const previousGate=gate,plan=state.format!=='full'?window.REDLINE_COURSES153.variant(state.course,state.format):null;gate=plan?plan.indices[Math.min(own.gates,plan.indices.length-1)]:Math.min(gateCount()-1,own.gates%gateCount());lap=plan?Math.min(Math.ceil(plan.indices.length/gateCount()),1+Math.floor(own.gates/gateCount())):Math.min(lapCount(),1+Math.floor(own.gates/gateCount()));if(!plan&&own.gates>=gateCount()*lapCount())gate=gateCount()-1;if(gate!==previousGate||state.lastGatePaint!==gate){gateCols();state.lastGatePaint=gate;}
     raceT=Math.max(0,(state.tick-state.startTick)/60);lapT=raceT;
     const forward=new THREE.Vector3(-Math.sin(st.yaw),0,-Math.cos(st.yaw));
     st.vy=pred?.vy||0;
     const isFPV=redlineUI.config.view===1;
     const profile=redlineV83ChaseProfile(base.model,camM),safe=isFPV?0:cameraClearance(st.p,forward,profile.boom,profile.rise);
     const desired=st.p.clone().addScaledVector(forward,isFPV?4.6:-safe);desired.y+=isFPV?2:profile.rise*safe/profile.boom;
     REDLINE_CAMERA_RIG.follow(cam.position,desired,st.p,dt,REDLINE_FLIGHT.config,{firstPerson:isFPV,snap:cameraRigReset});cameraRigReset=false;
     if(!isFPV&&(CLIFF_COLLIDER.contact(cam.position,3)||cam.position.y<gh(cam.position.x,cam.position.z)+3))cam.position.copy(desired);
     const delta=cam.position.clone().sub(st.p),distance=delta.length();if(!isFPV&&distance>1){const hit=CLIFF_COLLIDER.castRay(st.p,delta.normalize(),distance);if(hit&&hit.distance<distance-1)cam.position.copy(st.p).addScaledVector(delta,Math.max(0,hit.distance-2));}
     const aim=new THREE.Vector3(-Math.sin(st.yaw)*Math.cos(st.pv),Math.sin(st.pv),-Math.cos(st.yaw)*Math.cos(st.pv));
     cam.lookAt(st.p.clone().addScaledVector(aim,isFPV?160:96).add(new THREE.Vector3(0,isFPV?2:1.7,0)));dr.visible=!isFPV;
     const fov=(isFPV?76:profile.fov)+(redlineUI.config.reducedMotion?0:(pred?.boostBlend||0)*(isFPV?2:5));
     cam.fov=REDLINE_FLIGHT.damp(cam.fov,fov,.16,dt);cam.updateProjectionMatrix();
     window.REDLINE_MOBILE_CONTROLS?.setTelemetry?.(st.spd,redlineRiverAltitude(st.p.y));
     if(own.finished!=null&&!state.finishing)state.finishing=true;
   }
   for(let i=state.beams.length-1;i>=0;i--){const b=state.beams[i];if(now>b.until){S.remove(b.line);b.line.geometry.dispose();b.line.material.dispose();state.beams.splice(i,1);}}
   // Remote aircraft are drawn by drawRedlineScene from the same snapshot buffer.
   if(now-state.lastSeen>800)state.status='CONNECTION LOST';
   if(now-state.lastHud>=50){state.lastHud=now;
     for(const [id,value] of [['v',Math.round(Math.abs(st.spd))],['al',Math.round(redlineRiverAltitude(st.p.y))],['lp',lap+'/'+(state.format==='full'?lapCount():Math.ceil(state.gateTotal/gateCount()))],['gt',state.format==='full'?(gate+1)+'/'+gateCount():Math.min((state.currentSelf?.gates||0)+1,state.gateTotal)+'/'+state.gateTotal],['tm',raceT.toFixed(2)],['ls','◆'.repeat(st.las)+'◇'.repeat(2-st.las)+' lasers']]){
       const el=document.getElementById(id);if(el)el.textContent=value;
     }
     const bar=document.getElementById('bf');if(bar)bar.style.width=st.boost+'%';
     const word=document.getElementById('rlOnlineState');if(word)word.textContent=showStatus();
   }
   try{redlineUI.frame(dt);}catch(e){if(!state.hudWarn){state.hudWarn=true;console.warn('[ONE WORLD HUD]',e);}}
   if(!IRON)positionStableSun(st.p);sky.position.copy(cam.position);
 }
 const api=Object.assign(state,{connect,close,update,enterRace,bindRemote,queueAbility,start,setModel,showStatus,validURL,ensureAuthority,
   get enabled(){return state.enabled;},get racing(){return state.racing;},sampled,disconnect,

   minimap:()=>state.members.filter(p=>p.id!==state.id).map(p=>{const v=sampled(p.id);return v?{id:p.id,x:v.p[0],z:v.p[2],stale:!p.online,color:'#4edcec'}:null}).filter(Boolean),
   standings:()=>state.members.map(p=>{const snapshot=state.snapshots.at(-1)?.players.find(x=>x.id===p.id);return {key:p.id,label:p.id===state.id?'YOU':p.name,progress:(snapshot?.gates||0)/(state.format==='full'?gateCount():Math.max(1,state.gateTotal)),me:p.id===state.id,color:p.id===state.id?'#ff4d60':'#4edcec',short:p.name?.slice(0,1)||'P'};}).sort((a,b)=>b.progress-a.progress)
 });
 Object.defineProperty(api,"startRemaining",{get:()=>state.startTick==null?null:Math.max(0,(state.startTick-state.tick)/60)});return api;
}
