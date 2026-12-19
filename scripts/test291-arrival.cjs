'use strict';
/* Real-browser and WebGL arrival smoke. REDLINE_MODELS, REDLINE_COURSE and
 * REDLINE_VIEW optionally select variants; each input selects only fixture
 * pilot progress and preferences, then uses the real homepage and race setup. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const base=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),course=process.env.REDLINE_COURSE||'Grand Gorge';
const models=(process.env.REDLINE_MODELS||'kestrel').split(','),view=Number(process.env.REDLINE_VIEW||0),reduced=process.env.REDLINE_REDUCE==='1';
const kinds={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),n=u.pathname==='/'?'/index.html':u.pathname==='/game'?'/game.html':u.pathname,f=path.resolve(base,'.'+n);
 if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':kinds[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const origin='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const model of models){
  const c=await b.newContext({viewport:{width:1280,height:800},reducedMotion:reduced?'reduce':'no-preference'}),errors=[];
  await c.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===origin?route.continue():/supabase\.co$|onrender\.com$/.test(u.hostname)?route.fulfill({json:{ok:true}}):route.abort();});
  await c.addInitScript(({model,view})=>{
   if(!sessionStorage.getItem('entry291-fixture')){
    sessionStorage.setItem('entry291-fixture','1');
    const pref=JSON.parse(localStorage.getItem('redline_v16_options')||'{}');Object.assign(pref,{model,view,autoPointerLock:false,reducedMotion:false});localStorage.setItem('redline_v16_options',JSON.stringify(pref));
   }
   const m=window.__arrivalTest={frames:[],count:[],coverLeaks:[],draws:[]};let patched=false,last='';
   const shown=e=>e?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
   function sample(now){
    const d=window.REDLINE_ARRIVAL291?.();
    if(!patched&&d&&typeof Rn!=='undefined'&&typeof dr!=='undefined'){
     patched=true;const render=Rn.render;
     Rn.render=function(scene,camera){
      if(camera===cam&&!Rn.getRenderTarget()&&r291Arrival.active&&m.draws.length<200){
       m.draws.push({t:r291Arrival.t,camera:cam.position.toArray(),craft:dr.position.toArray(),grid:st.p.toArray(),model:redlineActiveAirframe(),visible:dr.visible});
      }
      return render.call(this,scene,camera);
     };
    }
    const v=shown(document.getElementById('rlCountdown'))?document.getElementById('rlCountdown').textContent.trim():'';
    if(v&&v!==last)m.count.push({v,now});last=v;
    if(d?.visible&&m.frames.length<200){
     const frame={now,p:d.progress,mode:window.REDLINE_SIM_STATE?.()?.race.mode,cover:shown(document.getElementById('rlBootCurtain')),model:d.airframe};
     m.frames.push(frame);if(v||frame.cover)m.coverLeaks.push(frame);
    }
    requestAnimationFrame(sample);
   }requestAnimationFrame(sample);
  },{model,view});
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'Play',exact:true}).click();
  await p.locator('.r280-mode-picker [data-u172-mode=combat]').click();
  await p.locator('[data-course]').filter({hasText:course}).first().click();await p.locator('[data-op=launch]').click();
  if(process.env.REDLINE_SHOTS&&!reduced){
   for(const [i,t] of [0.08,.41,.69].entries()){
    try{await p.waitForFunction(t=>{const x=window.REDLINE_ARRIVAL291?.();return x?.visible&&x.progress>=t;},t,{timeout:10000});await p.screenshot({path:path.join(process.env.REDLINE_SHOTS,model+'-'+i+'.png'),timeout:1800});}catch{}
   }
  }
  try {await p.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run'&&window.__arrivalTest.count.some(x=>x.v==='GO'),null,{timeout:48000});}
  catch(e){console.error('V291_ARRIVAL_DIAG',JSON.stringify({errors,diag:await p.evaluate(()=>({phase:window.REDLINE_BOOT_PHASE,screen:document.body.dataset.redlineScreen,state:window.REDLINE_SIM_STATE?.()?.race,status:window.REDLINE_ARRIVAL291?.(),seen:window.__arrivalTest?.frames?.length,counts:window.__arrivalTest?.count,cover:document.getElementById('rl161BootProgress')?.textContent}))}));throw e;}
  const rec=await p.evaluate(()=>({record:window.__arrivalTest,race:window.REDLINE_SIM_STATE(),model:redlineActiveAirframe(),finalCamera:cam.position.toArray(),finalRender:dr.position.toArray()}));
  const r=rec.record;assert.deepEqual(errors,[]);assert.equal(rec.model,model);
  assert.deepEqual(r.count.map(f=>f.v),['3','2','1','GO']);
  assert.deepEqual(r.coverLeaks,[]);assert(r.frames.every(f=>f.mode==='count'&&f.model===model));
  const ds=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  if(reduced){assert.equal(r.frames.length,0);assert.equal(r.draws.length,0);}
  else{
   assert(r.frames.length>5&&r.draws.length>6);assert(r.draws.some(x=>x.t===0));assert(r.draws.some(x=>x.t===1));
   const start=r.draws[0],end=r.draws.at(-1);
   assert(ds(start.craft,start.grid)>7);assert(ds(end.craft,end.grid)<3);
   assert(ds(start.camera,end.camera)>4);assert(r.draws.some(x=>x.t>.3&&x.t<.72&&x.visible));
   assert(r.draws.every(x=>Math.hypot(x.grid[0]-start.grid[0],x.grid[2]-start.grid[2])<.01));
   assert(r.count[0].now>=r.frames.at(-1).now);
  }
  await p.bringToFront();const initial=await p.evaluate(()=>window.REDLINE_SIM_STATE().craft);
  await p.keyboard.down('w');try{await p.waitForFunction(a=>{const s=window.REDLINE_SIM_STATE()?.craft;return s?.speed>4&&Math.hypot(s.x-a.x,s.z-a.z)>7},initial,{timeout:7000});}finally{await p.keyboard.up('w');}
  console.log('V291_ARRIVAL_BROWSER_PASS',JSON.stringify({course,model,view,reduced,arrivalFrames:r.frames.length,draws:r.draws.length,countdown:r.count.map(f=>f.v),first:r.draws[0],last:r.draws.at(-1),errors}));
  await c.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
