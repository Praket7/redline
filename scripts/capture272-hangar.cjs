const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve('dist159'),server=http.createServer((req,res)=>{let n=new URL(req.url,'http://localhost').pathname;if(n==='/')n='/index.html';const f=path.resolve(root,'.'+n);if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{const ext=path.extname(f),type={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.wasm':'application/wasm'}[ext]||'application/octet-stream';res.setHeader('Content-Type',type);res.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(res);}catch{res.writeHead(404).end();}});server.listen(8861,'127.0.0.1');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE',e.message)});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CONSOLE',m.type(),m.text().slice(0,350));if(/shader error|WebGLProgram|GL_INVALID|Feedback loop formed/i.test(m.text()))errors.push(m.text());});await p.addInitScript(()=>{if(!sessionStorage.getItem('v184hangar')){sessionStorage.setItem('v184hangar','1');localStorage.setItem('redline159.auth',JSON.stringify({access_token:'fixture-access',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user:{id:'fixture'}}));localStorage.setItem('redline_v16_options',JSON.stringify({course:'grand',model:'kestrel',bots:0,view:0,autoPointerLock:false,reducedMotion:true,handlingMode:'expert',v158HandlingDefault:true}));}});
await p.route('https://redline-shared-authority.onrender.com/**',r=>r.fulfill({status:200,json:{ok:true}}));await p.route('https://gudzbisvhrvmduvbtcrh.supabase.co/**',r=>{const n=new URL(r.request().url()).pathname.split('/').at(-1);return r.fulfill({status:200,json:n==='user'?{id:'fixture',email_confirmed_at:'2026-01-01',is_anonymous:false}:n==='redline_account_status_v128'?{linked:false}:[]});});


await p.route('**/assets/engine163/*.js',async r=>{
const f=path.join(root,new URL(r.request().url()).pathname.slice(1));
const original=fs.readFileSync(f,'utf8'),a=original.indexOf('function r226HangarRender(id){'),z=original.indexOf('window.REDLINE_HANGAR_RENDER226=r226HangarRender;',a);assert(a>=0&&z>a);let s=original.slice(a,z);const replace=(a,b)=>{assert(s.includes(a),a);s=s.replace(a,b)};
replace('const W=1280,H=720,scene=new THREE.Scene(),root=source.clone(true);','const W=1600,H=900,scene=new THREE.Scene(),root=source.clone(true);');
replace('const cam=new THREE.PerspectiveCamera(37,W/H,.1,90)','const cam=new THREE.PerspectiveCamera(46,W/H,.1,90)');
replace('const distance=Math.max(id===\'spirit\'?9.5:10.4,h*1.75+3.8);cam.position.copy(aim).addScaledVector(dir,distance);cam.lookAt(aim);','const distance=Math.max(12.1,h*1.75+4.1);cam.position.copy(aim).addScaledVector(dir,distance);cam.lookAt(aim);cam.setViewOffset(W,H,-W*.17,0,W,H);');
replace('roughness:.50,metalness:.16,bumpMap:ft','roughness:.29,metalness:.31,bumpMap:ft');
replace('const ambient=new THREE.HemisphereLight',`const r272Rim=new THREE.MeshBasicMaterial({color:0xff283a,toneMapped:false}),banner=new THREE.MeshStandardMaterial({color:0x8d151d,roughness:.83}),rimWhite=new THREE.MeshBasicMaterial({color:0xe1f3ff,toneMapped:false});mats.push(r272Rim,banner,rimWhite);
for(const x of [-13,13]){box(x,4.8,12.45,2.5,7,.05,banner);box(x,1.2,12.35,2.5,.12,.07,r272Rim);for(let j=0;j<3;j++)box(x-0.8+j*.8,2.1,12.32,.4,.08,.07,rimWhite);}
for(const x of [-16,16])for(const z of [-9,1,10]){box(x,4.3,z,.12,3.2,.12,rimWhite);box(x,1.0,z,.13,.18,.13,r272Rim);}
const rg=new THREE.RingGeometry(5.55,5.62,96);geos.push(rg);const ring=new THREE.Mesh(rg,rimWhite);ring.rotation.x=-Math.PI/2;ring.position.y=.032;scene.add(ring);
for(let j=0;j<12;j++){const a=j*Math.PI/6;const l=new THREE.PointLight(0xff283a,7,5,2);l.position.set(5.5*Math.cos(a),.12,5.5*Math.sin(a));scene.add(l);}
const ambient=new THREE.HemisphereLight`);
return r.fulfill({body:original.slice(0,a)+s+original.slice(z),contentType:'text/javascript'});});
await p.goto('http://127.0.0.1:8861/game.html?redlineTest=1',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>['game-ready','hangar-ready'].includes(window.REDLINE_BOOT_PHASE),{},{timeout:90000});
await p.evaluate(()=>{redlineUI.config.reducedMotion=true;redlineUI.show('solo');});
const dst=path.resolve('assets/ui272');fs.mkdirSync(dst,{recursive:true});
const report=[];
for(const id of ['kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar']){
 await p.locator('#rl45ModelTrack [data-model="'+id+'"]').click();
 await p.waitForFunction(id=>window.REDLINE_HANGAR_POSE_STATUS?.().airframe===id&&window.REDLINE_HANGAR_POSE_STATUS?.().switchPhase==='settled'&&window.REDLINE_SHOWROOM?.selectedReady,id,{timeout:22000});
 await p.waitForTimeout(150);
 const v=await p.evaluate(id=>window.REDLINE_HANGAR_RENDER226(id),id);
 const data=Buffer.from(v.data.split(',')[1],'base64');assert(data.length>20000,id+' too small');fs.writeFileSync(path.join(dst,'hero-'+id+'.webp'),data);
 const {data:_,...row}=v;report.push({id,bytes:data.length,...row});console.log('RENDER',JSON.stringify(report.at(-1)));
}
fs.writeFileSync('../evidence/ui272/hangar-renders.json',JSON.stringify({report,errors},null,2));assert.deepEqual(errors,[]);
}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
