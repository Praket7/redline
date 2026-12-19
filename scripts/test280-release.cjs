'use strict';
/* Local release regression only. Usage from repo:
 * REDLINE_DIST=/absolute/path/to/dist159 REDLINE_EVIDENCE=/tmp/redline280-release.json \
 *   node scripts/test280-release.cjs
 * REDLINE_RELEASE_CASE=intro, setup, keyboard, quick, weekly, or game limits runs while bisecting.
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict'), fs = require('node:fs');
const path = require('node:path'), http = require('node:http'), crypto = require('node:crypto');
const root = fs.realpathSync(process.env.REDLINE_DIST || 'dist159');
const target = process.env.REDLINE_RELEASE_CASE || 'all';
const save = process.env.REDLINE_EVIDENCE || '/tmp/redline280-release.json';
const imageDir = process.env.REDLINE_SCREENSHOTS;
if (imageDir) fs.mkdirSync(imageDir,{recursive:true});
const mime = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg'};
const server = http.createServer((req,res)=>{
  const u = new URL(req.url,'http://127.0.0.1'), file = path.resolve(root,'.'+(u.pathname==='/'?'/index.html':path.extname(u.pathname)?u.pathname:u.pathname+'.html'));
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});
  fs.createReadStream(file).pipe(res);
});
const publicOrigin=process.env.REDLINE_RELEASE_ORIGIN;
const timeout = Number(process.env.REDLINE_GATE_TIMEOUT || 35000);
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const engine = fs.readFileSync(path.join(root,'game.html'),'utf8').match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
const hashes = () => ({home:hash('index.html'),game:hash('game.html'),engine:engine?hash(engine):null});
const report = {root,target,hashes:hashes(),scope:(publicOrigin?'Deployed build':'Local build')+'. Chromium with account/authority fixtures; not multiplayer or field timings.',cases:{}};
let base, browser;
async function context(options={}, watch=false) {
  const c = await browser.newContext(options);
  // Application requests stay on the tested origin; external integrations return guest fixtures.
  await c.route('**/*',r=>{
    const url = new URL(r.request().url());
    if(url.origin===base) return r.continue(publicOrigin&&process.env.REDLINE_PREVIEW_COOKIE?{headers:{...r.request().headers(),cookie:process.env.REDLINE_PREVIEW_COOKIE}}:{});
    if(url.hostname==='redline-shared-authority.onrender.com') return r.fulfill({json:{ok:true}});
    if(url.hostname==='gudzbisvhrvmduvbtcrh.supabase.co') return r.fulfill({json:{}});
    return r.abort();
  });
  if(watch)await c.addInitScript(()=>{
    // A computed-visibility/hit-test sample at the refresh boundary, not a claim
    // about every compositor frame. It keeps only cover/ready boundary observations.
    const shown = el => !!(el && el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}));
    const tops = (el, top=null) => {
      if(!shown(el))return false;
      const r=el.getBoundingClientRect();
      if(r.width<1||r.height<1)return false;
      const x=r.left+r.width/2,y=r.top+r.height/2;
      if(!(x>=0&&x<innerWidth&&y>=0&&y<innerHeight))return false;
      const stack=document.elementsFromPoint(x,y);
      if(top){
        const overlayIndex=stack.findIndex(n=>top.contains(n));
        const own=stack.findIndex(n=>el.contains(n));
        if(overlayIndex>=0&&own>=0)return own<overlayIndex;
      }
      return el.contains(stack[0]);
    };
    window.__r280Observed={coverFrames:0,readyFrames:0,issues:[],states:[],countdown:[]};
    function tick(){
      const id = x=>document.getElementById(x), row=window.__r280Observed;
      const ready=id('r278-ready');
      const covers=[id('rlBootCurtain'),id('r277-race-start'),...document.querySelectorAll('[data-r280-cover]')].filter(shown);
      const overlay=covers.at(-1);
      const screen=document.body?.dataset.redlineScreen||null;
      const stage=String(window.REDLINE_BOOT_PHASE||'');
      const previous=row.states.at(-1);
      if(!previous||previous.screen!==screen||previous.stage!==stage||previous.cover!==Boolean(overlay)){
        if(row.states.length<80)row.states.push({t:Math.round(performance.now()),screen,stage,cover:!!overlay});
      }
      if(overlay&&!shown(ready)){
        row.coverFrames++;
        const menuTarget=[...document.querySelectorAll('#rlScreens button')].find(shown);
        const radar=id('radar'), hud=id('rlPersistent');
        // The radar has pointer-events:none; hit-testing alone cannot prove it painted.
        // Require computed hiding during a covered launch rather than trusting stacking order.
        const leaks=[['radar-exposed',shown(radar)],['hud-hit',tops(hud,overlay)],['menu-hit',tops(menuTarget,overlay)]].filter(x=>x[1]).map(x=>x[0]);
        if([...document.querySelectorAll('#rlScreens button')].some(el=>shown(el)&&el.tabIndex>=0&&!el.disabled&&!el.closest('[inert]')))leaks.push('menu-focus');
        if(leaks.length&&row.issues.length<30)row.issues.push({leaks,t:Math.round(performance.now()),screen,stage});
      }
      if(shown(ready))row.readyFrames++;
      const count=id('rlCountdown');
      const digit=!overlay&&!shown(ready)&&screen==='race'&&shown(count)?count.textContent.trim():'';
      if(/^(?:[1-3]|GO)$/.test(digit)&&!row.countdown.includes(digit))row.countdown.push(digit);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  const p = await c.newPage(), errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  return {c,p,errors};
}
async function capture(p,name) {
  if(imageDir)await p.screenshot({path:path.join(imageDir,name+'.png'),timeout:10000});
}
async function intro() {
  const v={width:1280,height:800};
  {
    const {c,p,errors}=await context({viewport:v,reducedMotion:'no-preference'});
    let letJSRun, sawJS=false;
    const barrier=new Promise(r=>{letJSRun=r;});
    await p.route(/\/landing274\.js(?:\?|$)/,async route=>{sawJS=true;await barrier;await route.continue().catch(()=>{});});
    try{
      await p.goto(base+'/',{waitUntil:'commit'});
      const play=p.locator('.attract-menu [data-target=course]');
      await play.waitFor({state:'attached',timeout});
      await p.waitForFunction(()=>document.querySelector('.attract-menu')?.getBoundingClientRect().width>=0,{},{timeout});
      // Barrier stalls the main JS, so this can see a flash that normal captures miss.
      await p.waitForTimeout(500);
      const early=await play.evaluate(el=>{
        const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return {visible:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),hit:!!(top&&el.contains(top)),inert:!!el.closest('[inert]'),hidden:!!el.closest('[aria-hidden="true"]')};
      });
      await p.keyboard.press('Tab');
      const focused=await p.evaluate(()=>!!document.activeElement?.closest('.attract'));
      report.cases.introCold={...early,focused,scriptHeld:sawJS};
      await capture(p,'cold-intro-script-held');
      assert(sawJS,'test did not hold the landing script');
      assert(!early.hit&&!focused,'wrong first paint/focus before intro: '+JSON.stringify({...early,focused}));
      letJSRun();
      const skip=p.getByRole('button',{name:'Skip intro'});
      await skip.waitFor({timeout});
      await capture(p,'intro-running');
      await skip.click();
      await p.getByRole('button',{name:'Play',exact:true}).waitFor({timeout});
      assert(await p.getByRole('button',{name:'Play',exact:true}).isEnabled());
      assert.deepEqual(errors,[]);
    }finally{letJSRun();await c.close();}
  }
  {
    const {c,p}=await context({viewport:v,reducedMotion:'no-preference'});
    let missing=false;
    await p.route(/\/landing274\.js(?:\?|$)/,route=>{missing=true;return route.abort();});
    try{
      const t=Date.now();
      await p.goto(base+'/',{waitUntil:'domcontentloaded'});
      await p.getByRole('button',{name:'Play',exact:true}).waitFor({timeout:6500});
      const safeLink=p.locator('#r280-entry-recovery a').or(p.locator('a#r280-entry-recovery')).first();
      await safeLink.waitFor({timeout:2500});
      const recovery=await safeLink.getAttribute('href');
      assert(recovery&&new URL(recovery,base).origin===base&&/\/game(?:\.html)?$/.test(new URL(recovery,base).pathname),'no local Race Setup escape '+recovery);
      assert(missing,'no main script request was aborted');
      assert.equal(await p.getByRole('button',{name:'Skip intro'}).count(),0);
      report.cases.missingLandingScript={showsHome:true,recovery,ms:Date.now()-t};
    }finally{await c.close();}
  }
  {
    const {c,p,errors}=await context({viewport:v,reducedMotion:'reduce'});
    try{
      await p.goto(base+'/',{waitUntil:'domcontentloaded'});
      await p.getByRole('button',{name:'Play',exact:true}).waitFor({timeout:5000});
      assert.equal(await p.getByRole('button',{name:'Skip intro'}).count(),0);
      assert.deepEqual(errors,[]);
      report.cases.reducedMotion={play:true,fullIntro:false};
    }finally{await c.close();}
  }
}
async function game(){
  if(['all','game','setup','keyboard'].includes(target)){
  const {c,p,errors}=await context({viewport:{width:1440,height:900},reducedMotion:'reduce'},true);
  try{
    await p.goto(base+'/',{waitUntil:'domcontentloaded'});
    await p.getByRole('button',{name:'Play',exact:true}).click();
    const enter=p.locator('[data-op=launch]');
    await enter.waitFor({timeout});
    // Enter on a named mode rebuilds Setup. Focus must stay on the replaced
    // control so the next Tab works without mouse input.
    const modeSelector='.r280-mode-picker button[data-u172-mode]';
    const initialMode=await p.locator(modeSelector+'[aria-pressed=true]').getAttribute('data-u172-mode');
    const trial=p.locator(modeSelector+'[data-u172-mode="trial"]');
    await trial.focus();await p.keyboard.press('Enter');
    await p.waitForFunction(()=>document.querySelector('.r280-mode-picker [data-u172-mode="trial"]')?.getAttribute('aria-pressed')==='true',{},{timeout:5000});
    assert.equal(await p.evaluate(()=>document.activeElement?.dataset.u172Mode),'trial','changing setup mode lost keyboard focus');
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>!!document.activeElement?.closest('#rlScreens')),true,'next Tab fell out of game menus');
    report.cases.keyboardMode={selected:'trial',focusRetained:true,nextTabInside:true};
    if(target!=='keyboard'&&initialMode&&initialMode!=='trial')await p.locator(modeSelector+'[data-u172-mode='+initialMode+']').press('Enter');
    report.cases.setup=[];
    for(const [width,height] of target==='keyboard'?[]:[[1440,900],[390,844],[568,320]]){
      await p.setViewportSize({width,height});
      await enter.scrollIntoViewIfNeeded();
      const layout=await enter.evaluate(el=>{
        const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {width:innerWidth,height:innerHeight,hit:!!(top&&el.contains(top)),inViewport:r.x>=-1&&r.right<=innerWidth+1&&r.y>=-1&&r.bottom<=innerHeight+1,buttonHeight:Math.round(r.height),overflow:document.documentElement.scrollWidth>innerWidth+1};
      });
      report.cases.setup.push(layout);
      await capture(p,'setup-'+width+'x'+height);
      assert(layout.hit&&layout.inViewport&&!layout.overflow&&layout.buttonHeight>=24,'Enter Race clipped or overlapped: '+JSON.stringify(layout));
    }
    assert.deepEqual(errors,[]);
  } finally {await c.close();}
  }
  for(const kind of ['quick','weekly'].filter(value=>['all','game',value].includes(target))){
    const {c,p,errors}=await context({viewport:{width:1440,height:900},reducedMotion:'reduce'},true);
    try{
      // Crane Run was the reproduced case with radar above the standard grid curtain.
      const week=Math.floor((Date.now()-Date.UTC(2024,0,1))/604800000);
      const crane=week-((week-2)%4+4)%4;
      // By default, reproduce the saved-course mismatch in both directions.
      // Set REDLINE_SAVED_COURSE=none to exercise a clean browser profile.
      const savedCourse=process.env.REDLINE_SAVED_COURSE||(kind==='quick'?'iron':'raven');
      if(savedCourse!=='none')await c.addInitScript(course=>{
        const key='redline_v16_options';
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({course}));
      },savedCourse);
      if(kind==='quick'){
        await p.goto(base+'/',{waitUntil:'domcontentloaded'});
        await p.getByRole('button',{name:'Quickplay',exact:true}).click();
      }else{
        // Direct weekly links are exercised with the same existing guest selection
        // as the repository's production replay test. No authenticated service is called.
        await c.addInitScript(()=>sessionStorage.setItem('redline159.guest','1'));
        await p.goto(base+'/game?weekly='+crane,{waitUntil:'commit'});
      }
      const autoQuick=kind==='quick'&&JSON.parse(fs.readFileSync(path.join(root,'FROST_VEIN_MANIFEST.json'),'utf8')).release.match(/^v29[123]-/);
      const ready=p.locator('#r278-ready:not([hidden])');
      try{
        const bootError=p.locator('#rlBootCurtain').getByText(/Unable to prepare circuit/);
        await Promise.race([autoQuick?p.waitForFunction(()=>window.__r280Observed?.countdown.includes('3'),null,{timeout}):ready.waitFor({timeout}),bootError.waitFor({timeout}).then(async()=>{throw Error(await bootError.textContent());})]);
      }catch(e){
        const detail=await p.evaluate(()=>({loc:location.href,three:window.THREE?.REVISION,iron:window.RL133_IRON,world:window.REDLINE_WORLD,phase:window.REDLINE_BOOT_PHASE,boot:document.querySelector('#rlBootCurtain')?.innerText,screen:window.redlineUI?.current,state:window.REDLINE_SIM_STATE?.()?.race,start:window.REDLINE_RACE_START277?.active,trace:window.__r280Observed,ready:document.querySelector('#r278-ready')?.outerHTML.slice(0,800),text:document.body?.innerText?.slice(0,500)})).catch(error=>({evaluationError:String(error)}));
        report.cases[kind]={readyFailure:detail,errors};console.error('UI280_READY_DIAGNOSTICS',JSON.stringify({kind,detail,errors}));await capture(p,'failed-ready-'+kind).catch(()=>{});throw e;
      }
      if(autoQuick)assert.equal(await ready.count(),0,'plain Quickplay must not show a confirmation button');
      else assert.equal((await p.locator('#r278-ready-title').textContent()).trim(),kind==='quick'?'Raven Sprint':'Crane Run');
      await p.waitForFunction(()=>window.REDLINE_RACE_START277?.active===false,{},{timeout});
      const observation=await p.evaluate(()=>({trace:window.__r280Observed,renderer:window.THREE?.REVISION,world:window.REDLINE_WORLD,screen:window.redlineUI?.current,phase:window.REDLINE_BOOT_PHASE,sim:window.REDLINE_SIM_STATE?.()?.race,locked:!!document.pointerLockElement}));
      report.cases[kind]=observation;
      await capture(p,'ready-'+kind);
      assert.equal(observation.screen,'race');
      assert.equal(observation.world,kind==='quick'?'raven':'iron');
      assert.equal(observation.renderer==='128',kind==='weekly','Three renderer must follow the requested route, not the saved course');
      assert.equal(observation.sim?.mode,'count');
      assert.equal(observation.sim?.elapsed,0);
      assert.equal(observation.locked,false);
      assert(observation.trace.coverFrames>0,'no launch cover actually sampled');
      assert.deepEqual(observation.trace.issues,[],'wrong screen visible/interactive during '+kind+' load: '+JSON.stringify(observation.trace.issues.slice(0,3)));
      if(kind==='quick'){
        if(!autoQuick)await p.getByRole('button',{name:'Start flight',exact:true}).click();
        await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run',{},{timeout:15000});
        await p.waitForFunction(()=>window.__r280Observed.countdown.includes('GO'),{},{timeout:3000});
        observation.countdown=await p.evaluate(()=>window.__r280Observed.countdown);
        assert.deepEqual(observation.countdown,['3','2','1','GO']);
        const craft0=await p.evaluate(()=>REDLINE_SIM_STATE().craft);
        await p.keyboard.down('w');
        try{await p.waitForFunction(before=>{const at=REDLINE_SIM_STATE().craft;return at.speed>3&&Math.hypot(at.x-before.x,at.z-before.z)>12},craft0,{timeout:12000});}
        finally{await p.keyboard.up('w');}
        observation.keyboard=await p.evaluate(()=>({speed:REDLINE_SIM_STATE().craft.speed,locked:!!document.pointerLockElement}));
        // A labeled synthetic finish drives production settlement, not a claim
        // of flying a complete race; real input was required above.
        await p.evaluate(()=>{
          mode='pause';REDLINE_S2.begin();lap=1;REDLINE_S2.capture(0,0,st.p,true);
          for(let g=1;g<=4;g++){for(let j=1;j<=40;j++){const t=(g-1)*10+j*.25;REDLINE_S2.capture(t,t,st.p,false);}REDLINE_S2.checkpoint(g,g*10,g*10,GP[g-1],10);}
          raceT=40;REDLINE_S2.finishLap(40,40,GP[3],[10,10,10,10]);REDLINE_S2.finish(40,GP[3]);
          if(!REDLINE_S2.summary().clean)throw Error('synthetic trace rejected');
          redlineUI.results();mode='done';
        });
        const retry=p.locator('[data-op=r278-retry],[data-op=retry]').filter({visible:true}).first();
        await retry.waitFor({timeout});
        await capture(p,'result-retry-fixture');
        await retry.click();
        await p.waitForFunction(()=>redlineUI.current==='race'&&REDLINE_SIM_STATE()?.race.mode==='run',{},{timeout:15000});
        observation.syntheticFinishRetry=true;
      }
      assert.deepEqual(errors,[]);
    }finally{await c.close();}
  }
}
(async()=>{
  if(publicOrigin)base=new URL(publicOrigin).origin;
  else {await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
  if(target==='all'||target==='intro')await intro();
  if(['all','game','setup','keyboard','quick','weekly'].includes(target))await game();
  assert(Object.keys(report.cases).length>0,'no test cases matched');
  assert.deepEqual(hashes(),report.hashes,'dist changed during the test; rerun after build is stable');
  report.pass=true;
  console.log('UI280_PASS',JSON.stringify(report));
})().catch(e=>{report.pass=false;report.error=String(e.stack||e);console.error('UI280_FAIL',report.error);process.exitCode=1;})
  .finally(async()=>{fs.writeFileSync(save,JSON.stringify(report,null,2));await browser?.close();server.close();});
