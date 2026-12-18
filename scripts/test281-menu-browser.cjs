'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const shots=process.env.REDLINE_SCREENSHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const mime={'.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.webm':'video/webm','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://127.0.0.1').pathname, f=path.resolve(root,'.'+(name==='/'?'/index.html':path.extname(name)?name:name+'.html'));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});
 fs.createReadStream(f).pipe(res);
});
const inspect=async loc=>loc.evaluate(el=>{
 const s=getComputedStyle(el),b=el.getBoundingClientRect(),top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
 return {label:el.textContent.trim(),radius:parseFloat(s.borderTopLeftRadius),rim:s.borderLeftColor,fill:s.backgroundImage,hit:el.contains(top),width:b.width,height:b.height};
});
const isGlass=async loc=>{
 const s=await inspect(loc);
 assert(s.radius>=14&&s.fill.includes('linear-gradient')&&s.rim!=='rgba(0, 0, 0, 0)',JSON.stringify(s));
 return {label:s.label,radius:s.radius,hit:s.hit};
};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']}:{channel:'chrome'});
  const c=await browser.newContext({viewport:{width:1280,height:760},reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await c.addInitScript(()=>localStorage.setItem('redline159.auth',JSON.stringify({access_token:'ui-fixture',refresh_token:'ui-fixture',expires_at:Date.now()/1000+3600})));
  await c.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin===origin)return route.continue();
   if(u.hostname==='gudzbisvhrvmduvbtcrh.supabase.co'){
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
    const body=u.pathname.endsWith('/user')?{id:'glass-fixture',email_confirmed_at:'2026-01-01'}:u.pathname.endsWith('redline_account_status_v128')?{linked:false}:{};
    return route.fulfill({json:body,headers});
   }
   if(u.hostname==='redline-shared-authority.onrender.com')return route.fulfill({json:{ok:true},headers:{'access-control-allow-origin':'*'}});
   return route.abort();
  });
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'Play',exact:true}).click();
  const enter=p.locator('.r280-race [data-op=launch]');
  await enter.waitFor({timeout:45000});
  assert.equal(await p.evaluate(()=>window.REDLINE_SESSION159.snapshot().authenticated),true);
  const nav=p.locator('.r280-shell nav');
  assert.deepEqual((await nav.locator('button').allTextContents()).map(s=>s.trim()),['Home','Play','Hangar','Ranked','Casual']);
  assert.equal(await p.getByText('Special events',{exact:true}).count(),0);
  const report=[];
  for(const [width,height] of [[1280,760],[390,844],[568,320]]){
   await p.setViewportSize({width,height});
   await enter.scrollIntoViewIfNeeded();
   const current=await isGlass(enter);assert(current.hit,JSON.stringify(current));
   assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
   report.push({view:[width,height],enter:current});
   if(shots)await p.screenshot({path:path.join(shots,'setup-'+width+'.jpg'),quality:85,timeout:15000});
  }
  await p.setViewportSize({width:1280,height:760});
  for(const [screen,tab,shot] of [['solo','Hangar','hangar'],['multiplayer','Ranked','ranked'],['multiplayer','Casual','casual'],['settings','Settings','settings'],['controls','Controls','controls']]){
   const button=tab==='Settings'||tab==='Controls'?p.getByRole('button',{name:tab,exact:true}).first():nav.getByRole('button',{name:tab,exact:true});
   await button.click();
   await p.waitForFunction(v=>document.body.dataset.redlineScreen===v,screen,{timeout:15000});
   if(tab==='Ranked'){
    const map=p.locator('.r273-circuit-line img');
    await map.evaluate(img=>img.decode());
    assert(await map.evaluate(img=>img.naturalWidth>0),'Ranked route map did not load');
    assert.equal(await p.locator('.u173-online-heading h1').evaluate(el=>getComputedStyle(el,'::after').content),'none');
   }
   const text=await p.locator('#rlScreens').innerText();
   assert(!/\b(?:CAREER|CHAMPIONSHIPS|SPECIAL EVENTS)\b/.test(text),tab+' still shows event or career promos');
   assert(!/\s\/\s|\/{3}/.test(text),tab+' contains slash-style separators: '+text.split('\n').filter(s=>/\s\/\s|\/{3}/.test(s)).join('; '));
   const buttons=await p.locator('#rlScreens button:visible').all();
   assert(buttons.length>=5,tab+' not ready');
   for(const el of buttons)await isGlass(el);
   report.push({tab,glass:buttons.length});
   if(shots)await p.screenshot({path:path.join(shots,shot+'.jpg'),quality:85,timeout:15000});
  }
  assert.deepEqual(errors,[]);
  console.log('REDLINE_V281_MENU_BROWSER_PASS',JSON.stringify(report));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
