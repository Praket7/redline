'use strict';
/* Same browser, route, settings and input for each sample. Fixture networking
 * only; the actual WebGL renderer, physics, opponents, and HUD all run. */
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const roots=JSON.parse(process.env.REDLINE_FRAME_BUILDS||'["dist159"]');
const scenes=JSON.parse(process.env.REDLINE_FRAME_SCENES||'[{"course":"Iron Tide","slowdown":1},{"course":"Grand Gorge","slowdown":1},{"course":"Grand Gorge","slowdown":4}]');
const probeMs=Number(process.env.REDLINE_FRAME_MS||7500),shot=process.env.REDLINE_FRAME_SHOT;
let root;const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((q,r)=>{const u=new URL(q.url,'http://localhost'),file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':path.extname(u.pathname)?u.pathname:u.pathname+'.html'));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.writeHead(404).end();const size=fs.statSync(file).size;r.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':size});fs.createReadStream(file).pipe(r);});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 const reports=[];
 try{for(const sc of scenes)for(const d of roots){
  root=fs.realpathSync(d);
  const ctx=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});
  const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[],failures=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/initialization failed|runtime exception/.test(m.text()))failures.push(m.text());});
  await ctx.addInitScript(({preset,view})=>{let seed=0x8a34db20;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);if(!sessionStorage.getItem('r289.seed')){sessionStorage.setItem('r289.seed','1');localStorage.setItem('redline_graphics_preset',preset);localStorage.setItem('redline_v16_options',JSON.stringify({course:'grand',model:'kestrel',bots:7,autoPointerLock:false,reducedMotion:true,view,handlingMode:'sport',v261SportDefault:true}));}},{preset:sc.preset||'balanced',view:sc.view||0});
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base?r.continue():/supabase\.co$|onrender\.com$/.test(u.hostname)?r.fulfill({json:{ok:true}}):r.abort();});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:sc.slowdown||1});
  await p.goto(base+'/',{waitUntil:'domcontentloaded'});
  if(sc.course==='Quickplay'){
   await p.getByRole('button',{name:'Quickplay',exact:true}).click();
   await p.waitForFunction(()=>window.redlineUI?.current==='race'&&!window.REDLINE_RACE_START277?.active,null,{timeout:60000});
   if(await p.locator('[data-r278-start]').isVisible())await p.locator('[data-r278-start]').click();
  }else{
   await p.getByRole('button',{name:'Play',exact:true}).click();
   await p.locator('.r283-play [data-r283-track]').filter({hasText:sc.course}).click();
   await p.locator('[data-op=launch]').click();
  }
  try{await p.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run',null,{timeout:60000});}catch(e){console.error(await p.evaluate(()=>({phase:window.REDLINE_BOOT_PHASE,screen:window.redlineUI?.current,error:document.getElementById('rl161BootProgress')?.textContent})));throw e;}
  if(process.env.REDLINE_FRAME_PROFILE){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1000});await cdp.send('Profiler.start');}
  if(shot)await p.screenshot({path:shot,timeout:12000});
  await p.keyboard.down('w');
  const m=await p.evaluate(ms=>new Promise(resolve=>{
   const times=[],draw=[],update=[],render=[],triangles=[],calls=[],gpu=[];
   const gl=Rn.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
   const original=Rn.render;let count=0;const queue=[];
   // Sparse async GPU measurements; never block for an unfinished query.
   if(timer)Rn.render=function(...args){
    const previous=queue[0];if(previous&&gl.getQueryParameter(previous,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu.push(gl.getQueryParameter(previous,gl.QUERY_RESULT)/1e6);gl.deleteQuery(queue.shift());}
    if(queue.length>3||++count%10)return original.apply(this,args);
    const q=gl.createQuery();if(!q)return original.apply(this,args);gl.beginQuery(timer.TIME_ELAPSED_EXT,q);
    try{return original.apply(this,args);}finally{gl.endQuery(timer.TIME_ELAPSED_EXT);queue.push(q);}
   };
   const start=performance.now(),initial=REDLINE_SIM_DIAGNOSTICS(),initialRender=window.REDLINE_STAGE1_LAST_RENDER?.frame;
   let last=0,prev=window.REDLINE_STAGE1_LAST_RENDER,first=0;
   function tick(now){
    if(!first)first=now;
    if(last)times.push(now-last);last=now;
    const r=window.REDLINE_STAGE1_LAST_RENDER;
    if(r&&r.frame!==prev?.frame){
     if(prev&&Number.isFinite(prev.drawTime))draw.push(r.drawTime-prev.drawTime);
     prev=r;render.push(r.renderCPUms);update.push(r.updateCPUms);triangles.push(r.triangles);calls.push(r.drawCalls);
    }
    if(now-start<ms)return requestAnimationFrame(tick);
    Rn.render=original;queue.forEach(q=>gl.deleteQuery(q));
    const q=(a,f)=>a.length?a.slice().sort((a,b)=>a-b)[Math.floor((a.length-1)*f)]:null;
    const stat=a=>({median:q(a,.5),p95:q(a,.95),p99:q(a,.99),max:q(a,1),slow:a.filter(n=>n>=33.34).length,n:a.length});
    const end=REDLINE_SIM_DIAGNOSTICS();
    resolve({release:REDLINE_RELEASE,course:REDLINE_WORLD,mode:REDLINE_SIM_STATE().race.mode,hardware:!REDLINE_SOFTWARE161,quality:qualityTier,stats:REDLINE_PERFORMANCE,frame:stat(times),paint:stat(draw),update:stat(update),submit:stat(render),triangles:stat(triangles),calls:stat(calls),gpu:stat(gpu),elapsed:now-first,draws:prev?.frame-initialRender,ticks:end.ticks-initial.ticks,hz:end.hz,droppedSeconds:end.droppedSeconds-initial.droppedSeconds,renderCounters:REDLINE_PERF248()});
   }requestAnimationFrame(tick);
  }),probeMs);
  await p.keyboard.up('w');
  m.iron=await p.evaluate(()=>window.REDLINE_IRON_METRICS?.());
  if(process.env.REDLINE_FRAME_EXACT&&m.course==='grand'&&m.release.startsWith('v289')){
   m.cliff=await p.evaluate(()=>{
    let seed=37381;const v=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    let hits=0,checked=0,sweeps=0;
    for(let j=0;j<12000;j++){
     const k=Math.floor(v()*PX.length),x=PX[k]+(v()-.5)*420,z=PZ[k]+(v()-.5)*420,y=gh(x,z)+v()*130-18;
     const p=new THREE.Vector3(x,y,z),prior=p.clone().add(new THREE.Vector3(v()*5,0,v()*5)),r=1+v()*12;
     const hit=!!CLIFF_COLLIDER.contact(p,r,prior);
     if(CLIFF_COLLIDER.blocked(p,r,prior)!==hit)throw new Error('Rival clearance disagreement '+[x,y,z,r]);
     if(j%3===0){
      const end=p.clone().add(new THREE.Vector3((v()-.5)*40,(v()-.5)*14,(v()-.5)*40));
      const candidates=CLIFF_COLLIDER.probeSweep(p,end,r);
      if(candidates)for(let n=0;n<=10;n++){
       const q=p.clone().lerp(end,n/10);
       if(CLIFF_COLLIDER.blocked(q,r,p,candidates)!==!!CLIFF_COLLIDER.contact(q,r,p))throw new Error('Rival swept candidate disagreement');
       sweeps++;
      }
     }
     hits+=+hit;checked++;
    }
    return {hits,checked,sweeps};
   });
   assert(m.cliff.hits>20&&m.cliff.checked-m.cliff.hits>20);
  }
  if(process.env.REDLINE_FRAME_PROFILE){const {profile}=await cdp.send('Profiler.stop');fs.writeFileSync(process.env.REDLINE_FRAME_PROFILE+'-'+reports.length+'.cpuprofile',JSON.stringify(profile));}
  assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);assert.equal(m.hz,60);assert(m.draws>10&&m.ticks>30);
  const record={fixture:d,scenario:sc,...m};reports.push(record);console.log(JSON.stringify(record));await ctx.close();
 }}finally{await browser.close();await new Promise(r=>server.close(r));}
 if(process.env.REDLINE_FRAME_RESULTS)fs.writeFileSync(process.env.REDLINE_FRAME_RESULTS,JSON.stringify(reports,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
