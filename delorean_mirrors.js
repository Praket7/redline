(function(){
/** Actual rear-facing scene cameras for Three.js WebGLRenderer. No baked image feeds. */
const activeRoots=new WeakSet();
const KEYS=['left','right','center'];
function createLiveMirrors({THREE,renderer,scene,vehicle,resolution=384,hz=30,maxFeedsPerFrame=1,far=350,exclude=[],reuseShadows=true}={}){
 if(!THREE||!renderer||!scene||!vehicle||!renderer.isWebGLRenderer)throw Error('Three.js WebGLRenderer, scene and vehicle required');
 if(activeRoots.has(vehicle))throw Error('Mirror controller already exists');
 if(!Number.isFinite(resolution)||resolution<64||resolution>2048||!Number.isFinite(hz)||hz<=0||hz>120||!Number.isInteger(maxFeedsPerFrame)||maxFeedsPerFrame<1||maxFeedsPerFrame>3||!Number.isFinite(far)||far<=1)throw Error('Invalid mirror settings');
 const found=Object.fromEntries(KEYS.map(k=>[k,[]]));
 vehicle.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach((m,i)=>{const k=m?.name?.replace(/^mirror_live_/,'');if(KEYS.includes(k))found[k].push({mesh:o,index:i,original:m});});});
 const cameras=Object.fromEntries(KEYS.map(k=>[k,vehicle.getObjectByName('rear_camera_'+k)]));
 for(const k of KEYS)if(!found[k].length||!cameras[k]?.isPerspectiveCamera)throw Error('V08 mirror surface/camera missing: '+k);
 const saved=new Map(),feeds=[];let enabled=true,disposed=false,busy=false,cursor=0;
 function restoreMaterials(){for(const [mesh,material] of saved)mesh.material=material;}
 function bind(f){for(const s of found[f.key]){const m=s.mesh;if(!saved.has(m))saved.set(m,m.material);if(Array.isArray(m.material)){const a=m.material.slice();a[s.index]=f.material;m.material=a;}else m.material=f.material;}}
 try{for(const key of KEYS){const camera=cameras[key];camera.near=.035;camera.far=far;camera.updateProjectionMatrix();const target=new THREE.WebGLRenderTarget(Math.round(resolution),Math.max(32,Math.round(resolution/camera.aspect)),{depthBuffer:true,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});target.texture.name='REDLINE rear camera '+key;target.texture.generateMipmaps=false;target.texture.repeat.set(-1,-1);target.texture.offset.set(1,1);if(THREE.LinearSRGBColorSpace!==undefined)target.texture.colorSpace=THREE.LinearSRGBColorSpace;
 const material=new THREE.MeshBasicMaterial({name:'mirror_feed_'+key,map:target.texture,color:0xffffff,side:THREE.DoubleSide,toneMapped:true});const f={key,camera,target,material,last:-Infinity,frames:0};feeds.push(f);bind(f);}}catch(e){restoreMaterials();for(const f of feeds){f.target.dispose();f.material.dispose();}throw e;}
 activeRoots.add(vehicle);
 const hiddenMeshes=[...new Set(Object.values(found).flat().map(x=>x.mesh))];
 function update({now=performance.now(),force=false,firstPerson=true}={}){
  if(disposed||!enabled||busy||!firstPerson)return 0;
  if(!Number.isFinite(now))throw Error('Mirror update time must be finite');
  const due=[];for(let i=0;i<3;i++){const f=feeds[(cursor+i)%3];if(force||now-f.last>=1000/hz)due.push(f);if(!force&&due.length>=maxFeedsPerFrame)break;}if(!due.length)return 0;
  const prev={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace?.()??0,mip:renderer.getActiveMipmapLevel?.()??0,xr:renderer.xr?.enabled,auto:renderer.autoClear,shadowAuto:renderer.shadowMap?.autoUpdate,shadowNeeds:renderer.shadowMap?.needsUpdate,viewport:renderer.getViewport(new THREE.Vector4()),scissor:renderer.getScissor(new THREE.Vector4()),scissorTest:renderer.getScissorTest()};
  // Hide lens meshes only, never the complete vehicle. Avoid sampling the texture being written.
  const hide=new Map([...hiddenMeshes,...exclude].map(o=>[o,o.visible]));busy=true;let count=0;
  try{for(const o of hide.keys())o.visible=false;if(renderer.xr)renderer.xr.enabled=false;renderer.autoClear=true;if(reuseShadows&&renderer.shadowMap){renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;}
   vehicle.updateWorldMatrix(true,true);
   for(const f of due){f.camera.updateWorldMatrix(true,false);renderer.setRenderTarget(f.target);renderer.setScissorTest(false);renderer.clear(true,true,true);renderer.render(scene,f.camera);f.last=now;f.frames++;count++;cursor=(feeds.indexOf(f)+1)%3;}
  }finally{for(const [o,v] of hide)o.visible=v;renderer.setViewport(prev.viewport);renderer.setScissor(prev.scissor);renderer.setScissorTest(prev.scissorTest);renderer.setRenderTarget(prev.target,prev.face,prev.mip);renderer.autoClear=prev.auto;if(renderer.xr)renderer.xr.enabled=prev.xr;if(renderer.shadowMap){renderer.shadowMap.autoUpdate=prev.shadowAuto;renderer.shadowMap.needsUpdate=prev.shadowNeeds;}busy=false;}
  return count;
 }
 function setEnabled(value){if(disposed)return;enabled=!!value;if(!enabled)restoreMaterials();else for(const f of feeds){bind(f);f.last=-Infinity;}}
 function dispose(){if(disposed)return;disposed=true;restoreMaterials();for(const f of feeds){f.material.dispose();f.target.dispose();}activeRoots.delete(vehicle);}
 return {update,setEnabled,dispose,feeds,get enabled(){return enabled;},stats:()=>feeds.map(f=>({key:f.key,width:f.target.width,height:f.target.height,frames:f.frames}))};
}

window.REDLINE_DMC12_MIRRORS=createLiveMirrors;
})();
