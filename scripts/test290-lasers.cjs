'use strict';
/* REDLINE_DIST=dist159 node scripts/test290-lasers.cjs
 * Real Chrome launch and WebGL draw; deterministic bot positions isolate presentation and target semantics.
 * Optional REDLINE_COURSE=Iron\ Tide exercises legacy Three r128.
 */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const dist=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),course=process.env.REDLINE_COURSE||'Grand Gorge';
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg','.webm':'video/webm','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),n=u.pathname==='/'?'/index.html':u.pathname==='/game'?'/game.html':u.pathname;
 const f=path.resolve(dist,'.'+n);
 if(!f.startsWith(dist+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:768},reducedMotion:'reduce'});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===origin?route.continue():/supabase\.co$|onrender\.com$/.test(u.hostname)?route.fulfill({json:{ok:true}}):route.abort();});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/THREE\.WebGLProgram|Shader Error|runtime exception/i.test(m.text()))errors.push(m.text());});
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.locator('.r280-mode-picker [data-u172-mode=combat]').click();
  await page.locator('[data-course]').filter({hasText:course}).first().click();
  await page.locator('[data-op=launch]').click();
  await page.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run'&&window.REDLINE_STAGE1_LAST_RENDER?.drawCalls>0,null,{timeout:65000});
  const report=[];
  for(const v of [{width:1280,height:768},{width:390,height:844},{width:844,height:390}]){
   await page.setViewportSize(v);
   report.push(await page.evaluate(()=>{
    const visible=()=>{const e=document.getElementById('r290-laser-warning');return e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});};
    const b=CLASH.bots[0],other=CLASH.bots[1],el=document.getElementById('r290-laser-warning');if(!other)throw Error('Bot fixture needs two rivals');
    mode='run';raceT=30;st.ic=0;CLASH.shieldT=2;
    for(const q of CLASH.bots){q.fireT=999;q.telegraphT=0;q.mesh.visible=q===b||q===other;}
    r290IncomingAt=-Infinity;
    other.mesh.position.copy(st.p).add(new THREE.Vector3(75,18,-3));
    b.mesh.visible=true;b.mesh.position.copy(other.mesh.position).add(new THREE.Vector3(0,0,44));b.mesh.rotation.set(0,0,0);
    b.lockPoint.copy(other.mesh.position);const before=REDLINE_COMBAT188().shots;
    r188Fire(b,other);r290DrawIncoming(true);
    if(REDLINE_COMBAT188().shots!==before+1||visible())throw Error('Bot-v-bot shot alerted or did not fire');
    r188ClearFx(b);other.mesh.visible=false;
    b.mesh.position.copy(st.p).add(new THREE.Vector3(0,0,44));b.lockPoint.copy(st.p).add(new THREE.Vector3(0,.7,0));b.telegraphT=.5;
    r290DrawIncoming(true);if(visible())throw Error('Lock telegraph displayed a fire alert');
    b.telegraphT=0;r188Fire(b,st);r290DrawIncoming(true);
    if(REDLINE_COMBAT188().shots!==before+2||!visible())throw Error('Confirmed shot at pilot needs a visible warning');
    if(REDLINE_COMBAT188().activePulses!==2||!b.redShots.every(f=>f.a.visible&&f.a.material.isShaderMaterial))throw Error('Expected exactly two shader pulses');
    if(b.redShots[0].a.geometry!==b.redShots[1].a.geometry)throw Error('Expected shared geometry');
    const mesh0=b.redShots[0].a;Rn.render(S,cam);
    const drawn=Rn.info.render.calls,style=getComputedStyle(el),rect=el.getBoundingClientRect();
    if(Math.abs(rect.left+rect.width/2-innerWidth/2)>2||rect.left<4||rect.right>innerWidth-4)throw Error('Alert not centered or clipped');
    if(rect.top<innerHeight/2||rect.bottom>innerHeight/2+110||style.color!=='rgb(255, 88, 78)'||el.textContent!=='LASER INCOMING!!!')throw Error('Incorrect alert presentation');
    document.body.setAttribute('data-r280-flight-handoff','');if(visible())throw Error('HUD alert leaked through loading');document.body.removeAttribute('data-r280-flight-handoff');
    clashBotAdvanceRedLasers(b,.36);if(mesh0.visible||REDLINE_COMBAT188().activePulses)throw Error('Pulse lifetime is unbounded');
    raceT+=.85;r290DrawIncoming(true);if(visible())throw Error('Alert did not expire');
    r290IncomingAt=raceT;r290DrawIncoming(true);if(!visible())throw Error('Initial second shot alert missing');
    r290DrawIncoming(false);if(visible())throw Error('Alert leaked after pause');
    r290DrawIncoming(true);if(visible())throw Error('An old alert resumed after pause');
    return {width:innerWidth,height:innerHeight,center:rect.left+rect.width/2,font:style.fontSize,drawn,revision:THREE.REVISION};
   }));
  }
  assert.deepEqual(errors,[]);
  console.log('V290_LASER_BROWSER_PASS',JSON.stringify({course,report,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
