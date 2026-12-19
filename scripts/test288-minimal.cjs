'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dir=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),shots=process.env.REDLINE_SCREENSHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((q,r)=>{
 const name=new URL(q.url,'http://localhost').pathname,file=path.resolve(dir,'.'+(name==='/'?'/index.html':path.extname(name)?name:name+'.html'));
 if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});fs.createReadStream(file).pipe(r);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.REDLINE_PUBLIC_URL||'http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
 const results=[];
 async function run({label,url,guest=false,flags={},expected,motion='reduce',check}){
  if(process.env.REDLINE_CASE&&!label.includes(process.env.REDLINE_CASE))return;
  const c=await b.newContext({viewport:{width:1280,height:760},reducedMotion:motion});
  await c.addInitScript(({guest,flags})=>{
   if(!sessionStorage.getItem('r287.fixture')){sessionStorage.setItem('r287.fixture','1');Object.entries(flags).forEach(([k,v])=>sessionStorage.setItem(k,v));if(guest)sessionStorage.setItem('redline159.guest','1');else localStorage.setItem('redline159.auth',JSON.stringify({access_token:'continuity-fixture',refresh_token:'continuity-fixture',expires_at:Date.now()/1000+3600}));}
   const trace=window.r287Trace=[],visible=el=>el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
   function tick(){
    const center=document.elementFromPoint(innerWidth/2,innerHeight/2);
    const cover=!!center?.closest('#rlBootCurtain,#r277-race-start,.startup274,#rl159Intro');
    const d=document.body?.dataset.redlineScreen;
    const observed=cover?'cover':visible(document.querySelector('#rlS2Replay'))?'replay':(d==='race'&&document.body.classList.contains('rl-play'))?'race':visible(document.querySelector('#rlScreens>main'))?(document.body.dataset.r224Online||d):visible(document.querySelector('#view form'))?'account':null;
    if(observed&&trace.at(-1)!==observed)trace.push(observed);
    requestAnimationFrame(tick);
   }requestAnimationFrame(tick);
  },{guest,flags});
  if(typeof c.routeWebSocket==='function')await c.routeWebSocket('**/*',w=>w.close());
  await c.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin===base){
    return route.continue();
   }
   if(!/supabase\.co$|onrender\.com$/.test(u.hostname))return route.abort();
   const endpoint=u.pathname.split('/').at(-1);
   const data=endpoint==='user'?{id:'fixture',email_confirmed_at:'2026-01-01'}:endpoint==='redline_account_status_v128'?{linked:false}:endpoint==='redline_public_rooms_v137'?[]:{};
   return route.fulfill({json:data,headers:cors});
  });
  try{
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+url,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(w=>r287Trace.includes(w),expected,{timeout:55000});
   await p.waitForTimeout(380);
   if(url.includes('tab=career'))assert(new URL(p.url()).pathname.includes('game'),'direct Career refresh bounced through the title');
   const exposed=await p.evaluate(()=>r287Trace.filter(x=>x!=='cover'));
   results.push({label,exposed});
   assert.deepEqual(exposed,[expected],label+' exposed an unintended screen: '+JSON.stringify(exposed));
   if(check)await check(p);
   assert.deepEqual(errors,[]);
  }finally{await c.close()}
 }
 const widths=[[1280,760],[390,844],[320,568],[568,320]];
 const save=(p,name)=>shots&&p.screenshot({path:path.join(shots,name+'.jpg'),quality:88});
 try{
  await run({label:'Refresh',url:'/game?menu=1&tab=casual',expected:'casual',check:async p=>{
   const room=p.locator('.r283-casual-lower .r283-card').filter({has:p.getByRole('heading',{name:'Public rooms'})});
   const refresh=room.getByRole('button',{name:/^refresh$/i});
   await refresh.waitFor();
   for(const [width,height] of widths){
    await p.setViewportSize({width,height});await refresh.scrollIntoViewIfNeeded();
    const {x,width:w}=await room.boundingBox(),b=await refresh.boundingBox();
    assert(Math.abs(b.x+b.width/2-x-w/2)<=2,'Refresh is off-center at '+width);
   }
   await refresh.focus();
   await Promise.all([p.waitForResponse(r=>r.url().endsWith('redline_public_rooms_v137')),p.keyboard.press('Enter')]);
   await p.waitForFunction(()=>document.querySelector('.rl5-public-list [data-op=net-public-refresh]')===document.activeElement);
   assert.match(await room.innerText(),/No public rooms\.?/);
   assert(!((await room.innerText()).includes('invite other pilots')));
   await p.setViewportSize({width:1280,height:760});await refresh.scrollIntoViewIfNeeded();if(shots)await room.screenshot({path:path.join(shots,'Public rooms.jpg')});
  }});
  await run({label:'Pilot menu and controls',url:'/game?menu=1&tab=casual',expected:'casual',check:async p=>{
   const summary=p.getByLabel('Pilot menu'),panel=p.locator('.u172-account>div');
   for(const [width,height] of widths){
    await p.setViewportSize({width,height});await summary.click();
    const b=await panel.boundingBox();
    assert(b.x>=0&&b.x+b.width<=width+1,'Pilot menu clipped');
    assert(parseFloat(await panel.evaluate(el=>getComputedStyle(el).borderTopLeftRadius))>=12,'Legacy square Pilot menu');
    const controls=panel.getByRole('button',{name:'Controls',exact:true});await controls.focus();await p.keyboard.press('Escape');
    assert.equal(await summary.evaluate(el=>el===document.activeElement&&!el.parentElement.open),true,'Escape should close the popup and restore focus');
   }
   await p.setViewportSize({width:1280,height:760});await summary.click();
   if(shots)await panel.screenshot({path:path.join(shots,'Pilot menu.jpg')});
   await panel.getByRole('button',{name:'Controls',exact:true}).click();
   await p.getByRole('heading',{name:'Controls',exact:true}).waitFor();
   assert(!await p.getByText('Master your airframe.').count());
   const controller=p.getByRole('button',{name:'Controller',exact:true});await controller.focus();await p.keyboard.press('Enter');
   await p.getByText('Throttle and reverse',{exact:true}).waitFor();
   assert(await controller.evaluate(el=>el===document.activeElement),'Controller tab lost keyboard focus');
   await p.getByRole('button',{name:'Edit keybinds',exact:true}).click();
   await p.locator('#p123-KEYBINDINGS').waitFor();
   await p.getByRole('button',{name:'Back',exact:true}).click();
   await p.getByRole('heading',{name:'Controls',exact:true}).waitFor();
   await p.getByRole('button',{name:'Back',exact:true}).click();
   await p.locator('.r283-casual').waitFor();
  }});
  await run({label:'Career and profile',url:'/game?menu=1&tab=career',expected:'career',check:async p=>{
   const career=p.locator('.r286-career');
   const words=await career.innerText();assert(!words.includes('Build speed and racecraft.'),'Career still has filler copy');
   assert.equal(await career.locator('.r283-event-list li').count(),9);
   assert.equal(await career.locator('.r224-craft').count(),9);
   assert.equal(await career.locator('details').count(),0);
   assert(await career.getByText('Bronze or better in every event to advance.',{exact:true}).count());
   await save(p,'Career');
   await p.getByLabel('Pilot menu').click();
   await p.locator('.u172-account').getByRole('button',{name:/^(Pilot )?Profile$/i}).click();
   const profile=p.locator('.r288-profile');
   await profile.getByRole('heading',{name:'Pilot profile',exact:true}).waitFor();
   assert.equal(await profile.locator('.r288-circuit-record').count(),4);
   assert.equal(await profile.getByText('Bronze',{exact:true}).count(),4);
   assert(await profile.getByRole('heading',{name:'Milestones'}).isVisible());
   assert(!await p.getByText(/Flight Marks are a career statistic/).count());
   for(const [width,height] of widths){
    await p.setViewportSize({width,height});
    const b=await profile.evaluate(el=>({page:el.scrollWidth,view:el.clientWidth,screen:el.closest('#rlScreens').scrollWidth,window:innerWidth}));
    assert(b.page<=b.view+1&&b.screen<=b.window+1,JSON.stringify({width,b}));
   }
   await p.setViewportSize({width:1280,height:760});await save(p,'Pilot profile');
  }});
  console.log('V288_MINIMAL_PASS',JSON.stringify(results));
 }finally{await b.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
