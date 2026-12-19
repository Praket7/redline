'use strict';
// Native browser checks, with only remote identity/service responses replaced.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dist=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),shots=process.env.REDLINE_SCREENSHOTS;
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname,f=path.resolve(dist,'.'+(p==='/'?'/index.html':path.extname(p)?p:p+'.html'));
 if(!f.startsWith(dist+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
const save=(p,n)=>shots&&p.screenshot({path:path.join(shots,n+'.jpg'),quality:86,timeout:15000});
(async()=>{
 let browser;
 try{
  if(shots)fs.mkdirSync(shots,{recursive:true});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
  const ctx=await browser.newContext({viewport:{width:1440,height:810},reducedMotion:'reduce'});
  await ctx.addInitScript(()=>localStorage.setItem('redline159.auth',JSON.stringify({access_token:'solo-fixture',refresh_token:'solo-fixture',expires_at:Date.now()/1000+3600})));
  await ctx.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin===base)return route.continue();
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
   if(u.hostname==='gudzbisvhrvmduvbtcrh.supabase.co'){
    const body=u.pathname.endsWith('/user')?{id:'solo-fixture',email_confirmed_at:'2026-01-01'}:u.pathname.endsWith('redline_account_status_v128')?{linked:false}:u.pathname.endsWith('redline_career_summary_v159')?{xp:400,races:4}:{};
    return route.fulfill({json:body,headers});
   }
   if(u.hostname==='redline-shared-authority.onrender.com')return route.fulfill({json:{ok:true},headers});
   return route.abort();
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/',{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'Play',exact:true}).click();
  const play=p.locator('.r283-play'),cta=play.locator('[data-op=launch]');
  await cta.waitFor({timeout:40000});
  assert.equal(await play.getByRole('heading',{name:'Play',exact:true}).count(),1);
  assert.equal(await play.locator('[data-u172-mode]').count(),4);
  assert.equal(await play.locator('[data-course]').count(),4);
  for(const [w,h] of [[1440,810],[390,844],[568,320]]){
   await p.setViewportSize({width:w,height:h});await cta.scrollIntoViewIfNeeded();
   const fits=await cta.evaluate(el=>{const b=el.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return b.width>100&&b.height>=40&&b.right<=innerWidth&&b.left>=0&&el.contains(hit)&&document.documentElement.scrollWidth<=innerWidth;});
   assert(fits,'Play action did not fit on '+w+'×'+h);await save(p,'play-'+w);
  }
  await p.setViewportSize({width:1440,height:810});
  const switchCourse=async name=>{const tile=play.getByRole('button',{name,exact:true});await tile.click();assert.equal(await tile.getAttribute('aria-pressed'),'true');await play.getByRole('heading',{name,exact:true}).waitFor();};
  await switchCourse('Iron Tide');assert.equal(await play.getAttribute('data-r283-art'),'iron');
  assert.match(await play.locator('#v111CourseOverview').innerText(),/20 checkpoints/);
  const time=play.locator('[data-u172-mode=trial]');await time.focus();await p.keyboard.press('Enter');
  assert.equal(await time.getAttribute('aria-pressed'),'true');
  assert.equal(await time.evaluate(el=>el===document.activeElement),true,'keyboard focus dropped after mode rerender');
  assert.equal(await play.locator('details').count(),0,'Play hides setup in a disclosure');
  assert(await play.locator('.r283-options').isVisible());
  await play.locator('#rlS2Ghost').selectOption('best');await play.locator('#u172Aircraft').selectOption('spirit');
  await p.waitForFunction(()=>redlineUI.config.model==='spirit');
  assert(await play.locator('.r283-circuit-notes').isVisible());
  await play.locator('.r157-route-map').evaluate(i=>i.decode());assert.match(await play.locator('.r157-route-map').getAttribute('src'),/route-iron/);
  await switchCourse('Grand Gorge');assert.match(await play.locator('.r157-route-map').getAttribute('src'),/route-grand/);
  await play.locator('[data-u172-mode=free]').click();assert.equal(await cta.innerText(),'Start flight');
  await play.locator('[data-u172-mode=combat]').click();assert.equal(await cta.innerText(),'Enter race');
  // Independent menu fixture has no restored tab. Full release tests use its real nav.
  const nav=p.locator('.r280-shell nav').getByRole('button',{name:'Career',exact:true});
  if(await nav.count())await nav.click();else await p.evaluate(()=>redlineUI.show('career'));
  const career=p.locator('.r283-career');
  await career.getByRole('heading',{name:'Career',exact:true}).waitFor({timeout:10000});
  assert.equal(await career.getAttribute('data-r283-art'),'raven');
  const start=career.locator('.r283-primary');
  assert.equal(await start.getAttribute('data-s4-event'),'rookie-sprint');
  assert.match(await career.locator('.r283-bronze').innerText(),/1:40/);
  assert.equal(await career.locator('.r283-chapters li').count(),5);
  for(const [w,h] of [[1440,810],[390,844],[568,320]]){
   await p.setViewportSize({width:w,height:h});await start.scrollIntoViewIfNeeded();
   const fits=await start.evaluate(el=>{const b=el.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return b.width>100&&b.height>=40&&b.right<=innerWidth&&b.left>=0&&el.contains(hit)&&document.documentElement.scrollWidth<=innerWidth;});
   assert(fits,'Career action did not fit on '+w+'×'+h);await save(p,'career-'+w);
  }
  await p.setViewportSize({width:1440,height:810});
  const chapter=career.getByRole('button',{name:'Professional, Locked',exact:true});
  await chapter.click();
  assert.equal(await career.locator('details').count(),0);
  assert(await career.locator('.r280-career-schedule').isVisible());
  assert.equal(await career.locator('#r223-heading-1').evaluate(el=>el===document.activeElement),true);
  assert(await career.getByRole('button',{name:'Locked Into the Gorge',exact:true}).isDisabled());
  assert.equal(await career.locator('.r283-event-list li').count(),9);
  assert(await career.getByRole('heading',{name:'Cosmetic rewards'}).isVisible());
  await career.locator('#career166').filter({hasText:'400 verified XP'}).waitFor();
  assert.equal(await career.locator('.r224-fleet').count(),1);
  const progress=career.locator('aside.r280-career-progress'),fleet=career.locator('.r224-fleet');
  assert.equal(await progress.isVisible(),true);
  assert.equal(await career.locator('.r284-license strong').textContent(),'Rookie Division');
  assert.equal(await progress.locator('#r284-event-meter').evaluate(el=>el.value),0);
  assert((await progress.locator('#r284-event-meter').boundingBox()).width>90,'progress track has no width');
  assert.equal(await fleet.locator('[data-r224-craft=blade]').evaluate(el=>getComputedStyle(el).opacity),'1','locked craft details are too dim');
  assert.equal(await fleet.locator('[data-r224-craft]').count(),9);
  assert.equal(await fleet.locator('.r224-craft:visible').count(),9);
  assert.equal(await fleet.locator('[data-r224-craft]:not(:disabled)').count(),2);
  assert.match(await fleet.locator('[data-r224-craft=blade]').innerText(),/Clear Rookie/i);
  assert.match(await fleet.locator('[data-r224-craft=skycar]').textContent(),/21 medal points/i);
  const size=await progress.evaluate(el=>[el.getBoundingClientRect().left,el.closest('main').querySelector('.r284-career-event').getBoundingClientRect().right]);
  assert(size[0]>size[1],'Career progress is not on the right');
  const framing=await career.evaluate(el=>{
   const panel=el.querySelector('aside.r280-career-progress').getBoundingClientRect(),left=el.querySelector('.r284-career-event').getBoundingClientRect(),fleet=el.querySelector('.r224-fleet').getBoundingClientRect();
   return {center:left.left<innerWidth/2&&left.right>=innerWidth/2,aligned:Math.abs(panel.top-left.top)<2,full:fleet.width/innerWidth>.88};
  });
  assert.deepEqual(framing,{center:true,aligned:true,full:true});
  const scroll=await career.evaluate(el=>{const sc=el.closest('#rlScreens');sc.scrollTop=0;const film=el.querySelector('video'),r=film?.getBoundingClientRect();return r&&[r.x,r.y,r.width,r.height];});
  assert.deepEqual(scroll,[0,0,1440,810]);
  await p.mouse.move(2,440);await p.mouse.wheel(0,620);
  await p.waitForFunction(()=>document.querySelector('#rlScreens').scrollTop>100);
  assert.deepEqual(await career.locator('video').evaluate(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height];}),scroll);
  assert.equal(await career.locator('video').evaluate(v=>v.paused&&!v.currentSrc),true,'reduced motion fetched or played the film');
  const motion=career.getByRole('button',{name:'Play background'});
  await motion.click();await p.waitForFunction(()=>{const v=document.querySelector('.r283-career video');return v?.videoWidth>0&&v.currentTime>.1&&!v.paused;},null,{timeout:15000});
  await career.getByRole('button',{name:'Pause background'}).click();assert(await career.locator('video').evaluate(v=>v.paused));

  // Confirm selection stays in the real career store and the board updates from earned medals.
  const copper=fleet.locator('[data-r224-craft=copper]');
  await copper.scrollIntoViewIfNeeded();
  const scrollBefore=await p.locator('#rlScreens').evaluate(el=>el.scrollTop);
  await copper.focus();await p.keyboard.press('Enter');
  assert(Math.abs(await p.locator('#rlScreens').evaluate(el=>el.scrollTop)-scrollBefore)<4,'aircraft selection reset scroll');
  if(shots){await fleet.evaluate(el=>el.scrollIntoView({block:'start'}));await save(p,'career-aircraft');}
  assert.equal(await copper.getAttribute('aria-pressed'),'true');
  assert.equal(await copper.evaluate(el=>el===document.activeElement),true);
  const earlier=await p.evaluate(()=>{const key='redline_stage4_v1:solo-fixture',s=localStorage.getItem(key);const state=REDLINE_S4.status().data;state.medals={'rookie-sprint':1,'rookie-clash':1};localStorage.setItem(key,JSON.stringify(state));return s;});
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('nav[aria-label="Main navigation"] [data-op=career]').click({timeout:35000});
  assert.equal(await career.locator('.r284-license strong').textContent(),'Professional Division');
  assert.equal(await progress.locator('#r284-event-meter').evaluate(el=>el.value),2);
  assert.equal(await fleet.locator('[data-r224-craft=blade]').isEnabled(),true);
  assert.equal(await fleet.locator('[data-r224-craft=spirit]').isDisabled(),true);
  if(shots) await save(p,'career-professional');
  await p.evaluate(s=>{const key='redline_stage4_v1:solo-fixture';if(s===null)localStorage.removeItem(key);else localStorage.setItem(key,s);},earlier);
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('nav[aria-label="Main navigation"] [data-op=career]').click({timeout:35000});
  await career.getByRole('button',{name:'Play background'}).click();
  await career.getByRole('button',{name:'Pause background'}).waitFor();
  const filmHandle=await career.locator('video').elementHandle();
  assert.equal(await filmHandle.evaluate(v=>v.paused),false);
  await start.click();
  await p.waitForFunction(()=>document.body?.dataset.redlineScreen==='race'&&window.REDLINE_S4?.selection()?.id==='rookie-sprint'&&window.REDLINE_STAGE1_LAST_RENDER?.drawCalls>0,null,{timeout:60000});
  assert(await p.evaluate(()=>{const film=document.querySelector('.r286-career video');return !film||film.paused;}),'Career background is still playing in the race');
  const state=await p.evaluate(()=>({course:redlineUI.config.course,selection:REDLINE_S4.selection(),guest:REDLINE_SESSION159.snapshot().guest}));
  assert.equal(state.course,'raven');assert.equal(state.selection.mode,'trial');assert.equal(state.guest,false);
  assert.deepEqual(errors,[]);
  console.log('REDLINE_V283_SOLO_PASS',JSON.stringify({play:4,mobile:true,career:state,chapterCount:5}));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
