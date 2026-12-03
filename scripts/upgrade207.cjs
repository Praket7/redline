'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 function edit(s,a,b){assert.equal(s.split(a).length-1,1,'v207 anchor '+a.slice(0,100));return s.replace(a,()=>b);}
 // Quality recovery needs sustained headroom rather than a brief idle segment.
 let perf=read('performance.js');
 perf=edit(perf,'if(delta<=0)return {ratio,level,change:false};','if(!Number.isFinite(delta)||delta<=0||delta>1000){bad=good=0;return {ratio,level,change:false};}');
 perf=edit(perf,'else if(good>=80&&now-lastChange>=1500){ratio=Math.min(cap,ratio+.10);if(ratio>=cap-.02&&good>=80)level=Math.max(tier===\'performance\'?1:0,level-1);good=0;lastChange=now;change=true;}','else if(good>=240&&now-lastChange>=5000){const prev=ratio,oldLevel=level;if(ratio<cap-.02)ratio=Math.min(cap,ratio+.05);else if(level>(tier===\'performance\'?1:0))level--;good=0;lastChange=now;change=prev!==ratio||oldLevel!==level;}');
 perf=edit(perf,'ratio=Math.max(.50,ratio*.88);bad=0;lastChange=now;change=true;','ratio=Math.max(.50,ratio*.88);bad=0;lastChange=now;change=true;'); // preserve existing downward response
 new vm.Script(perf);write('performance.js',perf);
 // Temporary auth service or connectivity failures are not account revocations.
 let session=read('session159.js');
 session=edit(session,'refreshTimer=0,epoch=0;','refreshTimer=0,epoch=0,retryDelay=5000;');
 session=edit(session,'function schedule(){clearTimeout(refreshTimer);if(current)','function schedule(){retryDelay=5000;clearTimeout(refreshTimer);if(current)');
 session=edit(session,"else{status='unavailable';current=null;profile=null;notify();}return snapshot();","else{if(!(status==='authenticated'&&current?.expires_at>Date.now()/1000)){status='unavailable';current=null;profile=null;notify();}clearTimeout(refreshTimer);const retryEpoch=epoch;refreshTimer=setTimeout(()=>{if(retryEpoch===epoch&&status!=='guest'&&status!=='signedout')restore(true);},retryDelay);retryDelay=Math.min(60000,retryDelay*2);}return snapshot();");
 session=edit(session,"epoch++;sessionStorage.setItem(GUEST,'1');status='guest';","epoch++;clearTimeout(refreshTimer);sessionStorage.setItem(GUEST,'1');status='guest';");
 new vm.Script(session);write('session159.js',session);
 // A new room must not inherit a previous room's start timestamp or stale local pose.
 function net(s){
  s=edit(s,'if(!resuming)state.members=[];state.id=credentials.id;state.roomStart=view.started_at||state.roomStart||null;','if(!resuming){state.members=[];state.currentSelf=null;state.startTick=null;}state.id=credentials.id;state.roomStart=view.started_at||(resuming?state.roomStart:null)||null;');
  return s;
 }
 let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=net(read(old));
 let standalone=net(read('shared_world_client.js'));new vm.Script(standalone);write('shared_world_client.js',standalone);
 // Do not sample background-tab gaps as a GPU performance regression.
 s=edit(s,'    adaptQuality(n);','    if(!document.hidden)adaptQuality(n);');
 new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';
 write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
 console.log('V207_QUALITY_AUTH_ROOM_ISOLATION_PATCH_PASS');
};
