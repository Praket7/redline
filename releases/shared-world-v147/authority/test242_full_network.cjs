'use strict';
// Independent WebSocket pilots use only snapshots and legal flight commands.
// Accelerated testing is separate from wall-clock transport measurements.
const {spawn}=require('node:child_process'),assert=require('node:assert/strict'),{World}=require('./world.cjs'),F=require('./flight.cjs'),FLOW=require('./flow.cjs'),P=require('./pilot155.cjs'),RACE=require('./race155.cjs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),course=process.env.QA_COURSE||'grand',format=process.env.QA_FORMAT||'entry',count=Number(process.env.QA_COUNT||2),port=Number(process.env.QA_PORT||8796),url='http://127.0.0.1:'+port,timeout=Number(process.env.QA_SECONDS||160)*1000;
const child=spawn(process.env.QA_PYTHON||'python3',['server.py'],{cwd:__dirname,env:{...process.env,HOST:'127.0.0.1',PORT:String(port),REDLINE_REQUIRE_AUTH:'0',REDLINE_COLLISION_STRICT:'1'},stdio:['ignore','pipe','pipe']});let log='';for(const s of [child.stdout,child.stderr])s.on('data',b=>log=(log+b).slice(-8000));const clients=[];
const shadow=new World(course);shadow.wireRelease=156;shadow.capacity=8;shadow.format=RACE.format(course,shadow.route,format);
async function run(){
 let healthy=false;for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error(log);try{const h=await fetch(url+'/health153',{signal:AbortSignal.timeout(1000)}).then(r=>r.json());if(h.ok&&h.multiplayer242){healthy=true;break}}catch{}await sleep(100);}assert(healthy,'health');
 for(let i=0;i<count;i++){const ws=new WebSocket(url.replace('http:','ws:')+'/ws'),c={ws,seq:0,snap:null,ai:null,joined:null,ticks:0};clients.push(c);await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('join timeout '+log)),10000);ws.onopen=()=>ws.send(JSON.stringify({op:'join',room:'RACE242',course,model:'kestrel',name:'QA '+i,physicsRevision:153,release:156,multiplayer242:true}));ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='joined'){clearTimeout(timer);c.joined=m;resolve()}else if(m.type==='error'){c.error=m.message;clearTimeout(timer);reject(Error(m.message))}else if(m.type==='snapshot'){c.snap=m;c.ticks++;}};ws.onerror=()=>reject(Error('socket error'));});}
 assert.equal(new Set(clients.map(c=>c.joined.world)).size,1);clients[0].ws.send(JSON.stringify({op:'start',format,bots:0,difficulty:'club'}));
 const started=Date.now();let lastPrint=0,latest=null;
 while(Date.now()-started<timeout){
  latest=clients[0].snap;
  if(latest&&latest.startTick!==null&&latest.tick>latest.startTick){
    for(const c of clients){const m=c.snap;if(!m||m.tick<=m.startTick||c.ws.readyState!==1)continue;shadow.tick=m.tick;shadow.startTick=m.startTick;shadow.players.clear();
     for(const q of m.players){const f=F.decodeState(q.flight);assert(f);const flow=FLOW.create();flow.energy=q.flow.energy;for(const [k,v] of Object.entries(q.flow.cooldowns||{}))flow.ready[k]=m.tick+v;shadow.players.set(q.id,{...q,f,flow,shieldUntil:q.shield?m.tick+10:0,fireReady:Infinity});}
     const p=shadow.players.get(c.joined.id);if(!p||p.finished!==null)continue;if(!c.ai)c.ai=P.create(p,'club');let cmd=P.command(shadow,p,c.ai);const gate=shadow.format.gates[p.gates],pos=[p.f.x,p.f.y,p.f.z],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);if(c.lastGate!==p.gates){c.lastGate=p.gates;c.progressAt=m.tick;c.recoverUntil=0;}if(m.tick-c.progressAt>360&&Math.abs(p.speed)<8&&!c.recoverUntil)c.recoverUntil=m.tick+360;if(c.recoverUntil){const side=dot(sub(pos,gate.center),gate.normal);const target=gate.center.map((x,i)=>x-gate.normal[i]*38);target[1]+=8;const diff=sub(target,pos),heading=Math.atan2(-diff[0],-diff[2]);cmd={headingTarget:heading,lift:Math.max(-1,Math.min(1,diff[1]/16)),throttle:Math.hypot(diff[0],diff[2])>8?.25:0,brake:false};if(side< -20&&Math.hypot(...diff)<25||m.tick>c.recoverUntil){c.recoverUntil=0;c.progressAt=m.tick;c.ai=P.create(p,'club');}}for(const k of ['fire','emp','shield','reload','refuel'])delete cmd[k];
     c.ws.send(JSON.stringify({op:'input',input:{seq:++c.seq,...cmd}}));
    }
    if(latest.players.length===count&&latest.players.every(p=>Number.isFinite(p.finished)&&p.gates===latest.gateTotal)){assert(clients.every(c=>c.snap.world===latest.world));const rows=latest.players.map(p=>({slot:p.slot,gates:p.gates,finish:p.finished,bot:p.bot}));assert(rows.every(p=>!p.bot));console.log('V242_FULL_NETWORK_RACE_PASS',JSON.stringify({course,format,count,wallSeconds:(Date.now()-started)/1000,gateTotal:latest.gateTotal,rows}));return;}
    if(Date.now()-lastPrint>10000){lastPrint=Date.now();console.log('PROGRESS',course,format,Math.round((Date.now()-started)/1000),latest.players.map(p=>[p.slot,p.gates,Math.round(p.speed),p.finished]));}
  }
  await sleep(20);
 }
 throw Error('Race timeout '+JSON.stringify(latest?.players.map(p=>({slot:p.slot,gates:p.gates,finish:p.finished,p:p.p})))+' '+log);
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{for(const c of clients)c.ws.close();child.kill('SIGTERM');await sleep(500);if(child.exitCode===null)child.kill('SIGKILL');});
