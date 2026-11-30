'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
let html=read('game.html'),m=html.match(/<script src="\.\/(assets\/engine163\/[a-f0-9]+\.js)"><\/script>/);assert(m);let s=read(m[1]);
function edit(a,b,n=1){assert.equal(s.split(a).length-1,n,'v170 '+a.slice(0,120));s=s.split(a).join(b)}
function replaceFunction(a,b,source){const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);s=s.slice(0,i)+source+'\n '+s.slice(j);}
replaceFunction('async function rankQueue(){','async function rankRefresh(', '');
replaceFunction('function rankPanel(){','let traceSeq=0,',fs.readFileSync(path.join(__dirname,'rank170-runtime.js'),'utf8'));
edit("cred={code:value.room.code,id:value.id,secret:value.secret};","cred={code:value.room.code,id:value.id,secret:value.secret,...(value.ranked170?{ranked170:true}:{})};");
edit("if(op==='net-rank-rejoin'){","if(op==='net-rank-cancel170'){cancelRank170();return true;}if(op==='net-rank-rejoin'){");
edit("async function rankRefresh(force=false){if(!cred","async function rankRefresh(force=false){if(ranked170()){if(force||Date.now()-rankPollAt>=4000){rankPollAt=Date.now();await refreshRank170();}return;}if(!cred");
edit("async function selectLobbyModel(model){if(!cred","async function selectLobbyModel(model){if(ranked170()){if(model!=='kestrel')showError('Ranked aircraft is locked to Kestrel.');return;}if(!cred");
edit("async function rematch(){if(!cred||!isHost()||rankInfo?.ranked)return;","async function rematch(){if(!cred||!isHost()||rankInfo?.ranked||ranked170())return;");
edit("members=peers(),ranked=!!rankInfo?.ranked,cap=","members=peers(),ranked=ranked170()||!!rankInfo?.ranked,cap=");
edit("const modelFor=p=>rankLobbyModels","const modelFor=p=>ranked170()?'kestrel':rankLobbyModels");
edit("p.id===cred.id?rankProfile:null","p.id===cred.id?(ranked170()?rank170Profile?.profile:rankProfile):null");
edit("Ranked beta uses client simulation and trace validation, not an authoritative physics server.","Ranked uses the shared authoritative flight simulation.");
edit("async function leave(silent=false){\n  SHARED.close();","async function leave(silent=false){\n  if(ranked170()){try{await rpc('redline_rank170_cancel',{});sessionStorage.removeItem('redline170.queue');}catch{}}SHARED.close();");
edit("if(screen==='multiplayer')REDLINE_ONLINE.initRankMenu();","if(screen==='multiplayer'){REDLINE_ONLINE.initRankMenu();REDLINE_ONLINE.refreshRank170();}");
edit("return {get startSlot(){","return {refreshRank170,get ranked170(){return ranked170()},get startSlot(){");
edit("state.supportsFormats=h.formats===true","window.REDLINE_RANK170_AUTHORITY=h.rankedPolicy170===true;state.supportsFormats=h.formats===true");
edit("await ensureAuthority(view.course);\n   if(!state.supportedAirframes","await ensureAuthority(view.course);\n   if(credentials.ranked170&&(!window.REDLINE_RANK170_AUTHORITY||model!=='kestrel'))throw Error('Ranked authority or aircraft mismatch');state.ranked170=!!credentials.ranked170;state.roomCode170=credentials.code;\n   if(!state.supportedAirframes");
edit("if(m.protocol!==145||m.physicsRevision!==153||m.release!==156||m.id!==credentials.id||m.course!==state.course)","if(m.protocol!==145||m.physicsRevision!==153||m.release!==156||m.id!==credentials.id||m.course!==state.course||(credentials.ranked170&&m.ranked170!==true))");
edit("const fmt=state.supportsFormats?state.formatChoice:'full';if(!send('start',{format:fmt,bots:state.supportsBots?","const fmt=state.ranked170?'full':state.supportsFormats?state.formatChoice:'full';if(!send('start',{format:fmt,bots:!state.ranked170&&state.supportsBots?");
edit("function setModel(model){if(state.enabled&&state.connected){","function setModel(model){if(state.ranked170&&model!=='kestrel')throw Error('Ranked aircraft locked');if(state.enabled&&state.connected){");
edit("cred=saved;resuming=true;","cred=saved;if(ranked170()){redlineUI.config.model='kestrel';redlineUI.config.handlingMode='sport';redlineSyncAirframe();}resuming=true;");
edit("await SHARED.connect(cred,room,own()?.name||'PILOT',redlineActiveAirframe());","await SHARED.connect(cred,room,own()?.name||'PILOT',ranked170()?'kestrel':redlineActiveAirframe());",2);
edit("overlay.append(panel);document.body.append(overlay);\n   panel.querySelector('#rl145Leave')","overlay.append(panel);document.body.append(overlay);if(state.ranked170){const receipt=document.createElement('p');receipt.setAttribute('role','status');receipt.textContent='Waiting for authoritative ranked settlement…';panel.insertBefore(receipt,panel.querySelector('#rl145Leave'));let tries=0;const code=state.roomCode170;const verify=async()=>{if(!receipt.isConnected)return;try{const d=await window.REDLINE_SESSION159.rpc('redline_rank170_status');const x=d.history?.find(r=>r.room_code===code);if(x){receipt.textContent='VERIFIED RANKED RESULT · '+x.outcome.toUpperCase()+' · '+x.rating_before+' → '+x.rating_after+' RP';return;}if(d.queue?.state==='void'){receipt.textContent='Match incomplete or void. No rating change.';return;}}catch{}if(++tries<120)setTimeout(verify,3000);else receipt.textContent='Settlement pending. Check competitive history from multiplayer.';};verify();}\n   panel.querySelector('#rl145Leave')");
edit("// REDLINE v56 NAVIGATION: one shared world→canvas transform for course,","window.REDLINE_ONLINE=REDLINE_ONLINE;\n// REDLINE v56 NAVIGATION: one shared world→canvas transform for course,");
edit("room.stage!=='lobby'?'disabled':''}>${name}</button>","room.stage!=='lobby'||ranked170()?'disabled':''}>${name}</button>");
edit("GLOBAL RANKINGS / BETA","ARCHIVED SEASON ZERO RANKINGS");
const file='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';new vm.Script(s,{filename:file});write(file,s);if(file!==m[1])fs.unlinkSync(path.join(out,m[1]));html=html.replace(m[1],file);write('game.html',html);
console.log('V170_RANKED_FRONTEND_BUILD_PASS');
};