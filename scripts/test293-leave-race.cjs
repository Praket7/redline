'use strict';
// REDLINE_DIST=dist159 node scripts/test293-leave-race.cjs
// Solo race, real engine/WebGL, DOM input. Never contacts online services.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const dist=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const types={'.js':'text/javascript','.mjs':'text/javascript','.mp4':'video/mp4','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),name=u.pathname==='/'?'/index.html':u.pathname==='/game'?'/game.html':u.pathname;
 const file=path.resolve(dist,'.'+name);
 if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  const touch=process.env.REDLINE_TOUCH==='1';
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']});
  const ctx=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1240,height:760},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Quickplay',exact:true}).click();
  await page.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run'&&window.REDLINE_STAGE1_LAST_RENDER?.drawCalls>0,null,{timeout:60000});
  const settings=page.getByRole('button',{name:'Settings',exact:true}).filter({visible:true}).first();
  if(touch)await page.locator(".r267-menu").tap();
  else {await settings.focus();await page.keyboard.press('Enter');}
  const leave=page.getByRole('button',{name:'Leave Race',exact:true});
  await leave.waitFor({timeout:5000});
  const box=await leave.boundingBox();
  assert(box.height>=44&&box.x>=0&&box.x+box.width<=page.viewportSize().width);
  const phase=await page.evaluate(()=>({screen:document.body.dataset.redlineScreen,mode:REDLINE_SIM_STATE().race.mode}));
  assert.equal(phase.screen,'race');
  const menu=page.waitForURL(base+'/game?menu=1&tab=play');
  if(touch)await leave.tap();
  else {await leave.focus();await page.keyboard.press('Enter');}
  await menu;
  await page.locator('[data-op=launch]').filter({visible:true}).waitFor({timeout:30000});
  const after=await page.evaluate(()=>({screen:document.body.dataset.redlineScreen,lock:!!document.pointerLockElement,kickoff:sessionStorage.getItem('redline_v27_launch_after_world_swap')}));
  assert.deepEqual(after,{screen:'course',lock:false,kickoff:null});
  assert.deepEqual(errors,[]);
  console.log('LEAVE293 VERIFIED',JSON.stringify({touch,phase,after,box}));
 }finally{
  await browser?.close();
  server.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
