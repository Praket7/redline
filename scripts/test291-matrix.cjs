'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const models=['kestrel','blade','copper','spirit','delorean','podracer','apex','batmobile','skycar'];
const all=[['Raven Sprint','raven'],['Grand Gorge','grand'],['Iron Tide','iron'],['Frost Vein','frost']];
const matrix=process.env.REDLINE_MATRIX?all.filter(([n,k])=>process.env.REDLINE_MATRIX.split(',').includes(k)):all;
const dir=fs.realpathSync(process.env.REDLINE_DIST||'dist159'),publicOrigin=process.env.REDLINE_RELEASE_ORIGIN;
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.glb':'model/gltf-binary','.wasm':'application/wasm','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.webm':'video/webm','.mp4':'video/mp4'};
const srv=http.createServer((q,r)=>{const n=new URL(q.url,'http://local').pathname,file=path.resolve(dir,'.'+(n==='/'?'/index.html':n==='/game'?'/game.html':n));if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.writeHead(404).end();r.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(r);});
(async()=>{
 await new Promise(res=>srv.listen(0,'127.0.0.1',res));const origin=publicOrigin||'http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const [name,course] of matrix){
  const ctx=await browser.newContext({viewport:{width:1100,height:690},reducedMotion:'no-preference'});
  const loops=process.env.REDLINE_MATRIX_MODELS?.split(',')||(course==='frost'?['kestrel']:models);
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin?r.continue():/supabase\.co$|onrender\.com$/.test(u.hostname)?r.fulfill({json:{ok:true}}):r.abort();});
  await ctx.addInitScript(({model,course})=>{
   if(!sessionStorage.getItem('r291-matrix')){
    sessionStorage.setItem('r291-matrix','1');localStorage.setItem('redline_graphics_preset','balanced');
    localStorage.setItem('redline_v16_options',JSON.stringify({model,course,view:0,autoPointerLock:false,reducedMotion:false,bots:3}));
   }
   const shown=e=>e?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
   const fresh=()=>({draws:[],cinema:[],blocked:[],count:[],wallFrames:0,ripFrames:0,ripFirst:null,slideFirst:null,cssRipMs:null,materials:[],layout:null,slider:null,last:'',frame:null});
   window.__matrix291=fresh();
   window.__reset291=()=>{window.__matrix291=fresh();};
   let patched=false;
   function sample(now){
    const m=window.__matrix291,d=window.REDLINE_ARRIVAL291?.();
    if(!patched&&d&&typeof Rn!=='undefined'&&typeof dr!=='undefined'){
     patched=true;const render=Rn.render;
     Rn.render=function(scene,camera,...arg){
      const m=window.__matrix291;
      if(camera===cam&&!Rn.getRenderTarget()&&r291Arrival.active&&m.draws.length<480)m.draws.push({u:r291Arrival.t,at:performance.now(),camera:cam.position.toArray(),craft:dr.position.toArray(),grid:st.p.toArray(),visible:dr.visible});
      return render.call(this,scene,camera,...arg);
     };
    }
    const count=shown(document.getElementById('rlCountdown'))?document.getElementById('rlCountdown').textContent.trim():'';
    if(count&&count!==m.last)m.count.push(count);m.last=count;
    const ripping=shown(document.getElementById('r290-reveal'));
    if(ripping){m.ripFrames++;m.ripFirst??=now;
     if(m.cssRipMs===null)m.cssRipMs=parseFloat(getComputedStyle(document.querySelector('#r290-reveal .r292-wall-left')).animationDuration)*1000;}
    if(d?.visible&&d.progress>.01)m.slideFirst??=now;
    if(d?.visible){
     if(shown(document.getElementById('rlBootCurtain'))||count)m.blocked.push(now);
     if(m.cinema.length<480)m.cinema.push([d.progress,d.airframe,d.course]);
    }
    if(document.querySelector('#rlBootCurtain[data-r290-flight]')){
     const wall=document.getElementById('r291-frame'),kind=wall?.dataset.r292Material;
     if(kind&&!m.materials.includes(kind))m.materials.push(kind);
     if(shown(wall))m.wallFrames++;
     if(!m.layout){
      const t=document.getElementById('r290-title'),r=t.getBoundingClientRect(),s=document.querySelector('.r291-slider i');
      m.layout=[Math.round(r.left),Math.round(r.top),innerWidth,innerHeight,t.textContent];m.slider=getComputedStyle(s).animationName;
     }
    }
    requestAnimationFrame(sample);
   }requestAnimationFrame(sample);
  },{model:loops[0],course});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await p.getByRole('button',{name:'Play',exact:true}).click();await p.locator('.r280-mode-picker [data-u172-mode=combat]').click();
  await p.locator('[data-course]').filter({hasText:name}).first().click();await p.locator('[data-op=launch]').click();
  try{for(let i=0;i<loops.length;i++){
   const model=loops[i];
   if(i>0)await p.evaluate(model=>{
    // Fixture only supplies the selected (possibly Career-locked) craft.
    // Every case uses the normal launch, asset loader, covers, draw and countdown.
    redlineUI.show('course');redlineUI.config.model=model;window.__reset291();redlineUI.launch();
   },model);
   await p.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race?.mode==='run'&&window.__matrix291.count.includes('GO'),null,{timeout:63000});
   const r=await p.evaluate(()=>({events:window.__matrix291,course:REDLINE_WORLD,model:redlineActiveAirframe(),release:REDLINE_RELEASE}));
   const a=r.events,first=a.draws[0],final=a.draws.at(-1),distance=(x,y)=>Math.hypot(...x.map((v,i)=>v-y[i]));
   assert.equal(r.course,course);assert.equal(r.model,model);assert.equal(r.release,process.env.REDLINE_EXPECT_RELEASE||'v296-race-entrance');
   assert.deepEqual(a.count,['3','2','1','GO']);assert(a.cinema.length>=6&&a.draws.length>=7);assert.deepEqual(a.blocked,[]);
   assert(a.cinema.every(e=>e[1]===model&&e[2]===course));assert.equal(first.u,0);assert.equal(final.u,1);
   assert(distance(first.craft,first.grid)>10);assert(distance(final.craft,final.grid)<2.5);
   assert(distance(first.camera,final.camera)>4);assert(a.draws.every(e=>Math.hypot(e.grid[0]-first.grid[0],e.grid[2]-first.grid[2])<.015));
   if(i===0){
    // A cross-document course launch always gives the first-paint cover time.
    assert(a.layout&&a.layout[0]>=0&&a.layout[0]<a.layout[2]*.16&&a.layout[1]>a.layout[3]*.49,a.layout);
    assert.equal(a.layout[4],name);assert.equal(a.slider,'r291-scan');
   }
   assert.deepEqual(a.materials,[{raven:'rock',grand:'rock',iron:'steel',frost:'ice'}[course]]);assert.equal(a.cssRipMs,590);assert(a.ripFrames>0&&a.slideFirst>=a.ripFirst+480);
   assert(final.at-a.slideFirst>=1290,'craft slide was compressed');
   const p0=await p.evaluate(()=>REDLINE_SIM_STATE().craft);
   await p.keyboard.down('w');
   try{await p.waitForFunction(a=>{const c=REDLINE_SIM_STATE().craft;return c.speed>4&&Math.hypot(c.x-a.x,c.z-a.z)>10;},p0,{timeout:6500});}
   finally{await p.keyboard.up('w');}
   assert.deepEqual(errors,[]);
   console.log('V292_MATRIX_PASS',JSON.stringify({course,model,frames:a.draws.length,movement:Math.round(distance(first.craft,final.craft)),camera:Math.round(distance(first.camera,final.camera)),countdown:a.count,wallFrames:a.wallFrames,ripFrames:a.ripFrames,ripToSlide:Math.round(a.slideFirst-a.ripFirst),slideMs:Math.round(final.at-a.slideFirst),cssRipMs:a.cssRipMs,release:r.release,errors}));
  }}catch(e){console.error('V292_MATRIX_FAILURE',name,errors,await p.evaluate(()=>({url:location.href,phase:window.REDLINE_BOOT_PHASE,screen:window.redlineUI?.current,state:window.REDLINE_SIM_STATE?.()?.race,model:window.REDLINE_ARRIVAL291?.(),m:{...window.__matrix291,draws:window.__matrix291.draws.slice(-3),cinema:window.__matrix291.cinema.slice(-3)}})));throw e;}
  finally{await ctx.close();}
 }}finally{await browser.close();await new Promise(r=>srv.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;srv.close();});
