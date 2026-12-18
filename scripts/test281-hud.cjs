'use strict';
/* Run the built game in Chromium, serving local content and mocking external accounts only. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const screenshots=process.env.REDLINE_SCREENSHOTS,touch=process.env.REDLINE_HUD_TOUCH==='1';
if(screenshots)fs.mkdirSync(screenshots,{recursive:true});
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),name=url.pathname==='/'?'/index.html':path.extname(url.pathname)?url.pathname:url.pathname+'.html';
 const f=path.resolve(root,'.'+name);
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 let browser;
 const diagnostics=[];
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
  const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  await context.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin===base)return r.continue();
   if(u.hostname==='redline-shared-authority.onrender.com')return r.fulfill({json:{ok:true}});
   if(u.hostname.endsWith('.supabase.co'))return r.fulfill({json:{}});
   return r.abort();
  });
  const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  async function start(kind){
   await p.goto(base+'/',{waitUntil:'domcontentloaded'});
   await p.getByRole('button',{name:'Play',exact:true}).click();
   await p.locator('[data-u172-mode='+kind+']').click();
   await p.locator('[data-op=launch]').click();
   await p.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run'||document.querySelector('#r278-ready:not([hidden])')?.checkVisibility(),{}, {timeout:40000});
   if(await p.locator('#r278-ready:not([hidden])').isVisible())await p.locator('[data-r278-start]').click();
   await p.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run',{}, {timeout:20000});
  }
  if(touch){
   await start('free');
   const mobile=await p.evaluate(()=>{
    const e=document.getElementById('r281-end-flight'),controls=document.getElementById('rl48TouchControls');
    const r=e.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {touch:document.body.classList.contains('r267-mobile'),touchControls:controls.checkVisibility({checkOpacity:true}),height:r.height,hit:top===e||e.contains(top),controlsTop:controls.querySelector('.r267-telemetry').getBoundingClientRect().top,buttonBottom:r.bottom};
   });
   assert(mobile.touch&&mobile.touchControls&&mobile.height>=44&&mobile.hit&&mobile.buttonBottom<mobile.controlsTop,JSON.stringify(mobile));
   if(screenshots)await p.screenshot({path:path.join(screenshots,'mobile-free.png')});
   await p.getByRole('button',{name:'End flight',exact:true}).tap();
   await p.waitForFunction(()=>document.body.dataset.redlineScreen==='results',{},{timeout:12000});
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({mobile,endFlight:'results',errors},null,2));
   return;
  }
  await start('combat');
  // The countdown, including GO, owns the center until the sight returns.
  await p.waitForFunction(()=>getComputedStyle(document.getElementById('rlCountdown')).display==='none',{},{timeout:5000});
  await p.evaluate(()=>redlineUI.setHudMode('tactical'));
  await p.locator('#rlFlowModule').waitFor({timeout:5000});
  if(await p.evaluate(()=>window.REDLINE_RELEASE==='v282-native-flight')){
   const top=p.locator('#rlGameButtons button:visible');
   assert.deepEqual((await top.allTextContents()).map(s=>s.trim().split(/\s/)[0]),['View','Restart','Settings']);
   for(const el of await top.all()){
    const fill=await el.evaluate(b=>{const s=getComputedStyle(b);return [s.backgroundColor,s.backgroundImage,s.boxShadow];});
    assert.deepEqual(fill,['rgba(0, 0, 0, 0)','none','none']);
   }
   const flow=p.locator('#rlFlowModule');
   assert.equal(await flow.locator('.rl-flow-actions').isVisible(),false);
   await flow.focus();
   assert.equal(await flow.locator('.rl-flow-actions').isVisible(),true,'keyboard could not reveal tactical controls');
   await flow.evaluate(el=>el.blur());
  }
  // Fails on V280 when the persistent "Combat / Local Event" objective is shown on each frame.
  await p.waitForFunction(()=>document.querySelectorAll('#rlPositions .rl-pos-row').length>=3);
  assert.equal(await p.locator('#s4LiveObjective').count(),0,'persistent Local Event objective still occupies the center');
  assert.equal(await p.locator('#r188-threat,#r229Threat').count(),0,'legacy combat notification elements still exist');
  const threat=await p.evaluate(()=>{
   const soon=CLASH.bots.find(b=>b.mesh.visible);
   const previous={telegraphT:soon.telegraphT,targetBot:soon.targetBot,lockCommitted:soon.lockCommitted};
   Object.assign(soon,{telegraphT:.05,targetBot:null,lockCommitted:true});
   r229ThreatDraw(true);
   const el=document.getElementById('r281-threat-cue'),cue={side:el.dataset.side,committed:el.hasAttribute('data-committed'),visible:el.checkVisibility()};
   Object.assign(soon,previous);r229ThreatDraw(false);cue.cleared=el.hidden;
   return cue;
  });
  assert.match(threat.side,/^(left|right|ahead|behind)$/);
  assert(threat.committed&&threat.visible&&threat.cleared);
  for(const [width,height] of [[1440,900],[900,640],[568,320],[390,844]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(200);
   const d=await p.evaluate(()=>{
    const node=id=>document.getElementById(id);
    const rect=id=>{const e=node(id),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,shown:e.checkVisibility({checkVisibilityCSS:true,checkOpacity:true})};};
    return {mobile:document.body.classList.contains('r267-mobile'),width:innerWidth,height:innerHeight,timing:rect('v111TimingStack'),map:rect('maphud'),toolbar:rect('rlGameButtons'),flow:rect('rlFlowModule'),speed:rect('rlSpeedBox'),rows:document.querySelectorAll('.rl-pos-row').length,rowEdge:getComputedStyle(document.querySelector('.rl-pos-row')).borderLeftWidth,lap:node('rlLapTotal').textContent,gate:node('rlSprintSplit').textContent};
   });
   diagnostics.push(d);
   const overlaps=(a,b)=>a.shown&&b.shown&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
   assert(d.rows>=3&&d.rows<=(width>=900&&height>=620?5:3),'standings crowd '+JSON.stringify(d));
   assert(!overlaps(d.map,d.toolbar)&&!overlaps(d.timing,d.toolbar)&&!overlaps(d.speed,d.flow)&&!overlaps(d.timing,d.speed)&&!overlaps(d.map,d.flow),'HUD components overlap '+JSON.stringify(d));
   assert(d.map.w<=145&&d.speed.w<=180&&d.flow.w<=226&&d.rowEdge==='0px','HUD footprints '+JSON.stringify(d));
   assert.match(d.lap,/^of \d+$/);assert.match(d.gate,/^GATE \d+ of \d+/);
   if(screenshots)await p.screenshot({path:path.join(screenshots,'combat-'+width+'x'+height+'.png'),timeout:15000});
  }
  await p.setViewportSize({width:1280,height:820});
  await start('free');
  const end=p.getByRole('button',{name:'End flight',exact:true});
  await end.waitFor({timeout:10000});
  // Pointer lock can hide the mouse cursor; use the in-game keyboard activation.
  await end.press('Enter');
  await p.waitForFunction(()=>document.body.dataset.redlineScreen==='results',{},{timeout:12000});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({threat,layouts:diagnostics,endFlight:'results',errors},null,2));
 }catch(e){console.error(JSON.stringify(diagnostics));throw e;}finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
