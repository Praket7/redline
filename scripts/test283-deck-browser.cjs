'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),shots=process.env.REDLINE_SCREENSHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const mime={'.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4'};
const s=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),p=u.pathname, f=path.resolve(root,'.'+(p==='/'?'/index.html':path.extname(p)?p:p+'.html'));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});
 fs.createReadStream(f).pipe(res);
});
let browser,origin;
async function page(signed){
 const c=await browser.newContext({viewport:{width:1440,height:810},reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 if(signed)await c.addInitScript(()=>localStorage.setItem('redline159.auth',JSON.stringify({access_token:'v283-ui-fixture',refresh_token:'v283-ui-fixture',expires_at:Date.now()/1000+3600})));
 await c.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(u.origin===origin)return route.continue();
  if(u.hostname==='gudzbisvhrvmduvbtcrh.supabase.co'){
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
   const body=u.pathname.endsWith('/user')?{id:'redline-deck-fixture',email_confirmed_at:'2026-01-01'}:u.pathname.endsWith('redline_account_status_v128')?{linked:false}:{};
   return route.fulfill({json:body,headers});
  }
  if(u.hostname==='redline-shared-authority.onrender.com')return route.fulfill({json:{ok:true},headers:{'access-control-allow-origin':'*'}});
  return route.abort();
 });
 return {c,p,errors};
}
(async()=>{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+s.address().port;
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
  for (const [name,target] of [['Ranked','ranked'],['Career','career']]){
   const {c,p,errors}=await page(false);
   await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
   const first=p.getByRole('button',{name,exact:true});
   await Promise.all([p.waitForURL(new RegExp('/account(?:\\.html)?\\?target='+target)),first.click()]);
   await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
   await p.getByRole('button',{name:'Play',exact:true}).click();
   const nav=p.getByRole('navigation',{name:'Main navigation'});
   await nav.waitFor({timeout:42000});
   await Promise.all([p.waitForURL(new RegExp('/account(?:\\.html)?\\?target='+target)),nav.getByRole('button',{name,exact:true}).click()]);
   assert.deepEqual(errors,[]);await c.close();
  }
  const {c,p,errors}=await page(true);
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'Play',exact:true}).click();
  const nav=p.getByRole('navigation',{name:'Main navigation'}),data=[];
  await nav.waitFor({timeout:45000});
  assert.deepEqual((await nav.locator('button').allTextContents()).map(x=>x.trim()),['Play','Ranked','Casual','Career','Hangar']);
  assert.equal(await p.evaluate(()=>window.REDLINE_SESSION159.snapshot().authenticated),true);
  const specs=[['Play','play',null],['Ranked','ranked','grand'],['Casual','casual','iron'],['Career','career','raven']];
  for(const [width,height] of [[1440,810],[390,844],[568,320]]){
   await p.setViewportSize({width,height});
   for(const [title,slug,art] of specs){
    const tab=nav.getByRole('button',{name:title,exact:true});
    await tab.focus();
    await p.keyboard.press('Enter');
    const view=p.locator('main.r283-'+slug);
    await view.waitFor({timeout:20000});
    await p.waitForFunction(slug=>document.querySelector('main.r283-'+slug)?.querySelector('h1'),slug);
    assert.equal(await tab.getAttribute('aria-current'),'page');
    assert.equal(await p.evaluate(()=>!!document.activeElement.closest('.r283-shell nav')),true,'Navigation lost keyboard focus on '+title);
   if(width===568){
    const summary=p.locator('.r283-shell .u172-account summary');
    const widthAtLongName=await summary.evaluate(el=>{const old=el.textContent;el.textContent='WWWWWWWWWWWWWWWWWW';const r=el.getBoundingClientRect();el.textContent=old;return [r.right,r.width];});
    assert(widthAtLongName[0]<=width+1&&widthAtLongName[1]<=125,'long callsign clipped navigation');
   }
    const d=await view.evaluate(async(el)=>{
      const pseudo=getComputedStyle(el,'::before'),src=el.querySelector('video[poster]')?.poster||pseudo.backgroundImage.match(/url\(["']?(.*?)["']?\)$/)?.[1];
      const img=new Image();if(src){img.src=src;await img.decode();}
      const screen=el.closest('#rlScreens'),h=el.querySelector('h1')?.textContent?.trim(),primary=el.querySelector('.r283-primary');
      return {source:src,art:el.dataset.r283Art,artW:img.naturalWidth,artH:img.naturalHeight,heading:h,hasAction:!!primary,overflow:document.documentElement.scrollWidth>innerWidth+1||screen.scrollWidth>screen.clientWidth+2};
    });
    const imageSize=slug==='career'?[960,540]:[1920,1080];
    assert(d.source&&d.artW===imageSize[0]&&d.artH===imageSize[1]&&d.heading.toUpperCase().includes(title.toUpperCase())&&d.hasAction&&!d.overflow,JSON.stringify({width,height,slug,d}));
    assert.equal(await view.locator('details').count(),0,'unexpected collapsed details in '+slug);
    if(slug==='career')assert.match(d.source,/ui286\/career-course/);
    if(slug!=='casual'){
     assert.equal(await view.evaluate(el=>el.matches('.r286-career')?getComputedStyle(el.querySelector('.r286-career-scene')).position:getComputedStyle(el,'::before').position),'fixed');
     if(width===390){
      // Force the real menu scroller past its first screen and compare a bare
      // edge of the painted scene. No black continuation underneath.
      const scroll=await view.evaluate(el=>{
       const scroller=el.closest('#rlScreens'),global=document.scrollingElement;
       if(!scroller?.clientHeight)return null;
       for(const detail of el.querySelectorAll('details')) detail.open=true;
       const chosen=scroller.scrollHeight-scroller.clientHeight>100?scroller:global;chosen.scrollTop=0;
       return {scrollable:chosen.scrollHeight-chosen.clientHeight,screen:chosen===scroller};
      });
      assert(scroll?.scrollable>100,JSON.stringify({slug,scroll}));
      const clip={x:2,y:145,width:5,height:5},pixel=()=>p.screenshot({clip,animations:'disabled'});
      const before=await pixel();
      const offset=await view.evaluate((el,screen)=>{const scroller=screen?el.closest('#rlScreens'):document.scrollingElement;scroller.scrollTop=scroller.scrollHeight;return scroller.scrollTop;},scroll.screen);
      assert(offset>100,'Failed to scroll '+slug);
      const after=await pixel();
      // Blend rounding can differ by a few RGB values when glass intersects
      // the edge. Decode actual pixels, not bytes in the compressed PNG.
      const samples=await p.evaluate(async images=>Promise.all(images.map(async uri=>{
       const image=new Image();image.src=uri;await image.decode();
       const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
       const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
       return Array.from(ctx.getImageData(0,0,canvas.width,canvas.height).data).filter((_,i)=>i%4!==3);
      })),[before,after].map(bytes=>'data:image/png;base64,'+bytes.toString('base64')));
      const drift=Math.max(...samples[0].map((v,i)=>Math.abs(v-samples[1][i])));
      assert(drift<=16&&Math.max(...samples[1])>28,JSON.stringify({slug,drift,brightness:Math.max(...samples[1])}));
      await view.evaluate(el=>{for(const detail of el.querySelectorAll('details'))detail.open=false;const scroller=el.closest('#rlScreens');scroller.scrollTop=0;document.scrollingElement.scrollTop=0;});
     }
    }
    if(art)assert.equal(d.art,art);
    if(slug==='casual'){
     const metrics=await view.evaluate(el=>{
      const box=s=>el.querySelector(s).getBoundingClientRect(),mid=r=>(r.left+r.right)/2;
      const h=box('h1'),host=box('[data-r283-room-form=host]'),join=box('[data-r283-room-form=join]'),grid=box('.r283-room-grid'),lower=box('.r283-casual-lower');
      return {middle:[h,grid,lower].every(r=>Math.abs(mid(r)-el.clientWidth/2)<=3),paired:Math.abs(host.width-join.width)<1&&Math.abs(host.top-join.top)<1&&Math.abs(host.height-join.height)<1};
     });
     assert.deepEqual(metrics,{middle:true,paired:true},JSON.stringify({width,height,metrics}));
    }
    data.push({width,height,screen:title,art:d.art});
    if(shots)await p.screenshot({path:path.join(shots,`${slug}-${width}x${height}.jpg`),quality:90,timeout:18000});
   }
  }
  const hangar=nav.getByRole('button',{name:'Hangar',exact:true});
  await hangar.focus();await p.keyboard.press('Enter');
  await p.waitForFunction(()=>document.body.dataset.redlineScreen==='solo');
  assert.equal(await hangar.getAttribute('aria-current'),'page');
  assert.equal(await hangar.evaluate(el=>el===document.activeElement),true,'Hangar tab lost focus');
  await nav.getByRole('button',{name:'Casual',exact:true}).click();
  await p.locator('main.r283-casual').waitFor();
  assert.deepEqual(errors,[]);await c.close();
  console.log('V283_DECK_BROWSER_PASS',JSON.stringify(data));
 }finally{await browser?.close();await new Promise(r=>s.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
