'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 function network(s){
 const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v206 shared '+a.slice(0,85));s=s.replace(a,()=>b);};
 rep(" const warmPromises=new Map();"," const warmPromises=new Map(),healthCache=new Map();let connectEpoch=0,cancelJoin=null,watchdog=null,activeRoom=null;const netStats={joins:0,reconnects:0,stalls:0,abandoned:0,backpressure:0,healthCacheHits:0};state.diagnostics=()=>({...netStats,status:state.status,connected:state.connected,snapshotAgeMs:state.lastSeen?Math.round(gameNow()-state.lastSeen):null,bufferedBytes:state.ws?.bufferedAmount||0});");
 rep('const key=course||"base";if(warmPromises.has(key))return warmPromises.get(key);','const key=course||"base",cached=healthCache.get(key);if(cached&&performance.now()-cached.at<15000){state.supportsFormats=cached.formats;state.supportsBots=cached.bots;state.supportedAirframes=cached.airframes;netStats.healthCacheHits++;return true;}if(warmPromises.has(key))return warmPromises.get(key);');
 rep("state.status='SERVER READY';","healthCache.set(key,{at:performance.now(),formats:state.supportsFormats,bots:state.supportsBots,airframes:state.supportedAirframes});state.status='SERVER READY';");
 rep("if(!state.ws||state.ws.readyState!==WebSocket.OPEN||state.ws.bufferedAmount>64000)return false;\n   state.ws.send(JSON.stringify({op,...extra}));return true;","if(!state.ws||state.ws.readyState!==WebSocket.OPEN)return false;if(state.ws.bufferedAmount>64000){netStats.backpressure++;return false;}\n   try{state.ws.send(JSON.stringify({op,...extra}));return true;}catch{return false;}");
 rep("function disconnect(){\n   prediction.reset();state.socketGeneration++;","function disconnect(preserveEpoch=false){if(!preserveEpoch)connectEpoch++;\n   prediction.reset();state.socketGeneration++;");
 rep("prediction.reset();state.socketGeneration++;clearTimeout(state.reconnectTimer);state.reconnectTimer=null;","prediction.reset();state.socketGeneration++;clearTimeout(state.reconnectTimer);state.reconnectTimer=null;clearInterval(watchdog);watchdog=null;if(cancelJoin){const abort=cancelJoin;cancelJoin=null;abort();}");
 rep("if(ws){ws.onclose=ws.onerror=ws.onmessage=ws.onopen=null;ws.close();}","if(ws){ws.onclose=ws.onerror=ws.onmessage=ws.onopen=null;try{ws.close();}catch{}}");
 rep("async function connect(credentials,view,name,model){","async function connect(credentials,view,name,model,retrying=false){");
 rep("const url=validURL();\n   await ensureAuthority(view.course);","const url=validURL(),attempt=++connectEpoch;disconnect(true);state.status='CONNECTING';const check=()=>{if(attempt!==connectEpoch){netStats.abandoned++;throw Error('Connection attempt superseded');}};\n   await ensureAuthority(view.course);check();");
 rep("const resuming=state.enabled&&state.racing&&state.id===credentials.id;\n   disconnect();state.enabled=true;","check();const resuming=state.enabled&&state.racing&&state.id===credentials.id&&activeRoom===credentials.code&&state.course===view.course&&state.roomStart===(view.started_at||state.roomStart||null);\n   activeRoom=credentials.code;state.enabled=true;");
 rep("const timer=setTimeout(()=>{if(ws.readyState!==WebSocket.CLOSED)ws.close();reject(Error('Shared-world gateway handshake timed out'));},15000);\n     let joined=false;","let joined=false,settled=false;const fail=err=>{if(settled)return;settled=true;clearTimeout(timer);if(cancelJoin===cancel)cancelJoin=null;ws.onopen=ws.onmessage=ws.onerror=ws.onclose=null;if(state.ws===ws){state.ws=null;state.connected=false;}try{ws.close();}catch{}reject(err);};const cancel=()=>fail(Error('Connection attempt cancelled'));const timer=setTimeout(()=>fail(Error('Shared-world gateway handshake timed out')),15000);cancelJoin=cancel;");
 rep("ws.onopen=()=>ws.send(JSON.stringify({op:'join',","ws.onopen=()=>{if(attempt!==connectEpoch||gen!==state.socketGeneration){cancel();return;}try{ws.send(JSON.stringify({op:'join',");
 s=s.replace(/(id:credentials.id,secret:credentials.secret,model,name,token,physicsRevision:153,release:156[^\n]*?\}\)\);)/,m=>m+'}catch(e){fail(e);}};');
 rep("ws.onmessage=e=>{\n       let m;","ws.onmessage=e=>{\n       if(attempt!==connectEpoch||gen!==state.socketGeneration||state.ws!==ws)return;let m;");
 rep("clearTimeout(timer);reject(Error(m.message||'Gateway rejected membership'));","fail(Error(m.message||'Gateway rejected membership'));");
 // Existing ranked builds extend the identity validation; preserve the condition and replace only failure action.
 rep("clearTimeout(timer);reject(Error('Authority protocol/identity mismatch'));ws.close();return;","fail(Error('Authority protocol/identity mismatch'));return;");
 rep("clearTimeout(timer);reject(Error('Authority world changed during reconnect. Rejoin a new race; cannot merge two worlds.'));ws.close();return;","fail(Error('Authority world changed during reconnect. Rejoin a new race; cannot merge two worlds.'));return;");
 rep("state.connected=true;state.status='CONNECTED';state.lastSeen=gameNow();joined=true;","state.connected=true;state.status='CONNECTED';state.lastSeen=gameNow();joined=true;netStats.joins++;if(resuming){state.snapshots=[];state.lastTickWall=state.lastSeen;}clearInterval(watchdog);watchdog=setInterval(()=>{if(attempt!==connectEpoch||gen!==state.socketGeneration||!state.connected||!state.racing||state.finishing||document.hidden)return;if(gameNow()-state.lastSeen>3500){netStats.stalls++;state.status='RECONNECTING';try{ws.close(4000,'snapshot timeout');}catch{}}},1000);");
 rep("clearTimeout(timer);resolve();return;","clearTimeout(timer);settled=true;if(cancelJoin===cancel)cancelJoin=null;resolve();return;");
 rep("ws.onerror=()=>{if(!joined){clearTimeout(timer);reject(Error('Cannot reach shared-world server'));}};","ws.onerror=()=>{if(!joined)fail(Error('Cannot reach shared-world server'));};");
 rep("if(!joined){clearTimeout(timer);reject(Error('Shared-world connection closed'));return;}\n       if(gen!==state.socketGeneration)return;","if(!joined){fail(Error('Shared-world connection closed'));return;}\n       if(gen!==state.socketGeneration||attempt!==connectEpoch)return;clearInterval(watchdog);watchdog=null;");
 rep("prediction.reset();state.connected=false;state.status='RECONNECTING';","prediction.reset();state.connected=false;state.status='RECONNECTING';state.pending={fire:false,emp:false,shield:false,refuel:false,reload:false};");
 rep("const delay=Math.min(6500,750*Math.pow(1.5,state.resumeAttempts++));","const epoch=connectEpoch,delay=Math.min(6500,750*Math.pow(1.5,state.resumeAttempts++))+Math.floor(Math.random()*180);");
 rep("if(!state.enabled)return;\n     connect(credentials,view,name,model).then(()=>{state.resumeAttempts=0;})\n       .catch(err=>{console.warn('[ONE WORLD] reconnect',err.message);state.connected=false;state.status='RECONNECTING';reconnect(credentials,view,name,model);});","if(!state.enabled||epoch!==connectEpoch)return;netStats.reconnects++;const expected=epoch+1;\n     connect(credentials,view,name,model,true).then(()=>{if(expected===connectEpoch)state.resumeAttempts=0;})\n       .catch(err=>{if(expected!==connectEpoch||!state.enabled)return;console.warn('[ONE WORLD] reconnect',err.message);state.connected=false;state.status='RECONNECTING';reconnect(credentials,view,name,model);});");
 rep("state.resumeAttempts=0;outcomeShown=false;","if(!retrying)state.resumeAttempts=0;outcomeShown=false;");
 rep("function close(){disconnect();","function close(){disconnect();");
 rep("if(now-state.lastSeen>800)state.status='CONNECTION LOST';","if(state.connected&&now-state.lastSeen>800)state.status='CONNECTION LOST';");
 rep("if(m.type==='snapshot')onSnapshot(m);","if(joined&&m.type==='snapshot')onSnapshot(m);");
 rep("if(m.type==='joined'){","if(m.type==='joined'){if(joined)return;");
 return s;
 }
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=network(read(old));
 write('shared_world_client.js',network(read('shared_world_client.js')));
 const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v206 render '+a.slice(0,90));s=s.replace(a,()=>b);};
 // Eliminate redundant full-tree matrix update and projection reset. World camera quaternion remains aim-owned.
 rep("dr.updateMatrixWorld(true);r197AimQ.copy(cam.quaternion);rig.syncCamera(cam);rig.fpv.getWorldPosition(r197Eye);const offset=R197_EYE_OFFSETS[id];const eyeLocal=rig.root.worldToLocal(r197Eye.clone()).add(new THREE.Vector3(...offset));cam.position.copy(rig.root.localToWorld(eyeLocal));cam.quaternion.copy(r197AimQ);cam.fov=84;cam.near=Math.max(.035,rig.fpv.near*rig.root.scale.x);cam.updateProjectionMatrix();","dr.updateMatrixWorld(true);r197AimQ.copy(cam.quaternion);rig.syncCamera(cam);rig.fpv.getWorldPosition(r197Eye);const offset=R197_EYE_OFFSETS[id];const eyeLocal=rig.root.worldToLocal(r197Eye.clone()).add(new THREE.Vector3(...offset));cam.position.copy(rig.root.localToWorld(eyeLocal));cam.quaternion.copy(r197AimQ);const near=Math.max(.035,rig.fpv.near*rig.root.scale.x);if(cam.fov!==84||cam.near!==near){cam.fov=84;cam.near=near;cam.updateProjectionMatrix();}");
 // Stage hazard visual updates no longer compute unused nearest-popup distances or repeatedly write unchanged materials.
 rep("let closest=null,dist=Infinity;for(const n of stage3Nodes){const d=distance(n.h),damage=environment156()?.[n.h.id];","const env=environment156();for(const n of stage3Nodes){const d=distance(n.h),damage=env?.[n.h.id];");
 rep("if(d<dist){closest=n.h;dist=d;}",""); 
 // Hidden online tabs still process socket traffic, but do not waste GPU drawing.
 rep("const tRender=performance.now();\n    redlineRenderInterpolated(dt,stepResult.alpha);","const tRender=performance.now();\n    if(!document.hidden)redlineRenderInterpolated(dt,stepResult.alpha);");
 // Keep the presentation budget stable under small fluctuations, avoid stale build identity.
 s=s.replaceAll("window.REDLINE_RELEASE='v204-clean-race-cockpit'","window.REDLINE_RELEASE='v206-network-performance'");
 new vm.Script(s);new vm.Script(read('shared_world_client.js'));
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V206_NETWORK_LIFECYCLE_AND_RENDER_PASS');
};
