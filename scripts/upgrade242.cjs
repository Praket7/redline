'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v242 anchor '+a.slice(0,100));return s.replace(a,()=>b)};
 function patch(s){
  s=edit(s,"socketGeneration:0, remote:null","socketGeneration:0, capacity242:6,supports242:false,rtt242:null,jitter242:0,lastPacket242:0,ping242:null,nextPing242:0,nonce242:0,remote:null");
  s=edit(s,'state.supportedAirframes=cached.airframes;','state.supportedAirframes=cached.airframes;state.supports242=cached.supports242===true;');
  s=edit(s,'state.supportsFormats=h.formats===true','state.supports242=h.multiplayer242===true&&h.maxPilots===8;state.supportsFormats=h.formats===true');
  s=edit(s,'airframes:state.supportedAirframes});','airframes:state.supportedAirframes,supports242:state.supports242});');
  s=edit(s,'bufferedBytes:state.ws?.bufferedAmount||0','bufferedBytes:state.ws?.bufferedAmount||0,rttMs:state.rtt242===null?null:Math.round(state.rtt242),jitterMs:Math.round(state.jitter242),capacity:state.capacity242,interpolationMs:Math.round((6+Math.min(6,state.jitter242*.12))*1000/60)');
  s=edit(s,'state.ws=null;state.connected=false;state.status=','state.ws=null;state.connected=false;state.ping242=null;state.rtt242=null;state.lastPacket242=0;state.jitter242=0;state.status=');
  s=edit(s,'model,name,token,physicsRevision:153,release:156','model,name,token,physicsRevision:153,release:156,multiplayer242:state.supports242');
  s=edit(s,'state.id=m.id;state.host=m.host;state.world=m.world;state.seq=m.ack||0;','state.id=m.id;state.host=m.host;state.world=m.world;state.seq=m.ack||0;state.capacity242=Number.isInteger(m.capacity)&&m.capacity>=2&&m.capacity<=8?m.capacity:6;state.nextPing242=0;');
  s=edit(s,"if(joined&&m.type==='snapshot')onSnapshot(m);","if(joined&&m.type==='snapshot')onSnapshot(m);if(joined&&m.type==='pong242'&&state.ping242?.nonce===m.nonce){const rtt=gameNow()-state.ping242.at;if(rtt>=0&&rtt<10000)state.rtt242=state.rtt242===null?rtt:.8*state.rtt242+.2*rtt;state.ping242=null;}");
  s=edit(s,"if(!Array.isArray(msg.players)||msg.players.some(p=>!Array.isArray(p.p)||p.p.length!==3||!p.p.every(Number.isFinite)))return;","if(!Array.isArray(msg.players)||msg.players.length<1||msg.players.length>state.capacity242||new Set(msg.players.map(p=>p.id)).size!==msg.players.length||msg.players.some(p=>!Array.isArray(p.p)||p.p.length!==3||!p.p.every(Number.isFinite)))return;");
  s=edit(s,'state.format=fmt;state.gateTotal=total;state.tick=msg.tick;','const arrival242=gameNow();if(state.lastPacket242&&state.tick>=0){const error=Math.abs(arrival242-state.lastPacket242-(msg.tick-state.tick)*1000/60);state.jitter242=.88*state.jitter242+.12*Math.min(250,error);}state.lastPacket242=arrival242;state.format=fmt;state.gateTotal=total;state.tick=msg.tick;');
  s=edit(s,'const renderTick=state.tick-6+elapsed*60;','const renderTick=state.tick-(6+Math.min(6,state.jitter242*.12))+elapsed*60;');
  s=edit(s,'Math.max(0,6-state.members.filter(p=>!p.bot).length)','Math.max(0,state.capacity242-state.members.filter(p=>!p.bot).length)');
  s=edit(s,'const now=gameNow();\n   if(state.startTick!==null','const now=gameNow();if(state.connected&&state.supports242&&now>=state.nextPing242){state.nextPing242=now+3000;const nonce=(++state.nonce242)%2147483647;if(send("ping242",{nonce}))state.ping242={nonce,at:now};}\n   if(state.startTick!==null');
  return s;
 }
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=patch(read(old)),standalone=patch(read('shared_world_client.js'));
 s=edit(s,"if(state.ranked170&&model!=='kestrel')throw Error('Ranked aircraft locked');","if(state.ranked170&&model!==(state.rankedModel242||'kestrel'))throw Error('Ranked aircraft locked');");
 s=edit(s,'state.ranked170=!!credentials.ranked170;state.roomCode170=credentials.code;','state.ranked170=!!credentials.ranked170;state.rankedModel242=credentials.model||"kestrel";state.roomCode170=credentials.code;');
 s=edit(s,"const data=await rpc('redline_create_room_v150',{p_name:name,p_skin:redlineUI.config.skin,p_course:selected});","const data=await rpc(SHARED.supports242?'redline_create_room_v242':'redline_create_room_v150',{p_name:name,p_skin:redlineUI.config.skin,p_course:selected});");
 s=edit(s,'Math.max(0,6-(room.players||[]).length)','Math.max(0,cap-(room.players||[]).length)');
 s=edit(s,'const allReady=members.length>=2&&members.every(p=>p.ready&&p.online)','const allReady=members.length>=2&&members.length===(room.players||[]).length&&members.every(p=>p.ready&&p.online)');
 new vm.Script(standalone);write('shared_world_client.js',standalone);new vm.Script(s);
 const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));console.log('V242_MULTIPLAYER_CLIENT_PASS');
};
