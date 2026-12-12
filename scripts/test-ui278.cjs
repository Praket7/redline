'use strict';
const {chromium,devices}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),M=require('./mastery278.js');
const out=path.resolve(process.env.REDLINE_EVIDENCE||'../evidence/ui278'),root=path.resolve('dist159');
fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),n=u.pathname==='/'?'/index.html':u.pathname,f=path.resolve(root,'.'+n);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch({channel:'chrome'});
 const report={hold:[],drills:[],weekly:[],errors:[]};
 async function page(mobile=false){
  const c=await b.newContext({...mobile?devices['Pixel 7']:{viewport:{width:1240,height:780}},reducedMotion:'reduce'});
  await c.addInitScript(()=>sessionStorage.setItem('redline159.guest','1'));
  const p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(/REDLINE runtime exception|canyon initialization failed|Race preparation failed/.test(m.text())){console.error(m.text());report.errors.push(m.text());}});
  await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({json:{ok:true}}));
  await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>r.fulfill({json:{}}));
  return {c,p};
 }
 async function ready(p,q){
  await p.goto(base+q,{waitUntil:'domcontentloaded'});
  await p.locator('#r278-ready:not([hidden])').waitFor({timeout:22000});
  try{await p.waitForFunction(()=>window.REDLINE_RACE_START277?.active===false,{},{timeout:18000});}catch(e){console.error(q,await p.evaluate(()=>({phase:REDLINE_BOOT_PHASE,screen:redlineUI?.current,world:REDLINE_WORLD,sim:REDLINE_SIM_STATE?.(),display:document.getElementById('rl161BootProgress')?.textContent,render:window.REDLINE_STAGE1_LAST_RENDER,active:(window.REDLINE_RACE_START277?.active ?? null),cameraReset:cameraRigReset,mode})),report.errors);throw e;}
  a.equal(await p.evaluate(()=>REDLINE_RELEASE),'v279-mastery-performance');a(await p.evaluate(()=>document.getElementById('rlShell').inert));
 }
 const state=p=>p.evaluate(()=>({mode:REDLINE_SIM_STATE()?.race.mode,elapsed:REDLINE_SIM_STATE()?.race.elapsed,rivals:REDLINE_SIM_STATE()?.rivals.map(b=>b.speed),locked:!!document.pointerLockElement}));
 try{
  if(!process.env.ONLY_WEEKLY){
  for(const mobile of [false,true]){
   const {c,p}=await page(mobile);await ready(p,'/game.html?quick=1');
   await p.screenshot({path:path.join(out,mobile?'hold-mobile.jpg':'hold-desktop.jpg'),type:'jpeg',quality:85});
   const before=await state(p);await p.waitForTimeout(3900);const held=await state(p);
   a.equal(held.mode,'count');a.equal(held.elapsed,0);a.deepEqual(held.rivals,[0,0,0]);a(!held.locked);
   if(!mobile){await p.keyboard.press('Tab');a.equal(await p.evaluate(()=>document.activeElement?.hasAttribute('data-r278-back')),true);}
   await p.locator('[data-r278-start]').click();
   await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run',{},{timeout:12000});
   const running=await state(p);a.equal(await p.evaluate(()=>document.getElementById('rlShell').inert),false);
   if(!mobile){
    a(running.locked);
    const before=await p.evaluate(()=>REDLINE_SIM_STATE().craft);
    await p.keyboard.down('w');
    try{await p.waitForFunction(o=>{const c=REDLINE_SIM_STATE().craft;return Math.hypot(c.x-o.x,c.z-o.z)>12;},before,{timeout:10000});}finally{await p.keyboard.up('w');}
   }
   if(mobile){
    const stick=await p.locator('[data-stick=move]').boundingBox();a(stick);
    const cdp=await c.newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width/2,y:stick.y+stick.height*.16,id:1,radiusX:3,radiusY:3,force:1}]});
    try{
     await p.waitForFunction(()=>REDLINE_MOBILE_CONTROLS?.snapshot()?.throttle>.10,{},{timeout:7000});
     await p.waitForFunction(()=>REDLINE_SIM_STATE()?.craft.speed>4,{},{timeout:7500});
    }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    a.equal(await p.evaluate(()=>REDLINE_MOBILE_CONTROLS.snapshot().throttle),0);
   }
   a(await p.evaluate(()=>REDLINE_S2.status().ghostFrames>=1200));report.hold.push({mobile,before,held,running,input:mobile?'emulated touch':'desktop keyboard',starterGhost:true});await c.close();
  }
  {
   const {c,p}=await page();await ready(p,'/game.html?quick=1');await p.keyboard.press('Escape');
   await p.waitForFunction(()=>redlineUI.current==='course');a(await p.locator('#r278-ready').isHidden());a.equal(await p.evaluate(()=>document.getElementById('rlShell').inert),false);await c.close();
  }
  // Exercise the production replay writer and results renderer with a complete,
  // labeled synthetic timing trace. Actual input is tested above, not here.
  {
   const {c,p}=await page();await ready(p,'/game.html?quick=1');await p.locator('[data-r278-start]').click();
   await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run');
   await p.evaluate(()=>{
    mode='pause';REDLINE_S2.begin();lap=1;REDLINE_S2.capture(0,0,st.p,true);
    for(let g=1;g<=4;g++){for(let j=1;j<=40;j++){const t=(g-1)*10+j*.25;REDLINE_S2.capture(t,t,st.p,false);}REDLINE_S2.checkpoint(g,g*10,g*10,GP[g-1],10);}
    raceT=40;REDLINE_S2.finishLap(40,40,GP[3],[10,10,10,10]);REDLINE_S2.finish(40,GP[3]);
    if(!REDLINE_S2.summary().clean)throw Error('synthetic trace rejected');
    redlineUI.results();mode='done';
   });
   await p.locator('.r278-next').waitFor();await p.screenshot({path:path.join(out,'finish-fixture.jpg'),type:'jpeg',quality:85});
   await p.locator('[data-op=r278-retry]').click();await p.waitForFunction(()=>redlineUI.current==='race'&&REDLINE_SIM_STATE()?.race.mode==='run',{},{timeout:10000});
   a(await p.evaluate(()=>REDLINE_S2.ghostMode()==='best'&&REDLINE_S2.status().ghostFrames>0));
   report.result={synthetic:true,pbGhost:true,retry:true};await c.close();
  }
  }
  // Verify actual hazard-aware spawn selection and a valid route for all drills
  // and all four rotating events, not merely the date-selection helper.
  for(const kind of ['drill','weekly'])for(let i=0;i<4;i++){
   if(process.env.ONLY_WEEKLY&&(kind!=='weekly'||(process.env.ONLY_WEEKLY!=='all'&&i!==Number(process.env.ONLY_WEEKLY))))continue;if(process.env.ONLY_CORE&&kind==='weekly')continue;
   const {c,p}=await page(),id=kind==='drill'?i+1:M.currentWeek()-((M.currentWeek()-i+4)%4);
   console.log('CHECK',kind,id);await ready(p,'/game.html?'+kind+'='+id+(kind==='weekly'?'&pace=100000':''));
   const v=await p.evaluate(()=>({course:REDLINE_WORLD,plan:sector153?.plan.id,spawn:sector153?.spawn?.p,bots:redlineUI.config.bots,handling:redlineUI.config.handlingMode}));
   a(v.spawn?.every(Number.isFinite),JSON.stringify(v));a.equal(v.bots,0);
   a.equal(v.plan,kind==='drill'?'drill'+id:M.eventFor(id).variant);
   a.equal(v.handling,kind==='drill'?'easy':'sport');
   if(kind==='weekly'){await p.evaluate(()=>redlineUI.setHandlingMode('expert'));a.equal(await p.evaluate(()=>redlineUI.config.handlingMode),'sport');}
   if(kind==='drill'){
    await p.locator('[data-r278-start]').click();
    await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run'&&REDLINE_MOUSE_LOCK_STATUS().locked,{},{timeout:11000});
    await p.keyboard.down('w');
    try{await p.waitForFunction(()=>redlineUI.current==='results',{},{timeout:16000});}finally{await p.keyboard.up('w');}
    const d=await p.evaluate(()=>sectorResult153&&({clean:sectorResult153.clean,time:sectorResult153.time,splits:sectorResult153.splits.length}));
    a(d?.clean&&d.splits===1&&d.time>0,JSON.stringify(d));v.flown=d;
   }

   if(kind==='weekly'&&i===0){
    await p.locator('[data-r278-start]').click();await p.waitForFunction(()=>REDLINE_SIM_STATE()?.race.mode==='run');
    await p.evaluate(()=>{
     // Cross each real gate plane, running the production crossing/settlement
     // code with fixture poses rather than claiming a completed human run.
     const ids=sector153.plan.indices.slice();
     ids.forEach((g,i)=>{const c=GP[g],n=GT[g].clone().normalize(),a=c.clone().addScaledVector(n,-3),b=c.clone().addScaledVector(n,3);raceT=(i+1)*3;sectorUpdate153(a,b,1/60);});
    });
    await p.locator('.r278-compare').waitFor();const text=await p.locator('.r278-next').innerText();a(text.includes('unverified'));a.equal(await p.locator('.r278-board li').count(),2);
    const href=await p.locator('.r278-compare a').getAttribute('href');a(new URL(href,base).searchParams.has('pace'));
    await p.screenshot({path:path.join(out,'weekly-finish-fixture.jpg'),type:'jpeg',quality:85});
   }
   report[kind==='drill'?'drills':'weekly'].push(v);await c.close();
  }
  a.deepEqual(report.errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log('UI278_PASS',JSON.stringify(report));
 }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);srv.close();process.exitCode=1;});
