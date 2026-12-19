'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dist=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const css=fs.readFileSync(path.join(__dirname,'ui288-hangar.css'),'utf8');
const patched=process.env.REDLINE_HANGAR_BASELINE!=='1';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((q,r)=>{
 const name=new URL(q.url,'http://localhost').pathname;
 const p=path.resolve(dist,'.'+(name==='/'?'/index.html':name==='/game'?'/game.html':name));
 if(!p.startsWith(dist+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return r.writeHead(404).end();
 if(patched&&path.basename(p)==='game.html'&&process.env.REDLINE_HANGAR_INJECT==='1')return r.writeHead(200,{'Content-Type':'text/html'}).end(fs.readFileSync(p,'utf8').replace('</head>','<style>'+css+'</style></head>'));
 r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream','Content-Length':fs.statSync(p).size});fs.createReadStream(p).pipe(r);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 const results=[];
 try{
  const c=await browser.newContext({viewport:{width:1440,height:810},reducedMotion:'reduce'});
  await c.addInitScript(()=>{
   if(!sessionStorage.getItem('v288-hangar-test')){
    sessionStorage.setItem('v288-hangar-test','1');
    localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture',refresh_token:'fixture',expires_at:Date.now()/1000+3600}));
    localStorage.setItem('redline_v16_options',JSON.stringify({course:'grand',model:'delorean',autoPointerLock:false,reducedMotion:true}));
   }
  });
  await c.route('**/*',async rr=>{
   const u=new URL(rr.request().url());if(u.origin===origin)return rr.continue();
   if(!/supabase\.co$|onrender\.com$/.test(u.hostname))return rr.abort();
   const e=u.pathname.split('/').at(-1),json=e==='user'?{id:'fixture',email_confirmed_at:'2026-01-01'}:e==='redline_account_status_v128'?{linked:false}:{};
   return rr.fulfill({json,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}});
  });
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'Hangar',exact:true}).first().click();
  await p.waitForFunction(()=>window.REDLINE_SHOWROOM?.selectedReady&&document.body.dataset.redlineScreen==='solo',null,{timeout:50000});
  assert.equal(await p.locator('#rl45ModelTrack [data-model]').count(),9);
  for(const [width,height] of [[1440,810],[1280,640],[390,844],[320,568],[568,320]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(150);
   const row=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const stage=rect('.v111-live-stage'),tray=rect('.v111-fleet-list'),nav=rect('.r280-shell'),model=rect('#rl45ModelTrack'),details=rect('.v111-fleet-detail');
    const actions=[...document.querySelectorAll('.r199-detail-actions button')].map(b=>b.getBoundingClientRect().toJSON());
    return {gap:Math.round(innerHeight-tray.bottom),stage:Math.round(stage.height),stageTop:Math.round(stage.top),stageBottom:Math.round(stage.bottom),trayTop:Math.round(tray.top),navBottom:Math.round(nav.bottom),modelBottom:Math.round(model.bottom),trayBottom:Math.round(tray.bottom),detailsBottom:Math.round(details.bottom),actions:actions.map(r=>r.height>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=nav.bottom&&r.bottom<=tray.top)};
   });
   results.push({width,height,...row});
   assert(row.gap>=0&&row.gap<=12,'Fleet not docked: '+JSON.stringify(results.at(-1)));
   assert(row.stageTop>=row.navBottom&&row.stageBottom<=row.trayTop&&row.detailsBottom<=row.trayTop&&row.modelBottom<=row.trayBottom,'Obstructed layout: '+JSON.stringify(results.at(-1)));
   assert(row.stage>=Math.min(160,Math.round(height*.4))&&row.actions.length===2&&row.actions.every(Boolean),'Model or controls not visible: '+JSON.stringify(results.at(-1)));
   if(process.env.REDLINE_HANGAR_SHOTS){
    fs.mkdirSync(process.env.REDLINE_HANGAR_SHOTS,{recursive:true});
    await p.screenshot({path:path.join(process.env.REDLINE_HANGAR_SHOTS,`hangar-${width}x${height}.jpg`)});
   }
  }
  await p.setViewportSize({width:1440,height:810});
  const track=p.locator('#rl45ModelTrack');
  await p.getByRole('button',{name:'Next aircraft'}).click();
  await p.waitForFunction(()=>redlineUI.config.model==='podracer');
  await track.focus();await p.keyboard.press('ArrowLeft');
  await p.waitForFunction(()=>redlineUI.config.model==='delorean');
  await p.waitForFunction(()=>window.REDLINE_SHOWROOM?.selectedReady,null,{timeout:30000});
  const stage=await p.locator('.v111-live-stage').boundingBox();assert(stage);
  const yaw=await p.evaluate(()=>window.REDLINE_HANGAR_POSE_STATUS().modelYaw);
  await p.mouse.move(stage.x+stage.width*.55,stage.y+stage.height*.5);await p.mouse.down();await p.mouse.move(stage.x+stage.width*.64,stage.y+stage.height*.5,{steps:9});await p.mouse.up();
  await p.waitForFunction(y=>window.REDLINE_HANGAR_POSE_STATUS().modelYaw!==y,yaw,{timeout:3000});
  assert.deepEqual(errors,[]);
  console.log('V288_HANGAR_PASS',JSON.stringify(results));
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
