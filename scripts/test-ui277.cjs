'use strict';
const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const root = path.resolve('dist159'), out = path.resolve(process.env.REDLINE_EVIDENCE || '../evidence/ui277');
fs.mkdirSync(out, {recursive:true});
const mime = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const server = http.createServer((req,res)=>{
 const uri=new URL(req.url,'http://localhost'), name=uri.pathname==='/'?'/index.html':uri.pathname.includes('.')?uri.pathname:uri.pathname+'.html';
 const file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});
 fs.createReadStream(file).pipe(res);
});
const viewportCases=[[1920,1080],[1440,900],[1024,768],[768,1024],[430,932],[390,844],[320,568],[667,375],[844,390],[568,320]];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.UI_BASE_URL||'http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
 const report={viewports:[],races:[],pageErrors:[]};
 async function context(mobile=false, custom=false){
  const c=await b.newContext({...mobile?devices['Pixel 7']:{viewport:{width:1440,height:900}},reducedMotion:'reduce'});
  await c.addInitScript(({custom})=>{
   if(custom&&!sessionStorage.getItem('r277TestPrefs')){
    sessionStorage.setItem('r277TestPrefs','1');
    localStorage.setItem('redline_v16_options',JSON.stringify({course:'grand',model:'blade',bots:7,handlingMode:'expert',view:0,autoPointerLock:false,v211PackDefault:true,v261SportDefault:true,v126HandlingDefault:true,volume:44}));
    localStorage.setItem('redline_rival_difficulty210','elite');
   }
   window.r277TestFirst=null;
   const watch=new MutationObserver(()=>{
    const hud=document.getElementById('rlPersistent'), cover=document.getElementById('r277-race-start');
    if(!window.r277TestFirst&&hud&&cover&&document.body.dataset.redlineScreen==='race'&&cover.hidden&&getComputedStyle(hud).visibility==='visible'){
     window.r277TestFirst={lap:document.getElementById('rlLapTotal').textContent,gates:document.getElementById('rlSprintSplit').textContent,
       world:window.REDLINE_WORLD,course:window.redlineUI.config.course,drawn:Boolean(window.REDLINE_NAV_STATUS?.frame),
       camTick:window.REDLINE_SIM_STATE()?.tick??window.REDLINE_SIM_DIAGNOSTICS().ticks};
    }
   });
   document.addEventListener('DOMContentLoaded',()=>watch.observe(document.body,{attributes:true,subtree:true,attributeFilter:['hidden','data-redline-screen','data-r277-race-starting']}));
  },{custom});
  const p=await c.newPage();p.on('pageerror',e=>report.pageErrors.push(e.message));
  if(!process.env.UI_BASE_URL){
   await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({json:{ok:true}}));
   await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>r.fulfill({json:{}}));
  }
  return {c,p};
 }
 async function ready(p){await p.goto(base+'/',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:"Quickplay",exact:true}).waitFor();}
 async function assertFirst(p, course, total, gates) {
  await p.waitForFunction(()=>window.r277TestFirst!==null || document.getElementById('rl161BootProgress')?.textContent.startsWith('Unable to prepare circuit'),{},{timeout:55000});
  const bootError=await p.locator('#rl161BootProgress').textContent().catch(()=>null);
  assert(!bootError?.startsWith('Unable to prepare circuit'),bootError);
  const f=await p.evaluate(()=>window.r277TestFirst);
  assert.deepEqual([f.world,f.course,f.lap],[course,course,total],JSON.stringify(f));
  assert(f.gates.startsWith(gates)&&f.drawn&&f.camTick>0,JSON.stringify(f));
  assert.equal(await p.locator('#r277-race-start').isHidden(),true);
  assert.equal(await p.evaluate(()=>document.getElementById('rlPersistent').inert),false);
  return f;
 }
 try{
  let {c,p}=await context();
  await ready(p);
  for(const [width,height] of viewportCases){
   await p.setViewportSize({width,height});
   const layout=await p.evaluate(()=>({width:innerWidth,height:innerHeight,over:document.documentElement.scrollWidth>innerWidth,items:[...document.querySelectorAll('.attract-menu button,#account-link,#motion-toggle')].map(el=>{
    const r=el.getBoundingClientRect();return {name:el.innerText.trim(),h:Math.round(r.height),fit:el.scrollWidth<=el.clientWidth+2,on:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
   })}));
   assert(!layout.over&&layout.items.every(x=>x.h>=44&&x.fit&&x.on&&x.hit),JSON.stringify(layout));
   const hierarchy=await p.evaluate(()=>{
    const play=document.querySelector('.attract-menu .primary'),quick=document.querySelector('.attract-menu .r277-quickplay');
    return play?.dataset.target==='course'&&quick?.dataset.target==='quick'&&
      play.getBoundingClientRect().bottom<=quick.getBoundingClientRect().top;
   });
   assert(hierarchy,'Play must be primary, with Quickplay beneath it');
   report.viewports.push([width,height]);
   if(width===1440||width===320||width===568)await p.screenshot({path:path.join(out,'landing-'+width+'.jpg'),type:'jpeg',quality:83});
  }
  await c.close();
  for(const mobile of [false,true]){
   ({c,p}=await context(mobile,true));await ready(p);
   const start=Date.now();await p.getByRole('button',{name:"Quickplay",exact:true}).click();
   const f=await assertFirst(p,'raven','/ 01','GATE 1 / 4');
   const state=await p.evaluate(()=>({guest:REDLINE_SESSION159.snapshot().guest,bots:redlineUI.config.bots,handling:redlineUI.config.handlingMode,model:redlineUI.config.model,release:REDLINE_RELEASE,stored:JSON.parse(localStorage.getItem('redline_v16_options')),storedPace:localStorage.getItem('redline_rival_difficulty210')}));
   assert.deepEqual([state.guest,state.bots,state.handling,state.model,state.release],[true,3,'easy','kestrel','v279-mastery-performance']);
   assert.deepEqual([state.stored.course,state.stored.model,state.stored.bots,state.stored.handlingMode,state.stored.volume,state.storedPace],['grand','blade',7,'expert',44,'elite']);
   assert(!new URL(p.url()).searchParams.has('quick'));
   await p.screenshot({path:path.join(out,mobile?'quick-mobile.jpg':'quick-desktop.jpg'),type:'jpeg',quality:83});
   report.races.push({kind:mobile?'quick-touch-emulation':'quick-desktop',ms:Date.now()-start,first:f});
   if(!mobile){
    await p.evaluate(()=>redlineUI.go('course'));
    await p.getByRole('heading',{name:'CHOOSE YOUR RACE.'}).waitFor();
    const restore=await p.evaluate(()=>({course:redlineUI.config.course,model:redlineUI.config.model,handling:redlineUI.config.handlingMode,pace:document.getElementById('rl154Difficulty').value}));
    assert.deepEqual(restore,{course:'grand',model:'blade',handling:'expert',pace:'elite'});
   }
   await c.close();
  }
  ({c,p}=await context());await ready(p);await p.getByRole('button',{name:"Play",exact:true}).click();
  await p.locator('[data-op=launch]').waitFor({timeout:60000});await p.locator('[data-op=launch]').click();
  const f=await assertFirst(p,'grand','/ 03','GATE 1 / 12');report.races.push({kind:'custom-world-swap',first:f});await c.close();
  assert.deepEqual(report.pageErrors,[]);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
  console.log('UI277_PASS',JSON.stringify(report));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
