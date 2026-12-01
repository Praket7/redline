'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib');
module.exports=function(out){
const frost=path.join(out,'assets/frost'),read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
const original=JSON.parse(read('assets/frost/meshes.json')),next=JSON.parse(read('assets/frost/stream181/meshes.json'));
assert.equal(next.meshes.length,original.meshes.length);assert.equal(next.fullTriangles,original.triangles);
const basePacks=next.packs.map(n=>fs.readFileSync(path.join(frost,n))),oldPacks=original.packs.map(n=>fs.readFileSync(path.join(frost,n)));
function verify(item,data){assert.equal(data.length,item.bytes);const raw=zlib.gunzipSync(data),n=raw.readUInt32LE(0),ni=raw.readUInt32LE(4);assert.equal(n,item.vertices,item.name);assert.equal(ni,item.triangles*3,item.name);assert.equal(raw.length,8+n*26+ni*4);for(let i=0;i<ni;i++)assert(raw.readUInt32LE(8+n*26+i*4)<n,item.name);}
for(let i=0;i<next.meshes.length;i++){const a=original.meshes[i],b=next.meshes[i],data=basePacks[b.pack].subarray(b.offset,b.offset+b.bytes);assert.equal(a.name,b.name);assert.deepEqual(a.bounds,b.bounds);verify(b,data);if(!b.streamId)assert(data.equals(oldPacks[a.pack].subarray(a.offset,a.offset+a.bytes)),a.name);}
for(const a of next.stream){const data=fs.readFileSync(path.join(frost,a.file));verify(a,data);const old=original.meshes.find(x=>x.name===a.name);assert(data.equals(oldPacks[old.pack].subarray(old.offset,old.offset+old.bytes)),a.name);}
write('assets/frost/meshes.json',JSON.stringify(next));
for(const n of original.packs)fs.rmSync(path.join(frost,n));
const kdir=path.join(frost,'ktx181');
for(const n of ['atlas-diff','atlas-nor_gl','atlas-rough']){const b=fs.readFileSync(path.join(kdir,n+'.ktx2'));assert.equal(b.subarray(0,12).toString('hex'),'ab4b5458203230bb0d0a1a0a');assert.equal(b.readUInt32LE(20),4096);assert.equal(b.readUInt32LE(24),4096);assert(b.readUInt32LE(40)>1);}
let s=read('assets/frost/runtime.js');const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v181 anchor '+a.slice(0,110));s=s.replace(a,()=>b);};
rep("const texturePromise=Promise.all(names.map(n=>loader.loadAsync(BASE+n)));",`const texturePromise=(async()=>{let ktx=null;stats.ktxFormats=[];stats.ktxFallbacks=[];try{const mod=await import('./ktx181/jsm/loaders/KTX2Loader.js');ktx=new mod.KTX2Loader().setTranscoderPath(BASE+'ktx181/jsm/libs/basis/').setWorkerLimit(2).detectSupport(renderer);}catch(e){stats.ktxFallbacks.push(String(e.message||e));}try{return await Promise.all(names.map(async(n,i)=>{if(i<3&&ktx){const file='ktx181/'+['atlas-diff','atlas-nor_gl','atlas-rough'][i]+'.ktx2';try{const t=await ktx.loadAsync(BASE+file);if(t.isCompressedTexture){stats.ktxFormats[i]={file,format:t.format,mips:t.mipmaps.length,bytes:t.mipmaps.reduce((sum,m)=>sum+m.data.byteLength,0)};return t;}t.dispose();throw Error('No supported GPU block format');}catch(e){stats.ktxFallbacks.push(file+': '+String(e.message||e));}}return loader.loadAsync(BASE+n);}));}finally{ktx?.dispose();}})();`);
rep("t.generateMipmaps=i<3||i===5;t.minFilter=t.generateMipmaps?T.LinearMipmapLinearFilter:T.LinearFilter;","t.generateMipmaps=!t.isCompressedTexture&&(i<3||i===5);t.minFilter=t.generateMipmaps||t.isCompressedTexture&&t.mipmaps.length>1?T.LinearMipmapLinearFilter:T.LinearFilter;");
rep("stats.textureNames=names.slice();","stats.textureNames=names.map((n,i)=>stats.ktxFormats[i]?.file||n);stats.ktxCompressed=stats.ktxFormats.filter(Boolean).length;stats.ktxGpuBytes=stats.ktxFormats.reduce((s,x)=>s+(x?.bytes||0),0);");
rep("const staticGroups=new Map();","const staticGroups=new Map(),streamStates=new Map((manifest.stream||[]).map(item=>[item.name,{item,proxies:[],high:null,loading:false,retryAt:0,lastNear:0}]));");
rep("mesh.userData.frostCenter=geom.boundingSphere.center.clone();mesh.userData.frostRadius=geom.boundingSphere.radius;root.add(mesh);let shadow=null;","mesh.userData.frostCenter=geom.boundingSphere.center.clone();mesh.userData.frostRadius=geom.boundingSphere.radius;mesh.userData.streamId=item.streamId||null;if(item.streamId)streamStates.get(item.streamId).proxies.push(mesh);root.add(mesh);let shadow=null;");
rep("const key=kind+Math.floor(center.x/240)","const key=kind+(item.streamId?item.streamId+'|':'')+Math.floor(center.x/240)");
rep("const mesh=new T.Mesh(geom,mat);mesh.name=key+' / batch';","const mesh=new T.Mesh(geom,mat);mesh.name=key+' / batch';mesh.userData.streamId=group[0].mesh.userData.streamId||null;if(mesh.userData.streamId){const st=streamStates.get(mesh.userData.streamId);const removed=new Set(group.map(x=>x.mesh));st.proxies=st.proxies.filter(x=>!removed.has(x));st.proxies.push(mesh);}");
const streamCode=`stats.fullTriangles=manifest.fullTriangles;stats.streamTiles=streamStates.size;stats.streamRequests=0;stats.streamCompleted=0;stats.streamBytes=0;stats.streamErrors=0;stats.streamActive=0;stats.streamResident=0;stats.streamEvictions=0;stats.proxyTiles=streamStates.size;
let activeLoads=0,streamClosed=false,lastStream=-Infinity;const streamEye=new T.Vector3();const streamWorkers=new Set();
window.addEventListener('pagehide',()=>{streamClosed=true;for(const w of streamWorkers)w.terminate();streamWorkers.clear();},{once:true});
function distanceToTile(st,eye){const b=st.item.bounds;let d=0;for(let j=0;j<3;j++){const v=eye.getComponent(j),gap=Math.max(b[0][j]-v,v-b[1][j],0);d+=gap*gap;}return Math.sqrt(d);}
async function streamTile(st){if(streamClosed||st.loading||st.high)return;st.loading=true;activeLoads++;stats.streamRequests++;let worker;
 try{const pack=await binary(st.item.file);stats.streamBytes+=pack.byteLength;if(streamClosed)return;
 worker=new Worker(BASE+'mesh161-worker.js');streamWorkers.add(worker);let seq=0;
 const work=(message,transfer=[])=>new Promise((resolve,reject)=>{const id=++seq;worker.onmessage=({data})=>{if(data.id===id)data.ok?resolve(data):reject(Error(data.error));};worker.onerror=e=>reject(Error(e.message||'Stream worker failed'));worker.postMessage({...message,id},transfer);});
 await work({kind:'pack',bytes:pack},[pack]);const decoded=await work({kind:'mesh',item:st.item,partition:false});if(streamClosed)return;
 const p=decoded.pieces[0],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.pos,3));g.setAttribute('normal',new T.BufferAttribute(p.nor,3,true));g.setAttribute('color',new T.BufferAttribute(p.col,3));g.setAttribute('mat',new T.BufferAttribute(p.mat,1));g.setIndex(new T.BufferAttribute(p.ind,1));g.boundingBox=new T.Box3(new T.Vector3(...st.item.bounds[0]),new T.Vector3(...st.item.bounds[1]));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());const mesh=new T.Mesh(g,mat);mesh.name=st.item.name+' / streamed high';mesh.userData.streamHigh=true;mesh.onBeforeRender=(_r,_s,c)=>setViewUniforms(c,mesh.position,mat);mesh.updateMatrix();mesh.matrixAutoUpdate=false;mesh.visible=false;root.add(mesh);mesh.updateMatrixWorld(true);mesh.matrixWorldAutoUpdate=false;st.high=mesh;stats.streamCompleted++;
 }catch(e){stats.streamErrors++;st.retryAt=performance.now()+10000;console.warn('Frost detail tile retained proxy:',st.item.name,String(e.message||e));}finally{if(worker){worker.terminate();streamWorkers.delete(worker);}st.loading=false;activeLoads--;}
}
function updateStream(cam,force=false){const now=performance.now();if(!force&&now-lastStream<180)return;lastStream=now;streamEye.copy(cam.position).divideScalar(SCALE);const level=uniforms.qualityLevel.value,near=level===2?105:level===1?155:215,prefetch=near+190,retain=near+350,maxResident=level===2?6:9;
 const states=[...streamStates.values()].map(st=>({st,d:distanceToTile(st,streamEye)})).sort((a,b)=>a.d-b.d);
 let resident=states.filter(x=>x.st.high).length,active=0,proxy=0;
 for(const {st,d} of states){const useHigh=!!st.high&&d<(st.high.visible?near+45:near);const showProxy=d<1400;
 if(st.high)st.high.visible=useHigh;if(useHigh)active++;else if(showProxy)proxy++;
 for(const mesh of st.proxies){mesh.visible=showProxy&&!useHigh;if(mesh.userData.frostShadow)mesh.userData.frostShadow.visible=showProxy&&d<450;if(mesh.userData.frostReflection)mesh.userData.frostReflection.visible=showProxy&&d<850;}
 }
 for(const {st,d} of states.slice().reverse()){if(st.high&&!st.high.visible&&(d>retain||resident>maxResident)){root.remove(st.high);st.high.geometry.dispose();st.high=null;resident--;stats.streamEvictions++;}}
 for(const {st,d} of states){if(activeLoads>=2||resident+activeLoads>=maxResident)break;if(d>prefetch)break;if(!st.high&&!st.loading&&now>=st.retryAt)streamTile(st);}
 stats.streamResident=resident;stats.streamActive=active;stats.proxyTiles=proxy;stats.streamInFlight=activeLoads;
}
`;
rep("const c=makeCollider(T),camLight=",streamCode+"const c=makeCollider(T),camLight=");
rep("if(!c)continue;viewScratch.copy(c)","if(!c||mesh.userData.streamId||mesh.userData.streamHigh)continue;viewScratch.copy(c)");
rep("stats.adaptiveLevel=uniforms.qualityLevel.value;if(uniforms.qualityLevel.value<2","stats.adaptiveLevel=uniforms.qualityLevel.value;updateStream(cam);if(uniforms.qualityLevel.value<2");
rep("stats.phase='ready';stats.totalBuildMs=performance.now()-started;","stats.phase='gpu preparation';const gpuStart=performance.now();for(const tex of tx){renderer.initTexture?.(tex);await new Promise(r=>setTimeout(r,0));}stats.textureUploadMs=performance.now()-gpuStart;stats.phase='ready';stats.totalBuildMs=performance.now()-started;");
rep("return {update,metrics:()=>window.REDLINE_FROST_METRICS(),collider:c};","return {update,metrics:()=>window.REDLINE_FROST_METRICS(),collider:c,prepare(cam){updateStream(cam,true);}};");
new vm.Script(s);write('assets/frost/runtime.js',s);
let html=read('game.html'),m=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/);assert(m);let engine=read(m[0]);
const boot="reset();await v115Paint();redlineUI.readyUp();window.REDLINE_BOOT_PHASE='game-ready';";
assert.equal(engine.split(boot).length-1,1);
engine=engine.replace(boot,`reset();if(FROST){const warmStart=performance.now();const progress=document.getElementById('rl161BootProgress');if(progress)progress.textContent='Preparing graphics';const oldP=cam.position.clone(),oldQ=cam.quaternion.clone();try{cam.position.copy(st.p).add(new THREE.Vector3(Math.sin(st.yaw)*22,11,Math.cos(st.yaw)*22));cam.lookAt(st.p.clone().add(new THREE.Vector3(-Math.sin(st.yaw)*45,2,-Math.cos(st.yaw)*45)));cam.updateMatrixWorld(true);ironRuntime?.prepare?.(cam);await v115Paint();if(Rn.compileAsync)await Rn.compileAsync(S,cam);else Rn.compile(S,cam);await v115Paint();Rn.render(S,cam);await v115Paint();window.REDLINE_FROST_WARMUP={completed:true,ms:performance.now()-warmStart};}catch(e){window.REDLINE_FROST_WARMUP={completed:false,error:String(e.message||e)};console.warn('Frost GPU warmup deferred:',e);}finally{cam.position.copy(oldP);cam.quaternion.copy(oldQ);cam.updateMatrixWorld(true);}}await v115Paint();redlineUI.readyUp();window.REDLINE_BOOT_PHASE='game-ready';`);
const file='assets/engine163/'+crypto.createHash('sha256').update(engine).digest('hex').slice(0,24)+'.js';new vm.Script(engine);write(file,engine);if(file!==m[0])fs.unlinkSync(path.join(out,m[0]));write('game.html',html.replace(m[0],file));
console.log('V181_STREAM_KTX_WARMUP_PASS',JSON.stringify({baseTriangles:next.triangles,fullTriangles:next.fullTriangles,streamTiles:next.stream.length,baseBytes:basePacks.reduce((s,x)=>s+x.length,0)}));
};