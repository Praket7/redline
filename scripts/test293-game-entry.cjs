'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const shared=require('node:timers/promises');
const dir=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),online=process.env.REDLINE_RELEASE_ORIGIN;
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((q,r)=>{const n=new URL(q.url,'http://local').pathname,f=path.resolve(dir,'.'+(n==='/'?'/index.html':path.extname(n)?n:n+'.html'));if(!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const outcomes=[];
const kinds=JSON.parse(process.env.REDLINE_CASES||'["fresh","guest","pilot","offline-pilot","saved-iron","stale-play","cancel"]');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=online||'http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const kind of kinds){
   const ctx=await b.newContext({reducedMotion:kind==='cancel'?'no-preference':'reduce',viewport:{width:1280,height:760}});
   await ctx.addInitScript(kind=>{
    if(!sessionStorage.getItem('r293.fixture')){
     sessionStorage.setItem('r293.fixture','1');
     if(kind==='guest')sessionStorage.setItem('redline159.guest','1');
     if(kind==='saved-iron')localStorage.setItem('redline_v16_options',JSON.stringify({course:'iron',model:'copper'}));
     if(kind==='pilot'||kind==='offline-pilot')localStorage.setItem('redline159.auth',JSON.stringify({access_token:'r293-fixture',refresh_token:'r293-fixture',expires_at:Date.now()/1000+3600}));
     if(kind==='cancel')sessionStorage.setItem('redline276.homeReturn','1');
     if(kind==='stale-play'){sessionStorage.setItem('redline_v27_launch_after_world_swap','1');sessionStorage.setItem('redline_stage2_open_replay','1');}
    }
    window.r293Screens=[];
    function measure(){const top=document.elementFromPoint(innerWidth/2,innerHeight/2),screen=document.body?.dataset?.redlineScreen;
     if(screen&&window.r293Screens.at(-1)!==screen&&!top?.closest('#rlBootCurtain,#r277-race-start'))window.r293Screens.push(screen);
     requestAnimationFrame(measure);}
    requestAnimationFrame(measure);
   },kind);
   const requests=[],errors=[];let gate;
   const release=new Promise(r=>gate=r);
   await ctx.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.origin===origin){
     if(kind==='cancel'&&u.pathname==='/iron-tide.pack'){await release;return route.continue().catch(()=>{});}
     return route.continue();
    }
    if(/supabase\.co$|onrender\.com$/.test(u.hostname)){
     if(kind==='offline-pilot'&&u.pathname.endsWith('/user'))return route.fulfill({status:503,json:{message:'network fixture'}});
     const id=u.pathname.split('/').at(-1);
     return route.fulfill({json:id==='user'?{id:'fixture',email_confirmed_at:'2026-01-01'}:id==='redline_account_status_v128'?{linked:false}:id==='redline_public_rooms_v137'?[]:{}});
    }
    return route.abort();
   });
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(new URL(r.url()).pathname));
   const started=Date.now();
   try{
    if(kind==='cancel'){
     await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
     await p.getByRole('button',{name:'Play',exact:true}).click();
     await p.locator('.r283-play [data-r283-track]').filter({hasText:'Iron Tide'}).click();
     await p.locator('[data-op=launch]').click();
     if(!requests.includes('/iron-tide.pack'))await p.waitForRequest(r=>new URL(r.url()).pathname==='/iron-tide.pack',{timeout:22000}).catch(()=>{assert(requests.includes('/iron-tide.pack'),'race boot never requested the held world');});
     await p.locator('.rl161Cancel').click();
     await p.waitForFunction(()=>document.body?.dataset.redlineScreen==='course'||!!document.querySelector('main.attract'),null,{timeout:22000});
    }else{
     await p.goto(origin+(kind==='stale-play'?'/game?menu=1&tab=play':'/game'),{waitUntil:'domcontentloaded'});
     await p.waitForFunction(()=>window.REDLINE_BOOT_PHASE==='menu-ready'||window.REDLINE_BOOT_PHASE==='game-ready'||location.pathname.includes('account'),null,{timeout:45000});
    }
    await shared.setTimeout(kind==='saved-iron'?1300:300);
    const state=await p.evaluate(()=>({path:location.pathname,query:location.search,screen:document.body.dataset.redlineScreen,boot:window.REDLINE_BOOT_PHASE,account:window.REDLINE_SESSION159?.snapshot()?.status,intro:window.REDLINE_INTRO275?.()?.phase,screens:window.r293Screens}));
    const world=requests.filter(n=>/iron-tide\.pack|raven-terrain.*\.pack|\/(?:frost|world185)\//.test(n));
    outcomes.push({kind,ms:Date.now()-started,state,world,navigation:requests.filter(n=>/^\/(?:account|game|index)?(?:\.html)?$/.test(n)),errors});
    console.log('V293_GAME_ENTRY',JSON.stringify(outcomes.at(-1)));
    if(!process.env.REDLINE_OBSERVE){
     assert.equal(state.screen,'course',kind+' must land on the same Play setup');
     assert.equal(state.boot,'menu-ready');
     assert.deepEqual(state.screens,['course']);
     assert(!state.path.includes('account'));
     assert.deepEqual(errors,[]);
     if(kind!=='cancel')assert.deepEqual(world,[],'Play setup must not download a circuit');
     if(kind==='saved-iron')assert(!requests.some(x=>/19c_copper_wraith_glb/.test(x)),'Saved Copper must not preload the flight rig into Play setup');
     if(kind==='pilot')assert.equal(state.account,'authenticated');else assert.equal(state.account,'guest');
    }
   }finally{gate();await ctx.close();}
  }
  console.log('V293_GAME_ENTRY_PASS',outcomes.map(r=>r.kind).join(', '));
 }finally{await b.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
