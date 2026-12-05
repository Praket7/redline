const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist159'),port=Number(process.env.REDLINE_QA_PORT||8842),server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.wasm':'application/wasm'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});server.listen(port,'127.0.0.1');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const course=process.env.REDLINE_TEST_COURSE||'raven',level='adaptive',tag=process.env.REDLINE_TEST_TAG||'v221',model=process.env.REDLINE_TEST_MODEL||'kestrel',seconds=Number(process.env.REDLINE_TEST_SECONDS||90);const p=await b.newPage({viewport:{width:1440,height:810},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(({course,level,model})=>{if(!sessionStorage.getItem('race210')){sessionStorage.setItem('race210','1');localStorage.setItem('redline_v16_options',JSON.stringify({course,model,bots:7,v211PackDefault:true,view:0,autoPointerLock:false,reducedMotion:true,handlingMode:'expert',v158HandlingDefault:true}));localStorage.setItem('redline_rival_difficulty154',level);localStorage.setItem('redline_rival_difficulty210',level);localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user:{id:'fixture'}}));sessionStorage.setItem('redline159.target','course');}},{course,level,model});
await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({status:200,json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>{const n=new URL(r.request().url()).pathname.split('/').at(-1);return r.fulfill({status:200,json:n==='user'?{id:'fixture',email_confirmed_at:'2026-01-01',is_anonymous:false}:n==='redline_account_status_v128'?{linked:false}:[]})});
await p.goto('http://127.0.0.1:'+port+'/game.html?redlineTest=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.REDLINE_BOOT_PHASE==='game-ready'||window.REDLINE_BOOT_PHASE==='hangar-ready',{},{timeout:90000});await p.evaluate(()=>{redlineUI.config.bots=7;redlineUI.config.autoPointerLock=false;redlineUI.show('course')});await p.locator('[data-u172-mode="race"]').click();await p.locator('[data-op="launch"]').first().click();await p.waitForFunction(()=>redlineUI.current==='race'&&mode==='run',{},{timeout:90000});


const report=await p.evaluate(()=>{
 mode='pause';localStorage.removeItem(REDLINE_PACE229.KEY);resetClash();
 const start=window.REDLINE_PACE_STATUS229(),key=start.frozen.key,assert=(v,m)=>{if(!v)throw Error(m);};
 assert(start.frozen.eligible&&start.frozen.level==='adaptive'&&start.frozen.pace===0,'initial calibration unavailable '+JSON.stringify(start));
 const n=sprintGateCount(),laps=sprintMaxLaps(),total=n*laps;
 // Inject a complete, valid replay and settled AI result; this is a fixture, not a flown human race.
 REDLINE_S2.begin();lap=1;REDLINE_S2.capture(0,0,st.p,true);
 for(let l=1;l<=laps;l++){lap=l;for(let g=1;g<=n;g++){const t=((l-1)*n+g)*5;REDLINE_S2.checkpoint(g,t,g*5,GP[g-1],5);}}
 raceT=total*5;REDLINE_S2.finish(raceT,GP[n-1]);
 assert(REDLINE_S2.summary().clean,'fixture replay rejected '+JSON.stringify(REDLINE_S2.summary()));
 for(const b of CLASH.bots){b.finishSec=raceT*.80+b.index*.1;b.aiLastGate154=total;}
 mode='done';r214FinishBegin(true);const saved=window.REDLINE_PACE_STATUS229();
 assert(saved.saved&&saved.saved.samples===1&&saved.saved.pace<0,'settlement failed '+JSON.stringify(saved));
 assert(saved.frozen.pace===0,'changed midrace');r229Settle(r214Finish,CLASH.bots);assert(REDLINE_PACE229.read(localStorage,key).samples===1,'duplicate record');
 resetClash();const next=window.REDLINE_PACE_STATUS229();assert(next.frozen.pace===saved.saved.pace&&CLASH.bots.every(b=>b.ai154.adapt===saved.saved.pace),'not applied at restart');
 const b=CLASH.bots[0];b.mesh.visible=true;b.telegraphT=.6;b.lockTotal=.8;b.targetBot=null;r229ThreatDraw(true);const warn=document.getElementById('r229Threat');assert(warn&&!warn.hidden&&warn.textContent.includes(b.label),'no warning');b.telegraphT=0;r229ThreatDraw(true);assert(warn.hidden,'stale warning');
 const original=redlineUI.config.handlingMode;redlineUI.config.handlingMode=original==='easy'?'expert':'easy';resetClash();const changed=window.REDLINE_PACE_STATUS229();assert(changed.frozen.key!==key&&changed.frozen.pace===0,'cross-handling contamination');redlineUI.config.handlingMode=original;
 localStorage.setItem('redline_rival_difficulty210','elite');resetClash();assert(CLASH.bots.every(b=>b.ai154.adapt===0),'fixed difficulty modified');
 return {start,saved,next,changed,warning:true,fixture:true};
});
assert.deepEqual(errors,[]);fs.writeFileSync('../evidence/v229/pace-browser-'+course+'.json',JSON.stringify({report,errors},null,2));console.log('V229_PACE_BROWSER_PASS',course,JSON.stringify(report));await p.close();
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
