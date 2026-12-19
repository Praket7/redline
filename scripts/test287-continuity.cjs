'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dir=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),shot=process.env.REDLINE_PILOT_SHOT;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((q,r)=>{
 const name=new URL(q.url,'http://localhost').pathname,file=path.resolve(dir,'.'+(name==='/'?'/index.html':path.extname(name)?name:name+'.html'));
 if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});fs.createReadStream(file).pipe(r);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
 const results=[];
 async function run({label,url,guest=true,flags={},expected,fixtureRoom=false,failRoom=false,noSession=false,motion='reduce',check}){
  if(process.env.REDLINE_CASE&&!label.includes(process.env.REDLINE_CASE))return;
  const c=await b.newContext({viewport:{width:1280,height:760},reducedMotion:motion});
  await c.addInitScript(({guest,flags,noSession})=>{
   if(!sessionStorage.getItem('r287.fixture')){sessionStorage.setItem('r287.fixture','1');Object.entries(flags).forEach(([k,v])=>sessionStorage.setItem(k,v));if(noSession){}else if(guest)sessionStorage.setItem('redline159.guest','1');else localStorage.setItem('redline159.auth',JSON.stringify({access_token:'continuity-fixture',refresh_token:'continuity-fixture',expires_at:Date.now()/1000+3600}));}
   const trace=window.r287Trace=[],visible=el=>el?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
   function tick(){
    const center=document.elementFromPoint(innerWidth/2,innerHeight/2);
    const cover=!!center?.closest('#rlBootCurtain,#r277-race-start,.startup274,#rl159Intro');
    const d=document.body?.dataset.redlineScreen;
    const observed=cover?'cover':visible(document.querySelector('#rlS2Replay'))?'replay':(d==='race'&&document.body.classList.contains('rl-play'))?'race':visible(document.querySelector('#rlScreens>main'))?(document.body.dataset.r224Online||d):visible(document.querySelector('#view form'))?'account':null;
    if(observed&&trace.at(-1)!==observed)trace.push(observed);
    requestAnimationFrame(tick);
   }requestAnimationFrame(tick);
  },{guest,flags,noSession});
  if(typeof c.routeWebSocket==='function')await c.routeWebSocket('**/*',w=>w.close());
  await c.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin===base){
    if(fixtureRoom&&/engine163\/[^/]+\.js$/.test(u.pathname)){
     const src=fs.readFileSync(path.join(dir,u.pathname),'utf8'),needle=' const SHARED=REDLINE_SHARED_WORLD;';
     assert.equal(src.split(needle).length,2);
     return route.fulfill({body:src.replace(needle,needle+'SHARED.connect=async()=>{};'),contentType:'text/javascript'});
    }
    return route.continue();
   }
   if(!/supabase\.co$|onrender\.com$/.test(u.hostname))return route.abort();
   const endpoint=u.pathname.split('/').at(-1);
   if(endpoint==='redline_sync_room_v130'&&fixtureRoom){
    await new Promise(r=>setTimeout(r,950));
    if(failRoom)return route.fulfill({status:400,json:{message:'Fixture room expired'},headers:cors});
    return route.fulfill({json:{ranked:false,models:[],snapshots:[],pending_hits:[],room:{code:'A1B2C3D4E5',course:'grand',route_revision:37,stage:'lobby',host_id:'fixture',max_players:6,server_at:new Date().toISOString(),players:[{id:'fixture',name:'Fixture Ace',online:true,ready:false}]}},headers:cors});
   }
   const data=endpoint==='user'?{id:'fixture',email_confirmed_at:'2026-01-01'}:endpoint==='redline_account_status_v128'?{linked:false}:endpoint==='redline_public_rooms_v137'?[]:{};
   return route.fulfill({json:data,headers:cors});
  });
  try{
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+url,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(w=>r287Trace.includes(w),expected,{timeout:55000});
   await p.waitForTimeout(380);
   if(noSession)assert(new URL(p.url()).pathname.includes('account'),'redirected to the title instead of the account form');
   if(url.includes('tab=career'))assert(new URL(p.url()).pathname.includes('game'),'direct Career refresh bounced through the title');
   const exposed=await p.evaluate(()=>r287Trace.filter(x=>x!=='cover'));
   results.push({label,exposed});
   assert.deepEqual(exposed,[expected],label+' exposed an unintended screen: '+JSON.stringify(exposed));
   if(check)await check(p);
   assert.deepEqual(errors,[]);
  }finally{await c.close()}
 }
 try{
  await run({label:'direct room link overrides stale Hangar intent',url:'/game.html?menu=1&room=A1B2C3D4E5',flags:{'redline159.target':'solo','redline159.internal':'1'},expected:'casual'});
  await run({label:'legacy online handoff',url:'/game.html?menu=1',flags:{'redline159.target':'solo','redline_v27_online_after_swap':'1'},expected:'casual'});
  await run({label:'signed-out clean game route goes directly to account',url:'/game?menu=1',guest:false,noSession:true,expected:'account'});
  await run({label:'normal-motion direct Career does not redirect to title',url:'/game?menu=1&tab=career',guest:false,motion:'no-preference',expected:'career'});
  const saved=JSON.stringify({code:'A1B2C3D4E5',id:'fixture',secret:'synthetic-fixture'});
  await run({label:'slow room reconnect goes straight to lobby',url:'/game.html',guest:false,flags:{'redline_v37_session':saved,'redline_v128_online_after_swap':'1','redline159.internal':'1'},expected:'lobby',fixtureRoom:true});
  await run({label:'failed room reconnect returns once',url:'/game.html',guest:false,flags:{'redline_v37_session':saved,'redline_v128_online_after_swap':'1','redline159.internal':'1'},expected:'casual',fixtureRoom:true,failRoom:true,check:async p=>await p.getByText(/Room reconnect failed/).first().waitFor()});
  await run({label:'Career Pilot Log uses one design',url:'/game.html?menu=1',guest:false,flags:{'redline159.target':'career','redline159.internal':'1'},expected:'career',check:async p=>{
   const log=p.locator('.r286-career .r260-pilot');await log.scrollIntoViewIfNeeded();
   assert.equal(await log.getByRole('heading',{name:'Pilot Log',exact:true}).count(),1);
   assert.equal(await log.locator('button').count(),2);
   assert.equal(await log.locator('progress').getAttribute('max'),'5');
   for(const [width,height] of [[1280,760],[390,844],[320,568],[568,320]]){
    await p.setViewportSize({width,height});await log.scrollIntoViewIfNeeded();
    const fit=await log.evaluate(el=>{
     const b=el.getBoundingClientRect();
     return [...el.querySelectorAll('button,.r260-badges span')].every(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.left>=b.left&&r.right<=b.right+1&&r.right<=innerWidth;});
    });
    assert(fit,'Pilot Log overflow: '+width+'×'+height);
   }
   if(shot){await p.setViewportSize({width:1280,height:900});await log.scrollIntoViewIfNeeded();await log.screenshot({path:shot});}
   const tabs=[['Play','course'],['Ranked','ranked'],['Casual','casual'],['Hangar','solo'],['Career','career']];
   for(const [button,screen] of tabs){
    const i=await p.evaluate(()=>r287Trace.length);
    await p.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:button,exact:true}).click();
    await p.waitForFunction(([i,screen])=>r287Trace.slice(i).includes(screen),[i,screen]);
    const intervening=await p.evaluate(i=>r287Trace.slice(i).filter(k=>k!=='cover'),i);
    assert.deepEqual(intervening,[screen],button+' showed another destination');
   }
  }});
  console.log('V287_CONTINUITY_PASS',JSON.stringify(results));
 }finally{await b.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
