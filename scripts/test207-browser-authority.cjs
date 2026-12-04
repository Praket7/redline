'use strict';
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),assert=require('node:assert/strict'),fs=require('node:fs');
const authority=process.env.REDLINE_LOCAL_AUTHORITY||require('node:path').resolve(__dirname,'../../authority-test');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const models=['kestrel','blade','copper','spirit','delorean','podracer','apex','batmobile','skycar'];
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true});const report=[];
 async function phase(rooms,port){
  const child=spawn('/opt/homebrew/bin/python3',['server.py'],{cwd:authority,env:{...process.env,HOST:'127.0.0.1',PORT:String(port),REDLINE_REQUIRE_AUTH:'0',REDLINE_COLLISION_STRICT:'1',REDLINE_MAX_ROOMS:'2'},stdio:['ignore','pipe','pipe']});
  let logs='';for(const s of [child.stdout,child.stderr])s.on('data',d=>{logs=(logs+d).slice(-16000)});
  const contexts=[];const base='http://127.0.0.1:'+port,wsURL='ws://127.0.0.1:'+port+'/ws';
  try{
   let health;for(let i=0;i<80;i++){if(child.exitCode!==null)throw Error('authority exited '+logs);try{const r=await fetch(base+'/health153',{signal:AbortSignal.timeout(1000)});if(r.ok){health=await r.json();break}}catch{}await pause(250)}
   assert(health?.ok&&health.release===156&&health.authenticated===false&&health.airframes.length===9);
   async function open(client,token){
    return client.page.evaluate(({url,course,room,model,token})=>new Promise((resolve,reject)=>{
     const ws=new WebSocket(url),state={ws,joined:null,latest:null,count:0,nonmonotonic:0,error:null,started:false};window.testState=state;
     const t=setTimeout(()=>reject(Error('join timed out')),15000);
     ws.onopen=()=>ws.send(JSON.stringify({op:'join',course,room,model,physicsRevision:153,release:156,...(token?{token}:{})}));
     ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='joined'){clearTimeout(t);state.joined=m;resolve({id:m.id,world:m.world,host:m.host,accountBound:m.accountBound})}else if(m.type==='snapshot'){if(state.latest&&m.tick<=state.latest.tick)state.nonmonotonic++;state.latest=m;state.count++}else if(m.type==='started')state.started=true;else if(m.type==='error'){state.error=m.message;if(!state.joined){clearTimeout(t);reject(Error(m.message))}}};
     ws.onerror=()=>{clearTimeout(t);reject(Error('socket failure'))};ws.onclose=()=>{if(!state.joined){clearTimeout(t);reject(Error(state.error||'socket closed before join'))}};
    }),{url:wsURL,course:client.course,room:client.room,model:client.model,token});
   }
   const groups=[];
   for(const room of rooms){
    const clients=[];
    for(const model of room.models){const context=await browser.newContext();contexts.push(context);const page=await context.newPage();await page.goto(base);const client={context,page,course:room.course,room:room.code,model};client.join=await open(client);clients.push(client)}
    assert.equal(new Set(clients.map(c=>c.join.world)).size,1);assert(clients[0].join.host);groups.push(clients);
   }
   for(const group of groups)await group[0].page.evaluate(()=>testState.ws.send(JSON.stringify({op:'start',format:'full',bots:0})));
   for(const group of groups){
    await Promise.all(group.map(c=>c.page.waitForFunction(n=>testState.latest?.players.length===n&&testState.latest.startTick!==null&&testState.latest.tick>testState.latest.startTick,group.length,{timeout:20000})));
   }
   for(const group of groups)for(const c of group)await c.page.evaluate(()=>{let seq=0;window.inputTimer=setInterval(()=>{if(testState.ws.readyState===1)testState.ws.send(JSON.stringify({op:'input',input:{seq:++seq,throttle:1,boost:seq%60<15}}))},50)});
   await pause(3000);
   for(const group of groups){
    const victim=group[group.length-1];const before=await victim.page.evaluate(()=>({id:testState.joined.id,world:testState.joined.world,token:testState.joined.token,tick:testState.latest.tick}));
    await victim.page.evaluate(()=>{clearInterval(inputTimer);testState.ws.close()});await victim.context.setOffline(true);await pause(500);await victim.context.setOffline(false);
    const re=await open(victim,before.token);assert.equal(re.id,before.id);assert.equal(re.world,before.world);
    await victim.page.waitForFunction(t=>testState.latest?.tick>t,before.tick,{timeout:12000});
    const peers=await Promise.all(group.map(c=>c.page.evaluate(()=>({world:testState.latest.world,tick:testState.latest.tick,count:testState.count,players:testState.latest.players.map(p=>({id:p.id,model:p.model,speed:p.speed})),nonmonotonic:testState.nonmonotonic,error:testState.error}))));
    for(const x of peers){assert.equal(x.world,before.world);assert.equal(x.players.length,group.length);assert.equal(x.nonmonotonic,0);assert.equal(x.error,null)}
    assert(peers.some(x=>x.players.some(p=>p.speed>0)),'no authoritative movement');
    assert.deepEqual(new Set(peers[0].players.map(x=>x.model)),new Set(group.map(c=>c.model)));
    report.push({course:group[0].course,clients:group.length,models:group.map(c=>c.model),reconnect:true,tickSpread:Math.max(...peers.map(p=>p.tick))-Math.min(...peers.map(p=>p.tick)),snapshots:peers.map(p=>p.count),scope:'actual Chrome WebSockets; local authority; auth disabled; not full game render or ranked'});
   }
   console.log('BROWSER_AUTHORITY_PHASE_PASS',JSON.stringify({rooms:rooms.map(r=>[r.course,r.models.length]),total:rooms.reduce((n,r)=>n+r.models.length,0)}));
  }finally{for(const c of contexts)await c.close();if(child.exitCode===null){child.kill('SIGTERM');await Promise.race([new Promise(r=>child.once('exit',r)),pause(3000)]);if(child.exitCode===null)child.kill('SIGKILL')}}
 }
 try{
  await phase([{course:'grand',code:'T207GRAND',models:models.slice(0,2)}],8791);
  await phase([{course:'iron',code:'T207IRON',models:models.slice(2,6)}],8792);
  await phase([{course:'frost',code:'T207FROST',models:models.slice(5,9)},{course:'grand',code:'T207OTHER',models:models.slice(0,4)}],8793);
  fs.writeFileSync('evidence207/browser-authority.json',JSON.stringify(report,null,2));console.log('BROWSER_AUTHORITY_PASS',JSON.stringify(report.map(({course,clients,reconnect,tickSpread})=>({course,clients,reconnect,tickSpread}))));
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
