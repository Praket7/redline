'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),a=require('node:assert/strict');
const publish=process.env.REDLINE_EVIDENCE||'/tmp/redline278-perf.json';
let root=path.resolve('dist159');const mime={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),n=u.pathname==='/'?'/index.html':u.pathname,f=path.resolve(root,'.'+n);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const local='http://127.0.0.1:'+srv.address().port;const b=await chromium.launch({channel:'chrome'});try{
 const report=[];
 const compare=!!process.env.BENCH_BASE, candidate=path.resolve('dist159');
 const targets=compare?[process.env.BENCH_BASE,candidate,process.env.BENCH_BASE,candidate]:process.env.CANDIDATE_ONLY?[local+'/']:['https://redlin3.vercel.app/',local+'/'];
 for(const target of targets)for(const slowdown of compare?[4]:[1,4]){
  root=compare?path.resolve(target):candidate;
  const url=compare?local+'/':target;
  const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),p=await c.newPage(),s=await c.newCDPSession(p);
  p.on('pageerror',err=>console.error('[PAGE]',err.stack));p.on('console',m=>{if(m.type()==='error')console.error('[BROWSER]',m.text().slice(0,700));});
  await s.send('Emulation.setCPUThrottlingRate',{rate:slowdown});
  await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>r.fulfill({json:{}}));
  await p.goto(url,{waitUntil:'domcontentloaded'});const t=Date.now();await p.getByRole('button',{name:'Quickplay',exact:true}).click();
  try{await p.waitForFunction(()=>window.redlineUI?.current==='race'&&window.REDLINE_RACE_START277?.active===false||window.REDLINE_BOOT_PHASE==='ui-init-failed',{},{timeout:35000});}catch(e){console.error(await p.evaluate(()=>({url:location.href,phase:window.REDLINE_BOOT_PHASE,screen:window.redlineUI?.current,release:window.REDLINE_RELEASE,show:document.getElementById('r263Recovery')?.innerText?.slice(0,300),render:window.REDLINE_STAGE1_LAST_RENDER})));throw e;}const firstFrameMs=Date.now()-t;
  const version=await p.evaluate(()=>REDLINE_RELEASE);a.notEqual(await p.evaluate(()=>REDLINE_BOOT_PHASE),'ui-init-failed');
  const startButton=p.locator('[data-r278-start]');if(await startButton.isVisible())await startButton.click();
  await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run',{},{timeout:15000});
  const timing=await p.evaluate(()=>new Promise(resolve=>{let last=0,drawAt=0,drawId=-1;const paints=[];const start=performance.now(),deltas=[];function frame(t){if(last)deltas.push(t-last);last=t;const m=window.REDLINE_STAGE1_LAST_RENDER;if(m?.frame!==undefined&&drawId!==m.frame){if(drawAt)paints.push(m.drawTime-drawAt);drawAt=m.drawTime;drawId=m.frame;}if(t-start<3200)requestAnimationFrame(frame);else{deltas.sort((a,b)=>a-b);paints.sort((a,b)=>a-b);const q=x=>deltas[Math.floor(deltas.length*x)]||0;resolve({median:q(.5),p95:q(.95),max:deltas.at(-1)||0,n:deltas.length,draws:paints.length,drawP95:paints[Math.floor(paints.length*.95)]??null,baked:!!window.REDLINE_TERRAIN279&&typeof r279Baked!=='undefined'&&!!r279Baked,software:!!window.REDLINE_SOFTWARE161,render:window.REDLINE_STAGE1_LAST_RENDER,profile:window.REDLINE_V42_PROFILE,perf:window.REDLINE_PERFORMANCE,terrain:window.REDLINE_TERRAIN279});}}requestAnimationFrame(frame);}));
  a(timing.n>5);report.push({version,slowdown,firstFrameMs,timing});console.log(JSON.stringify(report.at(-1)));await c.close();
 }
 fs.writeFileSync(publish,JSON.stringify({note:compare?'Two interleaved fresh contexts per build at simulated 4× CPU slowdown, on the same Mac and HTTP server. Not a mobile or real-network benchmark.':'One Mac, Chromium headless. Candidate is localhost; production is CDN. Do not compare their first-frame times as a network A/B.',report},null,2));
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);srv.close();process.exitCode=1})
