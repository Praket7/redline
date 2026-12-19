'use strict';
// Browser-only landing regressions. No WebGL or remote network needed.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const shots=process.env.REDLINE_SCREENSHOTS;
const modern=JSON.parse(fs.readFileSync(path.join(root,'FROST_VEIN_MANIFEST.json'),'utf8')).release.match(/^v(?:28[3456789]|29[0123])-/);
if(shots)fs.mkdirSync(shots,{recursive:true});
const types={'.svg':'image/svg+xml','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.html':'text/html','.jpg':'image/jpeg','.webm':'video/webm','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const route=new URL(req.url,'http://localhost').pathname;
 if(route==='/game'||route==='/game.html'||route==='/account.html')return res.end('Navigation target');
 const file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
  const cases=[{width:1280,height:820},{width:390,height:844},{width:320,height:568},{width:568,height:320}];
  for(const viewport of cases){
   const c=await browser.newContext({viewport,reducedMotion:'reduce'});
   await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   const page=await c.newPage();
   await page.goto(base);
   const hero=await page.locator('.wordmark img').evaluate(async el=>{await el.decode();return [el.alt,el.naturalWidth]});
   assert.equal(hero[0],'REDLINE');assert(hero[1]>500);
   assert.match(await page.locator('.attract-media').evaluate(el=>getComputedStyle(el).backgroundImage),/ui276\/dam-poster\.jpg/);
   assert.equal(await page.locator('#dam-film').getAttribute('src'),null,'the background film must respect reduced motion');
   const controls=await page.locator('nav button,.account274,#motion-toggle').evaluateAll(nodes=>nodes.map(el=>{
    const s=getComputedStyle(el),r=el.getBoundingClientRect();
    return {text:el.innerText,visible:el.checkVisibility(),r:{x:r.x,y:r.y,right:r.right,bottom:r.bottom,height:r.height},radius:s.borderTopLeftRadius,clip:s.clipPath,background:s.backgroundImage,border:s.borderInlineStartColor,transition:s.transitionDuration};
   }));
   assert.deepEqual(controls.slice(1,modern?7:6).map(x=>x.text.trim().split('\n')[0]),modern?['Play','Quickplay','Ranked','Hangar','Casual','Career']:['Play','Quickplay','Ranked','Hangar','Casual']);
   for(const el of controls){
    assert(el.visible&&el.r.x>=0&&el.r.y>=0&&el.r.right<=viewport.width&&el.r.bottom<=viewport.height,JSON.stringify({viewport,el}));
    assert(el.r.height>=44&&parseFloat(el.radius)>=22&&el.clip==='none'&&el.background.includes('linear-gradient'));
    assert.equal(el.transition,'0s');
    assert(!el.text.includes(' / '));
   }
   const centered=await page.evaluate(()=>{
    const b=s=>document.querySelector(s).getBoundingClientRect();
    const cx=r=>(r.left+r.right)/2;
    const logo=b('.wordmark'),menu=b('.attract-menu'),play=b('.r277-play'),quick=b('.r277-quickplay'),account=b('.account274'),film=b('#motion-toggle'),row=[...document.querySelectorAll('.r277-deck button:not(.r277-quickplay)')].map(el=>el.getBoundingClientRect());
    return {center:[logo,menu,play,quick].every(r=>Math.abs(cx(r)-innerWidth/2)<1),aligned:Math.abs(play.width-quick.width)<1&&row.length===4&&row.every(r=>Math.abs(r.top-row[0].top)<1&&Math.abs(r.width-row[0].width)<1),edges:account.right>innerWidth-40&&account.top<54&&film.right>innerWidth-40&&film.bottom>innerHeight-40,clear:logo.top>=account.bottom&&film.top>=row[0].bottom};
   });
   assert.deepEqual(centered,{center:true,aligned:true,edges:true,clear:true},JSON.stringify({viewport,centered}));
   assert.equal(await page.locator('[data-target=career]').count(),modern?1:0);
   assert.equal(await page.locator('[data-r278-weekly]').isVisible(),false);
   assert.equal(await page.locator('.startup274').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),viewport.width);
   if(shots)await page.screenshot({path:path.join(shots,'home-'+viewport.width+'.jpg'),quality:85});
   await c.close();
  }
  const c=await browser.newContext({viewport:cases[0]});
  await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const page=await c.newPage();
  await page.addInitScript(()=>sessionStorage.setItem('redline276.homeReturn','1'));
  await page.goto(base);
  const key=page.getByRole('button',{name:'Play',exact:true});
  await page.keyboard.press('Tab');await page.keyboard.press('Tab');
  assert(await key.evaluate(el=>el.matches(':focus-visible')));
  const film=page.locator('#dam-film');
  await page.waitForFunction(()=>document.getElementById('dam-film')?.currentTime>.1,{},{timeout:15000});
  const media=await film.evaluate(v=>({width:v.videoWidth,height:v.videoHeight,src:v.currentSrc}));
  assert.match(media.src,/ui282\/dam-motion\.(webm|mp4)$/);
  assert.deepEqual([media.width,media.height],[1440,810]);
  const pause=page.getByRole('button',{name:'Pause background film'});
  await pause.click();assert(await film.evaluate(v=>v.paused));
  await page.getByRole('button',{name:'Play background film'}).click();
  await page.waitForFunction(()=>!document.getElementById('dam-film').paused);
  await page.mouse.move(4,4);
  await key.hover();
  await page.waitForTimeout(300);
  assert.notEqual(await key.evaluate(el=>getComputedStyle(el).transform),'none');
  assert.equal(await key.evaluate(el=>getComputedStyle(el,'::before').opacity),'1');
  if(shots)await page.screenshot({path:path.join(shots,'home-hover.jpg'),quality:85});
  await Promise.all([page.waitForURL(/game\.html\?menu=1/),key.click()]);
  await page.goto(base+'/?weekly=2&pace=42000');
  const shared=page.getByRole('button',{name:'Shared Weekly Flight'});
  await shared.waitFor();
  assert.match(await page.locator('#r278-weekly-info').innerText(),/Iron Tide · Crane Run · Friend’s time 42\.000 s/);
  await Promise.all([page.waitForURL(/game\.html\?weekly=2&pace=42000/),shared.click()]);
  await page.goto(base+'/?weekly=9999');
  assert.equal(await page.locator('[data-r278-weekly]').isVisible(),false);
  await page.goto(base);
  await Promise.all([page.waitForURL(/(?:game|game\.html)\?quick=1/),page.getByRole('button',{name:'Quickplay'}).click()]);
  console.log('REDLINE_281_HOME_PASS four viewport layouts, reduced motion, focus, hover, Play, Quickplay, and share-link-only Weekly Flight');
 } finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
