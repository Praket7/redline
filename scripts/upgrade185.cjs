'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
module.exports=function(out){
const report=require('./repack185-forest.cjs')(out);
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);let s=read('assets/frost/runtime.js');const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v185 '+a.slice(0,100));s=s.replace(a,()=>b);};
rep("function half(x){let s=(x&32768)?-1:1,e=(x>>10)&31,m=x&1023;return e===0?s*m*2**-24:e===31?(m?NaN:s*Infinity):s*(1+m/1024)*2**(e-15)}\n","");
rep("routePromise=json('route.json').catch(()=>null);","routePromise=json('route.json').catch(()=>null),forestPromise=binary('forest185/cards.f32.gz').then(inflate);");
rep("const [manifest,exported,tx,routeData]=await Promise.all([manifestPromise,collisionPromise,texturePromise,routePromise]);","const [manifest,exported,tx,routeData,forestData]=await Promise.all([manifestPromise,collisionPromise,texturePromise,routePromise,forestPromise]);");
rep("stats.baseBytes=manifest.meshes.reduce((sum,x)=>sum+x.bytes,0);","stats.baseBytes=manifest.baseBytes;");
const forest=`// One quad prototype and authored per-instance transforms/UVs; no expanded tree-card vertex arrays.
const forestStart=performance.now(),forestInfo=manifest.forestCards,forestFloats=new Float32Array(forestData),forestGroups=new Map(),forestBatches=[];
for(const tile of forestInfo.tiles){const c=new T.Box3(new T.Vector3(...tile.bounds[0]),new T.Vector3(...tile.bounds[1])).getCenter(new T.Vector3()),key=Math.floor(c.x/600)+':'+Math.floor(c.z/600)+':'+(tile.streamId?'near':'far');let group=forestGroups.get(key);if(!group)forestGroups.set(key,group=[]);group.push(tile);}
const instanceDecl='in vec3 iOrigin,iU,iV,iColor,iColorU,iColorV,iNormal;in float iSlot;uniform float hiddenTrees[32];';
const forestVS='precision highp float;in vec3 position;uniform mat4 modelViewMatrix,projectionMatrix;'+instanceDecl+'out vec3 P;out vec3 N;out vec3 C;flat out int M;void main(){P=iOrigin+position.x*iU+position.y*iV;N=iNormal;C=iColor+position.x*iColorU+position.y*iColorV;M=21;gl_Position=hiddenTrees[int(iSlot+.5)]>.5?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(P,1.);}';
const forestDepthVS='precision highp float;in vec3 position;uniform mat4 modelViewMatrix,projectionMatrix;'+instanceDecl+'out vec2 FUV;flat out int FM;void main(){vec3 P=iOrigin+position.x*iU+position.y*iV;FUV=(iColor+position.x*iColorU+position.y*iColorV).xy;FM=21;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}';
let forestTriangles=0,forestInstances=0;
for(const [key,group] of forestGroups){for(let start=0;start<group.length;start+=24){const tiles=group.slice(start,start+24),n=tiles.reduce((a,t)=>a+t.count,0),a=new Float32Array(n*21),slots=new Uint8Array(n),mask=new Float32Array(32),zeroMask=new Float32Array(32),box=new T.Box3();let at=0;
 for(const [j,t] of tiles.entries()){a.set(forestFloats.subarray(t.offset/4,t.offset/4+t.count*21),at*21);slots.fill(j,at,at+t.count);at+=t.count;box.union(new T.Box3(new T.Vector3(...t.bounds[0]),new T.Vector3(...t.bounds[1])));}
 const geometry=new T.InstancedBufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));geometry.setIndex([0,1,2,0,2,3]);const inter=new T.InstancedInterleavedBuffer(a,21,1);
 for(const [j,k] of ['iOrigin','iU','iV','iColor','iColorU','iColorV','iNormal'].entries())geometry.setAttribute(k,new T.InterleavedBufferAttribute(inter,3,j*3,false));geometry.setAttribute('iSlot',new T.InstancedBufferAttribute(slots,1));geometry.instanceCount=n;geometry.boundingBox=box.expandByScalar(12);geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere());
 const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{...uniforms,hiddenTrees:{value:mask}},vertexShader:forestVS,fragmentShader:strip(source.fs),side:T.DoubleSide,toneMapped:false}),mesh=new T.Mesh(geometry,material);mesh.name='Instanced snow spruce '+key+':'+start;mesh.userData.streamBatch=true;mesh.onBeforeRender=(_r,_s,c)=>{setViewUniforms(c,mesh.position,material);material.uniformsNeedUpdate=true;};mesh.updateMatrix();mesh.matrixAutoUpdate=false;root.add(mesh);
 const shadeMaterial=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{foliageTex:{value:tx[5]},hiddenTrees:{value:zeroMask}},vertexShader:forestDepthVS,fragmentShader:depthMat.fragmentShader,side:T.DoubleSide}),shadow=new T.Mesh(geometry,shadeMaterial);shadow.updateMatrix();shadow.matrixAutoUpdate=false;shadowRoot.add(shadow);
 const reflMat=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{...uniforms,hiddenTrees:{value:zeroMask}},vertexShader:forestVS,fragmentShader:strip(source.fs),side:T.DoubleSide,toneMapped:false}),reflection=new T.Mesh(geometry,reflMat);reflection.onBeforeRender=(_r,_s,c)=>{setViewUniforms(c,reflection.position,reflMat);reflMat.uniformsNeedUpdate=true;};reflection.updateMatrix();reflection.matrixAutoUpdate=false;reflectionRoot.add(reflection);
 let hidden=0;for(const [j,t] of tiles.entries()){if(!t.streamId)continue;const st=streamStates.get(t.streamId);if(!st)throw Error('Missing forest stream '+t.streamId);st.proxies.push({userData:{},get visible(){return mask[j]===0;},set visible(value){const x=value?0:1;if(mask[j]===x)return;hidden+=x-mask[j];mask[j]=x;mesh.visible=hidden<tiles.length;material.uniformsNeedUpdate=true;}});}
 forestBatches.push({mesh,shadow,reflection,center:geometry.boundingSphere.center,radius:geometry.boundingSphere.radius,far:!tiles[0].streamId});forestTriangles+=n*2;forestInstances+=n;
 }if(forestBatches.length%8===0)await new Promise(r=>setTimeout(r,0));}
stats.forestInstances=forestInstances;stats.forestBatches=forestBatches.length;stats.forestTriangles=forestTriangles;stats.forestInstanceMs=performance.now()-forestStart;stats.triangles+=forestTriangles;forestGroups.clear();
`;
rep("const batchProxyStart=performance.now(),worldProxyGroups=new Map(),batchMaterials=[];",forest+"const batchProxyStart=performance.now(),worldProxyGroups=new Map(),batchMaterials=[];");
rep("const showProxy=st.item.worldCell||d<1400;","const showProxy=st.item.worldCell||st.item.forestCell||d<1400;");
rep("const radius=st.item.worldCell?near+65:near;","const radius=st.item.worldCell?near+45:st.item.forestCell?near+35:near;");
rep("maxResident=navigator.maxTouchPoints>0&&innerWidth<960?6:10;","maxResident=navigator.maxTouchPoints>0&&innerWidth<960?6:level===2?8:12;");
rep("+(st.item.worldCell?0:18)","+(st.item.forestCell?-35:st.item.worldCell?0:18)");
rep("for(const mesh of root.children){const c=mesh.userData.frostCenter","for(const b of forestBatches){const dist=Math.max(0,eye.distanceTo(b.center)-b.radius);b.shadow.visible=dist<380;b.reflection.visible=dist<650;}for(const mesh of root.children){const c=mesh.userData.frostCenter");
rep("const streamWorkers=new Set();","const streamWorkers=new Set();let streamFailStreak=0,streamPausedUntil=0;");
rep("stats.streamCompleted++;","stats.streamCompleted++;streamFailStreak=0;");
rep("stats.streamErrors++;st.retryAt=performance.now()+10000;","stats.streamErrors++;st.retryAt=performance.now()+10000;if(++streamFailStreak>=3){streamPausedUntil=performance.now()+4000;streamFailStreak=0;}");
rep("if(priority>prefetch+65)break;","if(priority>prefetch+65||now<streamPausedUntil)break;");
new vm.Script(s);write('assets/frost/runtime.js',s);
s=read('cache183.js');s=s.replace('redline-static-v183','redline-static-v185').replace("'183'","'185'").replace('world183\\\\/','world183\\\\/|forest185\\\\/'); // source escapes are regular-expression syntax, fixed below if needed
s=s.replace("const inflight=new Map();","");if(!s.includes('forest185'))s=s.replace("world183\\/|","world183\\/|forest185\\/|");
assert(s.includes('forest185'));new vm.Script(s);write('cache183.js',s);
// Enable native CSS-pixel resolution for balanced desktop. Adaptation remains automatic.
let html=read('game.html'),match=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/);assert(match);s=read(match[0]);rep("qualityTier==='performance'?.68:.88","qualityTier==='performance'?.68:1");s=s.replaceAll("window.REDLINE_RELEASE='v169-instant-dashboard-candidate'","window.REDLINE_RELEASE='v185-stage1-candidate'");new vm.Script(s);const engine='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(engine,s);if(engine!==match[0])fs.unlinkSync(path.join(out,match[0]));html=html.replace(match[0],engine);write('game.html',html);
// Remove files accidentally swept up by the broad v158 source copy. Do not remove live compatibility fallbacks.
let pruned=0,prunedBytes=0;function remove(n){const p=path.join(out,n);if(fs.existsSync(p)){prunedBytes+=fs.statSync(p).size;fs.rmSync(p);pruned++;}}
for(const n of fs.readdirSync(out)){if(/^v\d+.*\.(?:json|pack)$/.test(n)||/^README.*\.md$/.test(n))remove(n);}
remove('assets/frost/glacier14-field.i8');remove('assets/frost/world183/LICENSE.md'); // retain license separately below
const license=path.join(out,'assets/frost/forest185/MESHOPT_LICENSE.md');fs.copyFileSync(path.join(__dirname,'../assets/frost/world183/LICENSE.md'),license);
console.log('V185_CLEANUP',JSON.stringify({pruned,prunedBytes,...report}));
};