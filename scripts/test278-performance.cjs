'use strict';
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),a=require('node:assert/strict');
const publish=process.env.REDLINE_EVIDENCE||'/tmp/redline278-perf.json';
const srv=spawn('python3',['-m','http.server','8896','--bind','127.0.0.1','--directory','dist159']);
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
 const report=[];
 for(const target of process.env.CANDIDATE_ONLY?['http://127.0.0.1:8896/']:['https://redlin3.vercel.app/','http://127.0.0.1:8896/'])for(const slowdown of [1,4]){
  const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),p=await c.newPage(),s=await c.newCDPSession(p);
  p.on('pageerror',err=>console.error('[PAGE]',err.stack));p.on('console',m=>{if(m.type()==='error')console.error('[BROWSER]',m.text().slice(0,700));});
  await s.send('Emulation.setCPUThrottlingRate',{rate:slowdown});
  await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>r.fulfill({json:{}}));
  await p.goto(target,{waitUntil:'domcontentloaded'});const t=Date.now();await p.getByRole('button',{name:'Quickplay',exact:true}).click();
  try{await p.waitForFunction(()=>window.redlineUI?.current==='race'&&window.REDLINE_RACE_START277?.active===false||window.REDLINE_BOOT_PHASE==='ui-init-failed',{},{timeout:35000});}catch(e){console.error(await p.evaluate(()=>({url:location.href,phase:window.REDLINE_BOOT_PHASE,screen:window.redlineUI?.current,release:window.REDLINE_RELEASE,show:document.getElementById('r263Recovery')?.innerText?.slice(0,300),render:window.REDLINE_STAGE1_LAST_RENDER})));throw e;}const firstFrameMs=Date.now()-t;
  const version=await p.evaluate(()=>REDLINE_RELEASE);a.notEqual(await p.evaluate(()=>REDLINE_BOOT_PHASE),'ui-init-failed');
  if(version==='v278-mastery')await p.locator('[data-r278-start]').click();
  await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run',{},{timeout:15000});
  const timing=await p.evaluate(()=>new Promise(resolve=>{let last=0;const start=performance.now(),deltas=[];function frame(t){if(last)deltas.push(t-last);last=t;if(t-start<3200)requestAnimationFrame(frame);else{deltas.sort((a,b)=>a-b);const q=x=>deltas[Math.floor(deltas.length*x)]||0;resolve({median:q(.5),p95:q(.95),max:deltas.at(-1)||0,n:deltas.length,software:!!window.REDLINE_SOFTWARE161});}}requestAnimationFrame(frame);}));
  a(timing.n>5);report.push({version,slowdown,firstFrameMs,timing});console.log(JSON.stringify(report.at(-1)));await c.close();
 }
 fs.writeFileSync(publish,JSON.stringify({note:'One Mac, Chromium headless. Candidate is localhost; production is CDN. Do not compare their first-frame times as a network A/B.',report},null,2));
}finally{await b.close();srv.kill();}})().catch(e=>{console.error(e);srv.kill();process.exitCode=1})
