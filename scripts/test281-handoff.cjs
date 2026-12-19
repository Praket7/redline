'use strict';
/* REDLINE_DIST=dist159 node scripts/test281-handoff.cjs
 * Set REDLINE_BASELINE=1 to reproduce the previous launch bug with the same injected stall.
 * Network integrations are fixtures; Play → setup → Combat Race and actual graphics/input are not mocked.
 */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const dist=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),baseline=process.env.REDLINE_BASELINE==='1';
const stalls=process.env.REDLINE_STALL==='0'?0:3600;
const course=process.env.REDLINE_COURSE||'Iron Tide';
const entryWait=Number(process.env.REDLINE_ENTRY_WAIT||0), entryMotion=process.env.REDLINE_ENTRY_MOTION==='full', goStall=Number(process.env.REDLINE_GO_STALL||0);
const types={'.js':'text/javascript','.mjs':'text/javascript','.mp4':'video/mp4','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),name=u.pathname==='/'?'/index.html':u.pathname==='/game'?'/game.html':u.pathname;
 const file=path.resolve(dist,'.'+name);
 if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader'],...(!process.env.CHROME_PATH?{channel:'chrome'}:{})});
 try{
  const ctx=await browser.newContext({viewport:{width:1024,height:640},reducedMotion:entryMotion?'no-preference':'reduce'});
  await ctx.addInitScript(()=>{
   if(!location.pathname.includes('game'))return;
   const seen=window.__handoffTest={frames:[],coverLeaks:[],recoveryFrames:0,coverGaps:[],covers:0,arrivalFrames:0};
   const shown=id=>document.getElementById(id)?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
   let injected=false;
   function frame(){
    const covered=shown('rlBootCurtain')||shown('r277-race-start');
    const handoff=document.body?.matches('[data-r280-flight-handoff],[data-r277-race-starting]');
    if(handoff&&!injected&&window.reportRedlineError){injected=true;window.reportRedlineError(Error('Network error: optional service fixture'));}
    const arrival=document.body?.hasAttribute('data-r291-arrival')&&window.REDLINE_STAGE1_LAST_RENDER?.drawCalls>0;
    if(arrival&&!covered)seen.arrivalFrames++;
    if(handoff&&!covered&&!arrival&&seen.coverGaps.length<10)seen.coverGaps.push({at:Math.round(performance.now()),screen:document.body?.dataset.redlineScreen,start:document.body?.hasAttribute('data-r277-race-starting')});
    if(covered&&handoff){
     seen.covers++;
     for(const key of ['maphud','rlReticle','laserAimIndicator'])if(shown(key)&&seen.coverLeaks.length<25)seen.coverLeaks.push(key);
    }
    if(shown('rlRecoveryNotice'))seen.recoveryFrames++;
    if(!covered&&document.body?.dataset.redlineScreen==='race'){
     const val=shown('rlCountdown')?document.getElementById('rlCountdown').textContent.trim():null;
     if(seen.frames.at(-1)?.val!==val)seen.frames.push({val,at:Math.round(performance.now())});
    }
    requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
  });
  await ctx.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin!==base)return /supabase\.co$|onrender\.com$/.test(u.hostname)?route.fulfill({json:{ok:true}}):route.abort();
   if(entryWait&&u.pathname==='/iron-tide.pack')await new Promise(ok=>setTimeout(ok,entryWait));
   if(!/\/assets\/engine163\/[0-9a-f]{24}\.js$/.test(u.pathname)||(!stalls&&!goStall))return route.continue();
   // Hold only the first actual onscreen draw while its cover is armed. This
   // mimics a long synchronous render submission, without modifying the timer.
   const original=fs.readFileSync(path.join(dist,u.pathname.slice(1)),'utf8');
   const anchor='const tRender=performance.now();';
   assert.equal(original.split(anchor).length,2);
   const injected=`if(r277Start.active&&!window.__handoffTest.stalled){const start=performance.now();while(performance.now()-start<${stalls}){}window.__handoffTest.stalled=performance.now()-start;}if(${goStall}&&mode==='run'&&!window.__handoffTest.goStalled){const start=performance.now();while(performance.now()-start<${goStall}){}window.__handoffTest.goStalled=performance.now()-start;}`;
   return route.fulfill({body:original.replace(anchor,anchor+injected),contentType:'text/javascript'});
  });
  const page=await ctx.newPage(),errors=[],warnings=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')warnings.push(m.text().slice(0,160));});
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.locator('.r280-mode-picker [data-u172-mode=combat]').click();
  // Choose a different course from the guest default; the launch must take the real world-swap path.
  const courseButton=page.locator('[data-course]').filter({hasText:course}).first();
  await courseButton.click();
  assert.equal(await courseButton.getAttribute('aria-pressed'),'true');
  await page.locator('[data-op=launch]').click();
  if(entryWait){
   await page.waitForFunction(motion=>document.querySelector('#rlBootCurtain[data-r290-flight=iron]')?.checkVisibility()&&document.getElementById('r291-frame')?.hasAttribute('data-r292-hi'),entryMotion,{timeout:15000});
   const loading=await page.evaluate(()=>({title:document.querySelector('#r290-title').textContent,screen:document.body.dataset.redlineScreen,material:document.getElementById('r291-frame').dataset.r292Material,art:document.getElementById('r291-frame').style.getPropertyValue('--r292-wall'),slider:getComputedStyle(document.querySelector('.r291-slider i')).animationName}));
   assert.equal(loading.title,'Iron Tide');assert.equal(loading.material,'steel');assert.match(loading.art,/assets\/wall292\/steel\.webp/);if(entryMotion)assert.equal(loading.slider,'r291-scan');assert.notEqual(loading.screen,'race');
   if(process.env.REDLINE_ENTRY_SHOT)await page.screenshot({path:process.env.REDLINE_ENTRY_SHOT,timeout:8000});
   console.log('ENTRY292_REAL_HOLD',JSON.stringify(loading));
  }
  try{
   await page.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run'&&window.REDLINE_STAGE1_LAST_RENDER?.drawCalls>0,null,{timeout:60000});
   await page.waitForFunction(()=>window.__handoffTest.frames.some(f=>f.val==='GO'),null,{timeout:2000}).catch(()=>{});
  }catch(error){console.error(JSON.stringify({errors,warnings,debug:await page.evaluate(()=>({url:location.href,state:window.REDLINE_BOOT_PHASE,screen:document.body.dataset.redlineScreen,trace:window.__handoffTest,text:document.body.innerText.slice(0,220)}))}));throw error;}
  const first=await page.evaluate(()=>({trace:window.__handoffTest,course:window.REDLINE_PERFORMANCE?.world,chosen:redlineUI.config.course,mode:document.body.dataset.u172Race,drawCalls:window.REDLINE_STAGE1_LAST_RENDER.drawCalls,state:REDLINE_SIM_STATE().race}));
  console.log('REDLINE281_HANDOFF',JSON.stringify({first,errors,warnings}));
  if(process.env.REDLINE_SHOT)await page.screenshot({path:process.env.REDLINE_SHOT,timeout:10000});
  assert.equal(first.chosen,course==='Iron Tide'?'iron':'grand');
  assert.equal(first.mode,'combat');assert(first.trace.covers);
  if(stalls)assert(first.trace.stalled>=stalls);
  if(goStall)assert(first.trace.goStalled>=goStall);
  const digits=first.trace.frames.filter(f=>/^[1-4]$/.test(f.val));
  if(baseline){assert(!digits.some(f=>f.val==='2')&&!digits.some(f=>f.val==='1'),'expected old countdown to skip intermediate digits');assert(errors.some(e=>e.includes('user gesture')),'expected V280 unhandled pointer lock denial');return;}
  assert.deepEqual(errors,[]);
  assert.deepEqual(digits.map(f=>f.val),['3','2','1']);
  for(let i=1;i<digits.length;i++)assert(digits[i].at-digits[i-1].at>=850,'countdown raced and skipped readable time');
  assert(first.trace.frames.some(f=>f.val==='GO'));
  assert.deepEqual(first.trace.coverLeaks,[]);
  assert.deepEqual(first.trace.coverGaps,[],'No frame may lose both loading covers while handoff is pending');
  assert.equal(first.trace.recoveryFrames,0);
  await page.locator('canvas').filter({visible:true}).first().dblclick({position:{x:400,y:260}});
  await page.waitForFunction(()=>window.REDLINE_MOUSE_LOCK_STATUS?.().locked,null,{timeout:6000});
  const speed0=await page.evaluate(()=>REDLINE_SIM_STATE().craft.speed);
  await page.keyboard.down('w');
  try{await page.waitForFunction(s=>REDLINE_SIM_STATE()?.craft.speed>s+3,speed0,{timeout:6000});}
  finally{await page.keyboard.up('w');}
  await page.keyboard.press('Backspace');
  await page.waitForFunction(()=>window.__handoffTest.frames.filter(f=>f.val==='GO').length>=2,null,{timeout:6000});
  assert(await page.evaluate(()=>window.__handoffTest.frames.at(-2)?.val==='1'||window.__handoffTest.frames.at(-2)?.val==='GO'));
  console.log('REDLINE281_HANDOFF_PASS launch, countdown, throttle, restart');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
