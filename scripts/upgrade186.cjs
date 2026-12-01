'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);let s=read('assets/frost/runtime.js');const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v186 '+a.slice(0,100));s=s.replace(a,()=>b);};
rep("geom.boundingSphere.radius<160&&piece.pos.length/3<50000","geom.boundingSphere.radius<260&&piece.pos.length/3<50000");
rep("Math.floor(center.x/240)+':'+Math.floor(center.z/240)","Math.floor(center.x/600)+':'+Math.floor(center.z/600)");

new vm.Script(s);write('assets/frost/runtime.js',s);
let html=read('game.html'),m=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/);assert(m);s=read(m[0]);
const batch=`// Merge only rigid opaque authored meshes under their nearest animated motion root.
function redlineBatchKestrel(root,clips){
 const animated=new Set();for(const clip of clips)for(const track of clip.tracks||[])animated.add(track.name.split('.')[0]);
 const buckets=new Map(),inv=new THREE.Matrix4(),relative=new THREE.Matrix4(),before={meshes:0,triangles:0},after={meshes:0,triangles:0};root.updateWorldMatrix(true,true);
 const visible=o=>{for(let p=o;p&&p!==root;p=p.parent)if(!p.visible)return false;return true;};
 root.traverse(o=>{if(!o.isMesh||!visible(o)||Array.isArray(o.material)||!o.geometry?.attributes.position)return;const g=o.geometry,n=(g.index?.count||g.attributes.position.count)/3;before.meshes++;before.triangles+=n;const mat=o.material;if(mat.transparent||mat.alphaTest>0||o.isSkinnedMesh||o.morphTargetInfluences||g.groups.length>1)return;
 let motion=root;for(let p=o.parent;p&&p!==root;p=p.parent){if(animated.has(p.name)||p.name.startsWith('TiltRotor_')){motion=p;break;}if(/runtime_legacy_exhaust|Blade_Noir_Thruster_/i.test(p.name))return;}
 if(!o.parent?.userData?.gltfName)return;const keys=Object.keys(g.attributes).sort();if(keys.some(k=>!['position','normal','uv','color','tangent','uv1','uv2'].includes(k)))return;
 const signature=keys.map(k=>k+':'+g.attributes[k].itemSize+':'+g.attributes[k].normalized+':'+g.attributes[k].array.constructor.name).join(',');const key=motion.uuid+'|'+mat.uuid+'|'+o.castShadow+'|'+o.receiveShadow+'|'+o.renderOrder+'|'+signature;let group=buckets.get(key);if(!group)buckets.set(key,group={motion,mat,meshes:[],keys});group.meshes.push(o);
 });
 let merged=0,removed=0;
 for(const group of buckets.values()){if(group.meshes.length<2)continue;const {motion,mat,meshes,keys}=group;const copies=[];let count=0,indexCount=0;inv.copy(motion.matrixWorld).invert();
 for(const mesh of meshes){relative.multiplyMatrices(inv,mesh.matrixWorld);const g=mesh.geometry.clone().applyMatrix4(relative);copies.push(g);count+=g.attributes.position.count;indexCount+=g.index?.count||g.attributes.position.count;}
 const geo=new THREE.BufferGeometry();for(const key of keys){const a=copies[0].attributes[key],data=new a.array.constructor(count*a.itemSize);let off=0;for(const g of copies){data.set(g.attributes[key].array,off);off+=g.attributes[key].array.length;}geo.setAttribute(key,new THREE.BufferAttribute(data,a.itemSize,a.normalized));}
 const ix=count>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);let vi=0,ii=0;for(const g of copies){const n=g.attributes.position.count;if(g.index){for(const x of g.index.array)ix[ii++]=x+vi;}else for(let j=0;j<n;j++)ix[ii++]=j+vi;vi+=n;g.dispose();}geo.setIndex(new THREE.BufferAttribute(ix,1));geo.computeBoundingBox();geo.computeBoundingSphere();const combined=new THREE.Mesh(geo,mat);combined.name='Kestrel rigid batch / '+(mat.name||'material');combined.castShadow=meshes[0].castShadow;combined.receiveShadow=meshes[0].receiveShadow;combined.renderOrder=meshes[0].renderOrder;combined.userData.authoredBatch=true;motion.add(combined);for(const mesh of meshes)mesh.parent?.remove(mesh);merged++;removed+=meshes.length;
 }
 root.traverse(o=>{if(o.isMesh&&visible(o)&&o.geometry?.attributes.position){after.meshes++;after.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 if(Math.abs(before.triangles-after.triangles)>1e-6)throw Error('Kestrel triangle integrity');return {before,after,merged,removed,animated: [...animated]};
}
`;
rep("window.REDLINE_KESTREL_PROMISE162=parseGLB(THREE,v124KestrelBuffer()).then(KM=>{dr.clear();","window.REDLINE_KESTREL_PROMISE162=parseGLB(THREE,v124KestrelBuffer()).then(KM=>{dr.clear();");
const anchor="window.REDLINE_MODEL_CLIPS=KM.animations;window.dispatchEvent(new Event('redline-drone-loaded'));";
rep(anchor,"window.REDLINE_MODEL_CLIPS=KM.animations;window.REDLINE_KESTREL_BATCH186=redlineBatchKestrel(KM.scene,KM.animations);window.dispatchEvent(new Event('redline-drone-loaded'));");
const idx=s.indexOf('let bladeGameLoading=null;');assert(idx>0);s=s.slice(0,idx)+batch+s.slice(idx);
new vm.Script(s);const engine='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(engine,s);if(engine!==m[0])fs.unlinkSync(path.join(out,m[0]));html=html.replace(m[0],engine);write('game.html',html);
console.log('V186_RIGID_BATCH_PASS');
};