const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist159'),port=Number(process.env.REDLINE_QA_PORT||8842),server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.wasm':'application/wasm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});const listening=new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
(async()=>{await listening;const b=process.env.REDLINE_WEBKIT?await webkit.launch({headless:true}):await chromium.launch({channel:'chrome',headless:true,args:['--no-proxy-server','--proxy-bypass-list=*']});try{const course=process.env.REDLINE_TEST_COURSE||'grand',level=process.env.REDLINE_TEST_LEVEL||'club',tag=process.env.REDLINE_TEST_TAG||'candidate',seconds=Number(process.env.REDLINE_TEST_SECONDS||105);const p=await b.newPage(false?{viewport:{width:1024,height:600},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',reducedMotion:'no-preference'}:{viewport:{width:1440,height:810},reducedMotion:'no-preference'}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.stack||e.message)});p.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text().slice(0,400))});
await p.addInitScript(({course,level})=>{if(!sessionStorage.getItem('race210')){sessionStorage.setItem('race210','1');localStorage.setItem('redline_v16_options',JSON.stringify({course,model:'kestrel',bots:7,v211PackDefault:true,view:0,autoPointerLock:false,reducedMotion:false,handlingMode:'sport',v158HandlingDefault:true}));localStorage.setItem('redline_rival_difficulty154',level);localStorage.setItem('redline_rival_difficulty210',level);localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user:{id:'fixture'}}));localStorage.setItem('redline_graphics_preset','ultra');sessionStorage.setItem('redline159.target','course');sessionStorage.setItem('redline159.internal','1');}},{course,level});
await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({status:200,json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>{const n=new URL(r.request().url()).pathname.split('/').at(-1);return r.fulfill({status:200,json:n==='user'?{id:'fixture',email_confirmed_at:'2026-01-01',is_anonymous:false}:n==='redline_account_status_v128'?{linked:false}:[]})});
await p.route('http://127.0.0.1:'+port+'/**',async r=>{const f=path.resolve(root,'.'+(new URL(r.request().url()).pathname==='/'?'/index.html':new URL(r.request().url()).pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){console.error('LOCAL_ROUTE_MISS',JSON.stringify({url:r.request().url(),f,root,cwd:process.cwd(),exists:fs.existsSync(f)}));return r.fulfill({status:404,body:'Not found'});}return r.fulfill({path:f,contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.wasm':'application/wasm','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});});if(process.env.REDLINE_BASELINE_AI)await p.route('**/rivals154.js',r=>r.fulfill({path:'../evidence/v269/baseline-rivals.js',contentType:'text/javascript'}));await p.goto('http://127.0.0.1:'+port+'/game.html?menu=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.REDLINE_BOOT_PHASE==='menu-ready',{},{timeout:15000}).catch(async e=>{console.error('BOOT',await p.evaluate(()=>({phase:window.REDLINE_BOOT_PHASE,errors:window.REDLINE_BOOT_ERRORS,body:document.body.innerText.slice(0,700),engine:!!window.redlineUI})));throw e});assert.equal(await p.evaluate(()=>REDLINE_MENU166),true);await p.evaluate(()=>{redlineUI.config.bots=7;redlineUI.config.autoPointerLock=false;redlineUI.show('course')});await p.locator('[data-u172-mode="race"]').click();assert(await p.locator('.r270-brief').isVisible());await p.locator('.r157-route-map').evaluate(e=>e.decode());assert(await p.locator('.r157-route-map').evaluate(e=>e.naturalWidth>0));await p.locator('[data-op="launch"]').first().click();await p.waitForFunction(()=>window.redlineUI?.current==='race'&&typeof mode!=='undefined'&&mode==='run',{},{timeout:90000});











const output=path.resolve('../evidence/ui274'),fps=24,W=960,H=540;
await p.evaluate(({W,H,fps})=>{
 const root=REDLINE_DAM.root,V=THREE.Vector3,TAU=Math.PI*2,world=(x,y,z)=>root.localToWorld(new V(x,y,z));
 const camera=new THREE.PerspectiveCamera(63,W/H,.5,20000),rt=new THREE.WebGLRenderTarget(W,H,{depthBuffer:true});rt.texture.colorSpace=THREE.SRGBColorSpace;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d'),im=ctx.createImageData(W,H),pix=new Uint8Array(W*H*4);
 const craft=[...CLASH.bots.slice(0,5).map(b=>b.mesh.clone(true)),dr.clone(true)];for(const c of craft){c.visible=true;S.add(c);}
 const shots=Array.from({length:8},(_,i)=>{const core=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,1,6),new THREE.MeshBasicMaterial({color:i%2?0xff3b36:0x9bf9ff,toneMapped:false})),glow=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,1,8),new THREE.MeshBasicMaterial({color:i%2?0xff2525:0x45eaff,transparent:true,opacity:.23,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));const group=new THREE.Group();group.add(core,glow);S.add(group);return group;});
 // Local coordinates follow the actual spillway portal at y=97.
 const look=new V(),axis=new V(0,1,0);
 window.renderAttract274=(frame)=>{
 const t=frame/fps,a=t/30*TAU,ct=Math.cos(a),stt=Math.sin(a);
 const camPos=world(48+12*stt,133+5*Math.sin(a*2),197+11*ct);
 camera.position.copy(camPos);camera.lookAt(world(-5,107,3));camera.updateMatrixWorld(true);
 const old=Rn.getRenderTarget(),vp=Rn.getViewport(new THREE.Vector4()),sc=Rn.getScissor(new THREE.Vector4()),scTest=Rn.getScissorTest(),auto=Rn.autoClear,visible=dr.visible,hidden=CLASH.bots.map(b=>[b.mesh,b.mesh.visible]);
 // Two waves of three aircraft every 10 seconds. Phase offsets are periodic over 30 seconds.
 craft.forEach((c,i)=>{const wave=i>=3?5:0,phase=((t+wave-i%3*.36+1.5)%10+10)%10;
 const z=-180+phase*49,lane=[-10,8,0,10,-8,0][i]+3*Math.sin(phase*1.1+i),y=96+[0,4,-5,2,5,-3][i]+2*Math.sin(phase*.8+i);
 c.position.copy(world(lane,y,z));c.rotation.set(.015*Math.sin(phase+i),root.rotation.y+Math.PI,.11*Math.sin(phase*1.2+i));c.visible=phase<8.8;
 });
 for(let i=0;i<shots.length;i++){const g=shots[i],j=i%4,shooter=craft[j+(j>=2?1:0)],target=craft[(j+(j>=2?1:0)+1)%6],phase=((t+i*.17)%2+2)%2;g.visible=shooter.visible&&target.visible&&phase<.20&&shooter.position.distanceTo(target.position)<80&&shooter.position.distanceTo(camPos)<360;
 if(g.visible){const from=shooter.position.clone().add(new V(0,.4,0)),to=target.position.clone().add(new V(0,.4,0)),v=to.clone().sub(from);g.position.copy(from).addScaledVector(v,.5);g.quaternion.setFromUnitVectors(axis,v.clone().normalize());g.scale.set(1,v.length(),1);}}
 try{dr.visible=false;for(const [m] of hidden)m.visible=false;Rn.setRenderTarget(rt);Rn.setScissorTest(false);Rn.autoClear=true;Rn.clear();Rn.render(S,camera);Rn.readRenderTargetPixels(rt,0,0,W,H,pix);}
 finally{dr.visible=visible;for(const [m,v] of hidden)m.visible=v;for(const c of craft)c.visible=false;for(const g of shots)g.visible=false;Rn.setRenderTarget(old);Rn.setViewport(vp);Rn.setScissor(sc);Rn.setScissorTest(scTest);Rn.autoClear=auto;}
 for(let y=0;y<H;y++)im.data.set(pix.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);ctx.putImageData(im,0,0);return canvas.toDataURL('image/jpeg',.88).split(',')[1];
 };
},{W,H,fps});
if(process.env.UI274_PREVIEW){for(const i of [0,48,96,144,192,240,360,480,600]){const data=await p.evaluate(i=>renderAttract274(i),i);fs.writeFileSync(path.join(output,'shot-'+i+'.jpg'),Buffer.from(data,'base64'));}console.log('PREVIEW_DONE');}
else {const first=Number(process.env.UI274_FIRST||0),count=Number(process.env.UI274_COUNT||240),dir=path.join(output,'frames');fs.mkdirSync(dir,{recursive:true});for(let i=first;i<first+count;i+=8){const frames=await p.evaluate(({i,end})=>Array.from({length:end-i},(_,k)=>renderAttract274(i+k)),{i,end:Math.min(first+count,i+8)});for(let k=0;k<frames.length;k++)fs.writeFileSync(path.join(dir,String(i+k).padStart(4,'0')+'.jpg'),Buffer.from(frames[k],'base64'));if(i%48===0)console.log('frame',i);}console.log('CAPTURE_DONE',first,count);}
assert.deepEqual(errors,[]);
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
