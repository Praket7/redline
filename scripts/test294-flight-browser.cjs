'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const dir=fs.realpathSync(process.env.REDLINE_DIST||'dist159');
const external=process.env.REDLINE_RELEASE_ORIGIN;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((q,r)=>{
 const n=new URL(q.url,'http://local').pathname,f=path.resolve(dir,'.'+(n==='/'?'/index.html':path.extname(n)?n:n+'.html'));
 if(!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});fs.createReadStream(f).pipe(r);
});
const cases=JSON.parse(process.env.REDLINE_MOTION_CASES||'[{"course":"Grand Gorge","exact":true},{"course":"Iron Tide"},{"course":"Frost Vein","reduce":true,"mobile":true}]');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=external||'http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({channel:'chrome'});
 try{for(const c of cases){
  const ctx=await b.newContext({viewport:c.mobile?{width:390,height:844}:{width:1366,height:768},reducedMotion:c.reduce?'reduce':'no-preference',deviceScaleFactor:c.mobile?2:1});
  await ctx.addInitScript(()=>{
   if(!sessionStorage.getItem('r294-fixture')){
    sessionStorage.setItem('r294-fixture','1');
    localStorage.setItem('redline_v16_options',JSON.stringify({model:'kestrel',view:0,autoPointerLock:false,reducedMotion:false,effectIntensity:85}));
   }
  });
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin?r.continue():/supabase\.co$|onrender\.com$/.test(u.hostname)?r.fulfill({json:{ok:true}}):r.abort();});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|render exception|runtime exception|preparation failed/i.test(m.text()))errors.push(m.text());});
  await p.goto(origin+'/game',{waitUntil:'domcontentloaded'});
  await p.locator('.r283-play [data-r283-track]').filter({hasText:c.course}).click();
  await p.locator('[data-op=launch]').click();
  await p.waitForFunction(()=>window.REDLINE_SIM_STATE?.()?.race.mode==='run'&&document.getElementById('rlCountdown').style.display==='none',null,{timeout:65000});
  await p.bringToFront();
  const report=await p.evaluate(()=>({world:REDLINE_WORLD,release:REDLINE_RELEASE,three:THREE.REVISION,hz:REDLINE_SIM_DIAGNOSTICS().hz}));
  if(c.exact)report.exact=await p.evaluate(()=>{
   let seed=398441,hit=0,sweeps=0,checked=0;
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   for(let j=0;j<18000;j++){
    const k=Math.floor(rnd()*PX.length),x=PX[k]+(rnd()-.5)*450,z=PZ[k]+(rnd()-.5)*450,y=gh(x,z)+rnd()*180-30;
    const from=new THREE.Vector3(x,y,z),to=from.clone().add(new THREE.Vector3((rnd()-.5)*70,(rnd()-.5)*60,(rnd()-.5)*70)),r=1+12*rnd();
    const set=CLIFF_COLLIDER.probeSweep(from,to,r);
    if(set)sweeps++;
    for(const f of [0,.19,.5,.81,1]){
     const p=from.clone().lerp(to,f),expected=!!CLIFF_COLLIDER.contact(p,r,from);
     for(const candidates of [null,set])if(CLIFF_COLLIDER.blocked(p,r,from,candidates)!==expected)throw new Error('probe disagreed at '+p.toArray()+' r='+r+' f='+f);
     hit+=Number(expected);checked++;
    }
   }
   return {hit,sweeps,checked};
  });
  await p.keyboard.down('w');await p.keyboard.down('Shift');
  await p.waitForFunction(()=>window.REDLINE_BOOST_MOTION294?.()?.lit&&window.REDLINE_BOOST_MOTION294().amount>.10,null,{timeout:7500});
  report.boost=await p.evaluate(()=>{
   const fx=S.getObjectByName('Redline afterburner');
   return {...REDLINE_BOOST_MOTION294(),vertices:fx.geometry.attributes.position.count,passes:fx.material.forceSinglePass??null};
  });
  if(!c.reduce&&process.env.REDLINE_MOTION_SHOTS)await p.screenshot({path:path.join(process.env.REDLINE_MOTION_SHOTS,report.world+'-boost.jpg'),type:'jpeg',quality:87});
  await p.keyboard.up('Shift');
  report.releaseFade=await p.evaluate(()=>new Promise(resolve=>{
   const samples=[],t=performance.now();
   function sample(n){const m=REDLINE_BOOST_MOTION294();if(!m.lit)samples.push({visible:m.visible,amount:m.amount});if(n-t>=530)return resolve(samples);requestAnimationFrame(sample);}
   requestAnimationFrame(sample);
  }));
  assert(report.releaseFade.some(a=>a.visible&&a.amount>0),'needs a visible boost fade');
  assert(report.releaseFade.some(a=>!a.visible),'must fully fade');
  await p.keyboard.up('w');
  // Place the test pilot just before the real checkpoint instead of spending a
  // lap steering under automation. The keyboard and actual crossing rule do
  // the rest; the test does not call the animation or grant any checkpoint.
  const gateTest=await p.evaluate(()=>{
   const i=gate,d=GT[i].clone().normalize(),p=GP[i].clone().addScaledVector(d,-11);
   st.p.copy(p);prevPlayerPosition.copy(p);st.yaw=Math.atan2(-d.x,-d.z);FL.yaw=st.yaw;
   FL.x=p.x;FL.y=p.y;FL.z=p.z;FL.speed=st.spd=68;FL.vx=d.x*68;FL.vz=d.z*68;FL.vy=0;
   cameraRigReset=true;st.kickRemaining=0;st.lastFreePoint=null;
   return {i};
  });
  await p.keyboard.down('w');
  await p.waitForFunction(i=>REDLINE_SIM_STATE().race.gate!==i,gateTest.i,{timeout:6000});
  report.checkpoint=await p.evaluate(()=>({gate:r294GateIndex,visible:r294GateEcho.visible,scale:r294GateEcho.scale.x,opacity:r294GateMaterial.opacity}));
  if(c.reduce)assert.equal(report.checkpoint.visible,false);
  else{
   assert.equal(report.checkpoint.gate,gateTest.i);
   assert(report.checkpoint.visible&&report.checkpoint.opacity>0);
   if(process.env.REDLINE_MOTION_SHOTS)await p.screenshot({path:path.join(process.env.REDLINE_MOTION_SHOTS,report.world+'-checkpoint.jpg'),type:'jpeg',quality:87});
   await p.waitForFunction(()=>!r294GateEcho.visible,null,{timeout:2000});
  }
  await p.keyboard.up('w');
  assert.equal(report.hz,60);assert.equal(report.boost.vertices,624);assert.deepEqual(errors,[]);
  if(c.reduce)assert.equal(report.boost.ignition,0);
  if(c.exact){assert(report.exact.hit>100&&report.exact.sweeps>1000);assert.equal(report.exact.checked,90000);}
  report.releaseFade={samples:report.releaseFade.length,faded:true};
  console.log('V294_FLIGHT_BROWSER_PASS',JSON.stringify(report));await ctx.close();
 }}finally{await b.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
