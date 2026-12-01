'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const file=path.join(out,'assets/frost/runtime.js');let s=fs.readFileSync(file,'utf8');
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v184 '+a.slice(0,110));s=s.replace(a,()=>b);};
const batch=`// Combine independent world-cell proxies while keeping each tile independently switchable.
const batchProxyStart=performance.now(),worldProxyGroups=new Map(),batchMaterials=[];
let worldBefore=0,worldAfter=0;
for(const st of streamStates.values()){if(!st.item.worldCell)continue;for(const mesh of st.proxies){if(mesh.material!==mat)continue;worldBefore++;const c=mesh.geometry.boundingSphere.center,key=Math.floor(c.x/600)+':'+Math.floor(c.z/600)+':'+!!mesh.userData.frostShadow+':'+!!mesh.userData.frostReflection;let g=worldProxyGroups.get(key);if(!g)worldProxyGroups.set(key,g=[]);g.push({st,mesh});}}
const proxyVS=vs.replace('in float mat;','in float mat; in float lodSlot; uniform float hiddenTiles[32];').replace('gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);','gl_Position=hiddenTiles[int(lodSlot+.5)]>.5?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);');
function combineProxies(group,key){if(group.length<2){worldAfter+=group.length;return;}let n=0,ni=0;const box=new T.Box3();for(const {mesh} of group){n+=mesh.geometry.attributes.position.count;ni+=mesh.geometry.index.count;box.union(mesh.geometry.boundingBox);}
 const p=new Float32Array(n*3),normal=new Int16Array(n*3),col=new Float32Array(n*3),matIds=new Uint16Array(n),slot=new Uint8Array(n),idx=n<=65535?new Uint16Array(ni):new Uint32Array(ni),mask=new Float32Array(32);
 let v=0,i=0;for(const [j,{mesh}] of group.entries()){const g=mesh.geometry,count=g.attributes.position.count;p.set(g.attributes.position.array,v*3);normal.set(g.attributes.normal.array,v*3);col.set(g.attributes.color.array,v*3);matIds.set(g.attributes.mat.array,v);slot.fill(j,v,v+count);for(const x of g.index.array)idx[i++]=x+v;v+=count;}
 const g=new T.BufferGeometry();for(const [k,a,size,norm] of [['position',p,3,false],['normal',normal,3,true],['color',col,3,false],['mat',matIds,1,false],['lodSlot',slot,1,false]])g.setAttribute(k,new T.BufferAttribute(a,size,norm));g.setIndex(new T.BufferAttribute(idx,1));g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
 const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{...uniforms,hiddenTiles:{value:mask}},vertexShader:proxyVS,fragmentShader:strip(source.fs),side:T.DoubleSide,toneMapped:false});batchMaterials.push(material);
 const batch=new T.Mesh(g,material);batch.name='world proxy batch '+key;batch.userData.streamBatch=true;batch.onBeforeRender=(_r,_s,c)=>{setViewUniforms(c,batch.position,material);material.uniformsNeedUpdate=true;};batch.updateMatrix();batch.matrixAutoUpdate=false;root.add(batch);
 if(group[0].mesh.userData.frostShadow){const sh=new T.Mesh(g,depthMat);sh.updateMatrix();sh.matrixAutoUpdate=false;shadowRoot.add(sh);}
 if(group[0].mesh.userData.frostReflection){const rf=new T.Mesh(g,mat);rf.onBeforeRender=(_r,_s,c)=>setViewUniforms(c,rf.position,mat);rf.updateMatrix();rf.matrixAutoUpdate=false;reflectionRoot.add(rf);}
 let hidden=0;for(const [j,{st,mesh}] of group.entries()){const shadow=mesh.userData.frostShadow,reflection=mesh.userData.frostReflection;root.remove(mesh);if(shadow)shadowRoot.remove(shadow);if(reflection)reflectionRoot.remove(reflection);mesh.geometry.dispose();const proxy={userData:{},get visible(){return mask[j]===0;},set visible(value){const x=value?0:1;if(mask[j]===x)return;hidden+=x-mask[j];mask[j]=x;batch.visible=hidden<group.length;material.uniformsNeedUpdate=true;}};st.proxies=st.proxies.map(x=>x===mesh?proxy:x);}
 worldAfter++;
}
for(const [key,list] of worldProxyGroups){for(let i=0;i<list.length;i+=24)combineProxies(list.slice(i,i+24),key+':'+i);if(worldAfter%8===0)await new Promise(r=>setTimeout(r,0));}
stats.worldProxyMeshesBefore=worldBefore;stats.worldProxyMeshesAfter=worldAfter;stats.worldProxyBatchMs=performance.now()-batchProxyStart;stats.meshesAfterBatch=root.children.length;worldProxyGroups.clear();
`;
rep("for(const r of [root,shadowRoot,reflectionRoot]){r.updateMatrixWorld(true);",batch+"for(const r of [root,shadowRoot,reflectionRoot]){r.updateMatrixWorld(true);");
rep("if(!c||mesh.userData.streamId||mesh.userData.streamHigh)continue;","if(!c||mesh.userData.streamId||mesh.userData.streamHigh||mesh.userData.streamBatch)continue;");
new vm.Script(s);fs.writeFileSync(file,s);
console.log('V184_PROXY_BATCH_PASS');
};