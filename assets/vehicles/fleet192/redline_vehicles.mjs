import {renderPanel,values as panelValues} from './dashboard.mjs';
import {poseState,cableOffset,binderOffset,clamp01} from './motion.mjs';
// REDLINE vehicle pack — Three.js integration. No bundled engine; inject your existing THREE and GLTFLoader.
export const VEHICLES = Object.freeze({
  podracer:{name:'Twin-engine Podracer',accent:'#40bfff',scale:1,speed:98,acceleration:99,handling:66,stability:65},
  apex:{name:'Apex',accent:'#40e4d4',scale:1,speed:95,acceleration:94,handling:90,stability:82},
  batmobile:{name:'Beyond Batmobile',accent:'#ff3025',scale:1,speed:96,acceleration:91,handling:87,stability:78},
  skycar:{name:'M400 Skycar',accent:'#61df91',scale:1,speed:79,acceleration:87,handling:94,stability:86}
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Number.isFinite(n)?n:0));
export function telemetryValues({speedMps=0,altitudeM=0,boost01=0}={}) {
  return {speed:Math.round(clamp(speedMps*3.6,0,9999)),alt:Math.round(clamp(altitudeM,0,99999)),boost:Math.round(clamp(boost01,0,1)*100)};
}
export function drawInstrument(ctx,key,value,accent){
 const max=key==='speed'?400:key==='alt'?310:100;
 ctx.fillStyle='#070e13';ctx.fillRect(0,0,384,192);ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(5,5,374,182);
 ctx.fillStyle=accent;ctx.font='bold 30px sans-serif';ctx.fillText(key.toUpperCase(),20,42);
 ctx.font='bold 70px monospace';ctx.fillStyle='#eef5f6';ctx.fillText(String(value).padStart(key==='boost'?2:3,'0'),20,125,245);
 ctx.font='bold 25px sans-serif';ctx.fillStyle=accent;ctx.fillText(key==='speed'?'KM/H':key==='alt'?'M':'%',270,120);
 ctx.fillStyle='#222b30';ctx.fillRect(20,153,344,13);ctx.fillStyle=accent;ctx.fillRect(20,153,344*clamp(value/max,0,1),13);
}
export async function loadVehicle({THREE,loader,id,baseUrl='./',lod=false,scale=1,telemetryHz=30,artwork=null,maxSpeedKmh=800,maxAltitudeM=310,canvasFactory=()=>document.createElement('canvas')}){
 if(!VEHICLES[id])throw Error(`Unknown vehicle ${id}`);if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid uniform scale');
 const image=artwork||new Image();if(!artwork){image.src=new URL(`${baseUrl.replace(/\/$/,'')}/assets/${id}.png`,document.baseURI).href;await image.decode();}
 const gltf=await loader.loadAsync(`${baseUrl.replace(/\/$/,'')}/${id}/${lod?'vehicle_lod1':'vehicle'}.glb`), root=gltf.scene;
 root.scale.setScalar(scale);root.updateMatrixWorld(true);const fpv=root.getObjectByName('FPV_CAMERA');if(!fpv?.isCamera)throw Error('Missing FPV camera');
 const panel=root.getObjectByName('HYBRID_DASHBOARD');if(!panel)throw Error('Missing 3D dashboard node');
 const canvas=canvasFactory();canvas.width=1584;canvas.height=528;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas 2D unavailable');
 const texture=new THREE.CanvasTexture(canvas);texture.flipY=false;if(THREE.SRGBColorSpace!==undefined)texture.colorSpace=THREE.SRGBColorSpace;else if(THREE.sRGBEncoding!==undefined)texture.encoding=THREE.sRGBEncoding;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
 const material=new THREE.MeshBasicMaterial({map:texture,alphaTest:.4,depthWrite:true,depthTest:true,toneMapped:false,side:THREE.DoubleSide});material.name='HYBRID_DASHBOARD';const oldMaterials=[],thrusters=[];let panelCount=0;const mixer=new THREE.AnimationMixer(root);const actions=gltf.animations.map(c=>mixer.clipAction(c).play());
 panel.traverse(obj=>{if(!obj.isMesh)return;oldMaterials.push([obj,obj.material]);obj.material=material;obj.castShadow=false;obj.receiveShadow=false;panelCount++});if(!panelCount){texture.dispose();material.dispose();throw Error('Missing dashboard mesh');}
 root.traverse(obj=>{if(obj.name?.startsWith('THRUST_'))thrusters.push(obj);if(obj.isMesh&&obj.material!==material){obj.castShadow=true;obj.receiveShadow=true;}});
 let active=true,last='';function setFPV(on){if(disposed||active===!!on)return;active=!!on;elapsed=Infinity;}
  let motionRoot=root;root.traverse(n=>{if(n.userData?.motion)motionRoot=n;});const specs=motionRoot.userData?.motion||{};const movable=[],deform=[];
 for(const [name,spec] of Object.entries(specs)){const obj=root.getObjectByName(name);if(!obj)throw Error('Missing moving assembly '+name);if(spec.type==='cable'||spec.type==='binder'){obj.traverse(mesh=>{if(!mesh.isMesh)return;const original=mesh.geometry;mesh.geometry=original.clone();const pos=mesh.geometry.getAttribute('position');deform.push({mesh,original,pos,base:pos.array.slice(),spec});mesh.frustumCulled=false;});}else movable.push({obj,spec,base:obj.position.clone(),angle:obj.rotation.x});}
 let clock=0,motionElapsed=Infinity,elapsed=Infinity,disposed=false;const interval=1/Math.max(1,telemetryHz);
 function update(dt,state={}){if(disposed)return;dt=clamp(dt,0,.25);mixer.update(dt);clock+=dt;motionElapsed+=dt;
  for(const {obj,spec,base,angle} of movable){const p=poseState(spec,clock,state);obj.position.set(base.x+p.translation[0],base.y+p.translation[1],base.z+p.translation[2]);obj.rotation.x=angle+p.angle;}
  if(motionElapsed>=1/24){motionElapsed=0;for(const {pos,base,spec} of deform){for(let i=0;i<base.length;i+=3){const d=spec.type==='cable'?cableOffset(spec,base[i+2],clock,state?.throttle01??state?.boost01,state?.steer):binderOffset(base[i],clock,state?.throttle01??state?.boost01,state?.steer);pos.array[i]=base[i]+d[0];pos.array[i+1]=base[i+1]+d[1];pos.array[i+2]=base[i+2]+d[2];}pos.needsUpdate=true;}}
  if(!active)return;elapsed+=dt;if(elapsed<interval)return;const key=JSON.stringify(panelValues(state));if(key===last)return;renderPanel(ctx,id,image,state,{maxSpeedKmh,maxAltitudeM});texture.needsUpdate=true;last=key;elapsed=0;}
 function syncCamera(camera,{yaw=0,pitch=0}={}){root.updateMatrixWorld(true);fpv.getWorldPosition(camera.position);fpv.getWorldQuaternion(camera.quaternion);if(camera.parent){camera.parent.updateWorldMatrix(true,false);camera.parent.worldToLocal(camera.position);const q=new THREE.Quaternion();camera.parent.getWorldQuaternion(q);camera.quaternion.premultiply(q.invert());}if(yaw||pitch)camera.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(clamp(pitch,-.21,.21),-clamp(yaw,-.44,.44),0,'YXZ')));camera.fov=fpv.fov;camera.near=Math.max(.01,fpv.near*scale);camera.updateProjectionMatrix()}
  function dispose(){if(disposed)return;disposed=true;mixer.stopAllAction();mixer.uncacheRoot(root);for(const {mesh,original} of deform){mesh.geometry.dispose();mesh.geometry=original;}for(const [o,m] of oldMaterials)o.material=m;texture.dispose();material.dispose();root.removeFromParent();}
 update(0,{});return {root,fpv,panel,thrusters,actions,update,syncCamera,setFPV,dispose,profile:VEHICLES[id],getCollisionBoxes(proxies){root.updateMatrixWorld(true);return proxies.map(p=>{const n=root.getObjectByName(p.node);if(!n)throw Error('Missing collider node '+p.node);const box=new THREE.Box3(new THREE.Vector3(...p.min),new THREE.Vector3(...p.max));return {node:p.node,aabb:box.applyMatrix4(n.matrixWorld)};});}};
}
