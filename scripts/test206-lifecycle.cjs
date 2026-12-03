'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let now=1000,healthCalls=0,clockId=0;const timers=new Map(),store=new Map(),sockets=[];
const later=(fn,delay,repeat=false)=>{const id=++clockId;timers.set(id,{fn,delay,at:now+delay,repeat});return id;};
const cancel=id=>timers.delete(id);
const flush=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
async function advance(ms){const end=now+ms;while(true){const next=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;const [id,t]=next;now=t.at;if(t.repeat)t.at+=t.delay;else timers.delete(id);t.fn();await flush();}now=end;await flush();}
class FakeSocket{
 static OPEN=1;static CLOSED=3;
 constructor(url){this.url=url;this.readyState=0;this.bufferedAmount=0;this.sent=[];sockets.push(this);}
 open(){this.readyState=1;this.onopen?.();}
 send(v){this.sent.push(JSON.parse(v));}
 receive(v){this.onmessage?.({data:JSON.stringify(v)});}
 close(code){if(this.readyState===3)return;this.readyState=3;this.closeCode=code;this.onclose?.();}
}
const window={REDLINE_AUTHORITY_WSS:'ws://localhost:8787/ws',REDLINE_COLLISION_HASHES:{grand:'g',iron:'i',frost:'f'}};
const ctx=vm.createContext({window,URL,location:{href:'http://localhost/'},WebSocket:FakeSocket,AbortController,
 performance:{now:()=>now},setTimeout:later,clearTimeout:cancel,setInterval:(fn,delay)=>later(fn,delay,true),clearInterval:cancel,
 sessionStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},document:{hidden:false,getElementById:()=>null},
 REDLINE_PREDICTION:{create:()=>({reset(){},reconcile(){return true;}})},REDLINE_FLIGHT:{},S:{remove(){}},console,
 fetch:async()=>{healthCalls++;return {ok:true,json:async()=>({ok:true,protocol:145,version:153,physicsRevision:153,courseRules:153,release:156,destructibleHazards:true,formats:true,bots:true,airframes:['kestrel'],maps:{grand:'g',iron:'i',frost:'f'}})};}});
const src=fs.readFileSync('dist159/shared_world_client.js','utf8');
vm.runInContext(src+'\nvar api=createRedlineSharedWorld();',ctx);
const api=ctx.api,c=(code,id='pilot')=>({code,id,secret:'fixture'}),v={course:'grand',started_at:'start1'};
const joined=(id='pilot',world='worldA',token='tokenA')=>({type:'joined',protocol:145,physicsRevision:153,release:156,id,course:'grand',host:true,world,ack:7,token});
const status=()=>api.diagnostics();
(async()=>{
 let a=api.connect(c('ROOMA'),v,'A','kestrel');let pa=a.then(()=>null,e=>e.message);await flush();assert.equal(sockets.length,1);
 let old=sockets[0],late=old.onmessage;
 let b=api.connect(c('ROOMB'),v,'A','kestrel');await flush();assert.match(await pa,/cancelled|superseded/);assert.equal(old.readyState,3);assert.equal(sockets.length,2);
 let ws=sockets[1];ws.open();assert.equal(ws.sent[0].room,'ROOMB');late?.({data:JSON.stringify(joined('pilot','old'))});assert.equal(api.connected,false);
 ws.receive(joined());await b;assert.equal(api.world,'worldA');assert.equal(status().joins,1);assert.equal(healthCalls,1);assert(status().healthCacheHits>=1);
 ws.bufferedAmount=70000;assert.throws(()=>api.start(),/Could not send/);assert.equal(status().backpressure,1);ws.bufferedAmount=0;api.start();assert.equal(ws.sent.at(-1).op,'start');
 api.racing=true;api.snapshots.push({tick:2});await advance(4000);assert.equal(ws.closeCode,4000);assert.equal(status().stalls,1);
 await advance(1000);let re=sockets.at(-1);assert.notEqual(re,ws);re.open();assert.equal(re.sent[0].token,'tokenA');re.receive(joined('pilot','worldA','tokenB'));await flush();assert.equal(api.connected,true);assert.equal(api.snapshots.length,0);assert.equal(status().reconnects,1);
 re.close(1006);api.close();await advance(10000);assert.equal(sockets.at(-1),re);assert.equal(api.enabled,false);
 let d=api.connect(c('ROOMC'),v,'A','kestrel');let pd=d.then(()=>null,e=>e.message);await flush();let pending=sockets.at(-1);pending.open();await advance(15001);assert.match(await pd,/handshake timed out/);assert.equal(pending.readyState,3);assert.equal(api.ws,null);
 api.close();
 let e=api.connect(c('ROOMD'),v,'A','kestrel');let pe=e.then(()=>null,x=>x.message);await flush();api.disconnect();assert.match(await pe,/cancelled|superseded/);assert.equal(api.ws,null);api.close();
 console.log('V206_LIFECYCLE_PASS',JSON.stringify({healthCalls,joins:status().joins,reconnects:status().reconnects,stalls:status().stalls,backpressure:status().backpressure,remainingTimers:timers.size}));
 assert.equal(timers.size,0);
})().catch(e=>{console.error(e);process.exitCode=1;});
