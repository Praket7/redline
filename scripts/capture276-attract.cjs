const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(process.env.REDLINE_DIST||'dist159'),port=Number(process.env.REDLINE_QA_PORT||8842),server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.wasm':'application/wasm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});const listening=new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
(async()=>{await listening;const b=process.env.REDLINE_WEBKIT?await webkit.launch({headless:true}):await chromium.launch({channel:'chrome',headless:true,args:['--no-proxy-server','--proxy-bypass-list=*']});try{const course=process.env.REDLINE_TEST_COURSE||'grand',level=process.env.REDLINE_TEST_LEVEL||'club',tag=process.env.REDLINE_TEST_TAG||'candidate',seconds=Number(process.env.REDLINE_TEST_SECONDS||105);const p=await b.newPage(false?{viewport:{width:1024,height:600},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',reducedMotion:'no-preference'}:{viewport:{width:1440,height:810},reducedMotion:'no-preference'}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.stack||e.message)});p.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text().slice(0,400))});
await p.addInitScript(({course,level})=>{if(!sessionStorage.getItem('race210')){sessionStorage.setItem('race210','1');localStorage.setItem('redline_v16_options',JSON.stringify({course,model:'kestrel',bots:7,v211PackDefault:true,view:0,autoPointerLock:false,reducedMotion:false,handlingMode:'sport',v158HandlingDefault:true}));localStorage.setItem('redline_rival_difficulty154',level);localStorage.setItem('redline_rival_difficulty210',level);localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user:{id:'fixture'}}));localStorage.setItem('redline_graphics_preset','ultra');sessionStorage.setItem('redline159.target','course');sessionStorage.setItem('redline159.internal','1');}},{course,level});
await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({status:200,json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>{const n=new URL(r.request().url()).pathname.split('/').at(-1);return r.fulfill({status:200,json:n==='user'?{id:'fixture',email_confirmed_at:'2026-01-01',is_anonymous:false}:n==='redline_account_status_v128'?{linked:false}:[]})});
await p.route('http://127.0.0.1:'+port+'/**',async r=>{const f=path.resolve(root,'.'+(new URL(r.request().url()).pathname==='/'?'/index.html':new URL(r.request().url()).pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){console.error('LOCAL_ROUTE_MISS',JSON.stringify({url:r.request().url(),f,root,cwd:process.cwd(),exists:fs.existsSync(f)}));return r.fulfill({status:404,body:'Not found'});}return r.fulfill({path:f,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.wasm':'application/wasm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});});if(process.env.REDLINE_BASELINE_AI)await p.route('**/rivals154.js',r=>r.fulfill({path:'../evidence/v269/baseline-rivals.js',contentType:'text/javascript'}));await p.goto('http://127.0.0.1:'+port+'/game.html?menu=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.REDLINE_BOOT_PHASE==='menu-ready',{},{timeout:15000}).catch(async e=>{console.error('BOOT',await p.evaluate(()=>({phase:window.REDLINE_BOOT_PHASE,errors:window.REDLINE_BOOT_ERRORS,body:document.body.innerText.slice(0,700),engine:!!window.redlineUI})));throw e});assert.equal(await p.evaluate(()=>REDLINE_MENU166),true);await p.evaluate(()=>{redlineUI.config.bots=7;redlineUI.config.autoPointerLock=false;redlineUI.show('course')});await p.locator('[data-u172-mode="race"]').click();assert(await p.locator('[data-u172-mode=race]').isVisible());await p.locator('[data-op="launch"]').first().click();await p.waitForFunction(()=>window.redlineUI?.current==='race'&&typeof mode!=='undefined'&&mode==='run',{},{timeout:90000});











const output=path.resolve(process.env.UI276_OUTPUT||'../evidence/ui276'),fps=24,W=Number(process.env.UI276_WIDTH||960),H=Number(process.env.UI276_HEIGHT||540);
assert(W>=640&&H>=360&&W<=1920&&H<=1080&&W*9===H*16,'Use a supported 16:9 capture resolution');
fs.mkdirSync(output,{recursive:true});
await p.evaluate(({W,H,fps})=>{
 const root=REDLINE_DAM.root,V=THREE.Vector3,TAU=Math.PI*2,world=(x,y,z)=>root.localToWorld(new V(x,y,z));
 const camera=new THREE.PerspectiveCamera(63,W/H,.5,20000),rt=new THREE.WebGLRenderTarget(W,H,{depthBuffer:true});rt.texture.colorSpace=THREE.SRGBColorSpace;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d'),im=ctx.createImageData(W,H),pix=new Uint8Array(W*H*4);

 const craft=CLASH.bots.slice(0,6).map(b=>{const mesh=b.mesh.clone(true),shield=b.shield.clone();shield.material=b.shield.material.clone();shield.material.opacity=.14;mesh.visible=false;shield.visible=false;S.add(mesh,shield);return {mesh,shield,index:b.index,raceShots:0};});
 const debris=[REDLINE_DESTRUCTION.create(THREE,S),REDLINE_DESTRUCTION.create(THREE,S)];
 const flash=[0,1].map(()=>{const x=new THREE.Sprite(new THREE.SpriteMaterial({map:laserFlare,color:0xff6934,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));S.add(x);x.visible=false;return x});
 const stats={frames:0,laserFrames:0,shieldFrames:0,destructionFrames:0,speedMin:116,speedMax:130};
 const period=6,wrap=(t)=>((t%period)+period)%period;
 const pos=(i,p)=>{const lane=[-8,9,-2,9,-8,2][i]+2.8*Math.sin(p*1.8+i),y=97+[3,-3,4,-2,4,-4][i]+1.8*Math.sin(p*1.6+i),z=-310+([116,124,130][i%3])*p+[62,0,-66][i%3];return world(lane,y,z)};
 function pose(b,i,p){b.mesh.position.copy(pos(i,p));const forward=pos(i,p+.01).sub(b.mesh.position);b.mesh.rotation.set(-Math.atan2(forward.y,Math.hypot(forward.x,forward.z)),Math.atan2(-forward.x,-forward.z),.14*Math.sin(p*1.8+i));b.mesh.updateMatrixWorld(true);}
 function hideShots(b){for(const fx of b.redShots||[])for(const o of [fx.a,fx.b,fx.glow,fx.muzzle,fx.impact])o.visible=false;}
 function seeded(seed,fn){const rand=Math.random;let x=seed;Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};try{return fn()}finally{Math.random=rand}}
 window.attract276Stats=stats;
 window.renderAttract276=(frame)=>{
 const t=frame/fps,a=t/30*TAU,camPos=world(45+11*Math.sin(a),132+4*Math.sin(a*2),205+10*Math.cos(a));camera.position.copy(camPos);camera.lookAt(world(20,105,4));camera.updateMatrixWorld(true);
 const old=Rn.getRenderTarget(),vp=Rn.getViewport(new THREE.Vector4()),sc=Rn.getScissor(new THREE.Vector4()),scTest=Rn.getScissorTest(),auto=Rn.autoClear,visible=dr.visible,hidden=CLASH.bots.map(b=>[b.mesh,b.mesh.visible]);
 let lasers=0,shields=0,breaks=0;
 craft.forEach((b,i)=>{const p=wrap(t+(i>=3?3:0));pose(b,i,p);b.mesh.visible=p<5.4&&!(i%3===0&&p>=3.42);b.shield.visible=i%3===0&&p>=2.62&&p<3.02&&b.mesh.visible;b.shield.position.copy(b.mesh.position);b.shield.material.opacity=.10+.10*Math.pow(Math.sin((p-2.62)*12),2);if(b.shield.visible)shields++;hideShots(b);});
 // Same twin red laser meshes, muzzle/impact sprites and pulse timing used by live rival combat.
 for(let g=0;g<2;g++){const p=wrap(t+g*3),lead=g*3,shooter=lead+1,b=craft[shooter];for(const shot of [2.79,3.13,3.42]){const age=p-shot;if(age<0||age>=.34)continue;
   const saved=b.mesh.position.clone(),rotation=b.mesh.rotation.clone();pose(b,shooter,shot);clashBotEmitRedLasers(b,pos(lead,shot),true);clashBotAdvanceRedLasers(b,age);b.mesh.position.copy(saved);b.mesh.rotation.copy(rotation);b.mesh.updateMatrixWorld(true);lasers++;
 }
 debris[g].clear();flash[g].visible=false;const age=p-3.42;
 if(age>=0&&age<1.15){const at=pos(lead,3.42),velocity=pos(lead,3.43).sub(at).multiplyScalar(70);seeded(276+g,()=>{debris[g].explode(at,velocity);for(let left=age;left>1e-5;left-=1/60)debris[g].update(Math.min(left,1/60));});flash[g].visible=age<.48;flash[g].position.copy(at).addScaledVector(velocity,age*.45);flash[g].scale.setScalar(12+30*age);flash[g].material.opacity=Math.max(0,1-age/.48);breaks++;}
 }
 stats.frames++;if(lasers)stats.laserFrames++;if(shields)stats.shieldFrames++;if(breaks)stats.destructionFrames++;
 try{dr.visible=false;for(const [m] of hidden)m.visible=false;Rn.setRenderTarget(rt);Rn.setScissorTest(false);Rn.autoClear=true;Rn.clear();Rn.render(S,camera);Rn.readRenderTargetPixels(rt,0,0,W,H,pix);}
 finally{dr.visible=visible;for(const [m,v] of hidden)m.visible=v;for(const b of craft){b.mesh.visible=false;b.shield.visible=false;hideShots(b);}for(const x of debris)x.clear();for(const x of flash)x.visible=false;Rn.setRenderTarget(old);Rn.setViewport(vp);Rn.setScissor(sc);Rn.setScissorTest(scTest);Rn.autoClear=auto;}
 for(let y=0;y<H;y++)im.data.set(pix.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);ctx.putImageData(im,0,0);return canvas.toDataURL('image/jpeg',W>960?.96:.88).split(',')[1];
 };
},{W,H,fps});
if(process.env.UI276_PREVIEW){for(const i of [62,67,70,75,82,84,87,92,100]){const data=await p.evaluate(i=>renderAttract276(i),i);fs.writeFileSync(path.join(output,'shot-'+i+'.jpg'),Buffer.from(data,'base64'));}console.log('PREVIEW_DONE',await p.evaluate(()=>attract276Stats));}
else {const first=Number(process.env.UI276_FIRST||0),count=Number(process.env.UI276_COUNT||240),dir=path.join(output,'frames');fs.mkdirSync(dir,{recursive:true});for(let i=first;i<first+count;i+=8){const frames=await p.evaluate(({i,end})=>Array.from({length:end-i},(_,k)=>renderAttract276(i+k)),{i,end:Math.min(first+count,i+8)});for(let k=0;k<frames.length;k++)fs.writeFileSync(path.join(dir,String(i+k).padStart(4,'0')+'.jpg'),Buffer.from(frames[k],'base64'));if(i%48===0)console.log('frame',i);}const stats=await p.evaluate(()=>attract276Stats);fs.writeFileSync(path.join(output,'capture-'+first+'.json'),JSON.stringify(stats));console.log('CAPTURE_DONE',first,count,stats);}
assert.deepEqual(errors,[]);
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
