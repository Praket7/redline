'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function(out){
const file=path.join(out,'assets/frost/runtime.js');let s=fs.readFileSync(file,'utf8');
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v180 anchor '+a.slice(0,100));s=s.replace(a,()=>b);};
rep("const cabins=[];let rendered=0;","const cabins=[];const staticGroups=new Map();let rendered=0;");
rep("mesh.userData.frostShadow=shadow;mesh.userData.frostReflection=reflection;if(cabin)cabins.push({mesh,shadow,reflection,cabin});",`mesh.userData.frostShadow=shadow;mesh.userData.frostReflection=reflection;if(cabin)cabins.push({mesh,shadow,reflection,cabin});else if(!isGlass&&item.name!=='horizon'&&!['frozen-tarn','helipad-surface','helipad-markings'].includes(item.name)&&geom.boundingSphere.radius<160&&piece.pos.length/3<50000){const center=geom.boundingSphere.center,kind=item.name.startsWith('spruce-detail:')?'spruce-detail:':item.name.startsWith('spruce-mid:')?'spruce-mid:':item.name.startsWith('spruce-distance:')?'spruce-distance:':'static:';const key=kind+Math.floor(center.x/240)+':'+Math.floor(center.z/240)+':'+!!shadow+':'+!!reflection;let group=staticGroups.get(key);if(!group)staticGroups.set(key,group=[]);group.push({mesh,shadow,reflection});}`);
const mergeCode=`const batchStart=performance.now();stats.meshesBeforeBatch=root.children.length;stats.batchedGroups=0;
function combineGroup(group,key){if(group.length<2)return;
 let vertices=0,indices=0;const box=new T.Box3();for(const {mesh} of group){const g=mesh.geometry;vertices+=g.attributes.position.count;indices+=g.index.count;box.union(g.boundingBox);}
 const p=new Float32Array(vertices*3),n=new Int16Array(vertices*3),c=new Float32Array(vertices*3),m=new Uint16Array(vertices),idx=vertices<=65535?new Uint16Array(indices):new Uint32Array(indices);
 let v=0,i=0;for(const {mesh} of group){const g=mesh.geometry;p.set(g.attributes.position.array,v*3);n.set(g.attributes.normal.array,v*3);c.set(g.attributes.color.array,v*3);m.set(g.attributes.mat.array,v);const a=g.index.array;for(let j=0;j<a.length;j++)idx[i+j]=a[j]+v;i+=a.length;v+=g.attributes.position.count;}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(p,3));geom.setAttribute('normal',new T.BufferAttribute(n,3,true));geom.setAttribute('color',new T.BufferAttribute(c,3));geom.setAttribute('mat',new T.BufferAttribute(m,1));geom.setIndex(new T.BufferAttribute(idx,1));geom.boundingBox=box;geom.boundingSphere=box.getBoundingSphere(new T.Sphere());
 const mesh=new T.Mesh(geom,mat);mesh.name=key+' / batch';mesh.onBeforeRender=(_r,_s,c)=>setViewUniforms(c,mesh.position,mat);mesh.updateMatrix();mesh.matrixAutoUpdate=false;mesh.userData.frostCenter=geom.boundingSphere.center.clone();mesh.userData.frostRadius=geom.boundingSphere.radius;root.add(mesh);
 if(group[0].shadow){const shadow=new T.Mesh(geom,depthMat);shadow.updateMatrix();shadow.matrixAutoUpdate=false;shadowRoot.add(shadow);mesh.userData.frostShadow=shadow;}
 if(group[0].reflection){const reflection=new T.Mesh(geom,mat);reflection.onBeforeRender=(_r,_s,c)=>setViewUniforms(c,reflection.position,mat);reflection.updateMatrix();reflection.matrixAutoUpdate=false;reflectionRoot.add(reflection);mesh.userData.frostReflection=reflection;}
 for(const x of group){root.remove(x.mesh);if(x.shadow)shadowRoot.remove(x.shadow);if(x.reflection)reflectionRoot.remove(x.reflection);x.mesh.geometry.dispose();}
 stats.batchedGroups++;
}
let processed=0;for(const [key,group] of staticGroups){combineGroup(group,key);if(++processed%12===0)await new Promise(r=>setTimeout(r,0));}staticGroups.clear();stats.meshesAfterBatch=root.children.length;stats.batchMs=performance.now()-batchStart;
for(const r of [root,shadowRoot,reflectionRoot]){r.updateMatrixWorld(true);for(const m of r.children)if(!m.matrixAutoUpdate)m.matrixWorldAutoUpdate=false;}
`;
rep("const c=makeCollider(T),camLight=",mergeCode+"const c=makeCollider(T),camLight=");
new vm.Script(s);fs.writeFileSync(file,s);console.log('V180_STATIC_BATCH_PASS');
};
