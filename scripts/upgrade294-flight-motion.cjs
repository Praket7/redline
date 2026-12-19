'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old);
 let e=read(old);
 const edit=(a,b)=>{assert.equal(e.split(a).length,2,'V294 frame/motion anchor: '+a.slice(0,110));e=e.replace(a,()=>b);};

 // Rival avoidance tests a boolean, so it can use an independent tighter
 // index without changing the player's contact order, normals, or geometry.
 edit('const contactMarks=[],rayMarks=[],probeColumns=new Map();','const contactMarks=[],rayMarks=[],probeColumns=new Map(),probeCell=24;');
 edit(`  const y0=Math.floor(minY/cellSize),y1=Math.floor(maxY/cellSize);
  for(let x=l;x<=r;x++)for(let z=t;z<=bt;z++){
   const k=key(x,z);let list=buckets.get(k);
   if(!list){list=[];buckets.set(k,list)}list.push(i);
   let column=probeColumns.get(k);if(!column){column=new Map();probeColumns.set(k,column);}
   for(let y=y0;y<=y1;y++){let entries=column.get(y);if(!entries){entries=[];column.set(y,entries);}entries.push(i);}
  }`,`  for(let x=l;x<=r;x++)for(let z=t;z<=bt;z++){
   const k=key(x,z);let list=buckets.get(k);
   if(!list){list=[];buckets.set(k,list);}list.push(i);
  }
  const y0=Math.floor(minY/probeCell),y1=Math.floor(maxY/probeCell),
   x0=Math.floor(minX/probeCell),x1=Math.floor(maxX/probeCell),
   z0=Math.floor(minZ/probeCell),z1=Math.floor(maxZ/probeCell);
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const k=key(x,z);let column=probeColumns.get(k);if(!column){column=new Map();probeColumns.set(k,column);}
   for(let y=y0;y<=y1;y++){let entries=column.get(y);if(!entries){entries=[];column.set(y,entries);}entries.push(i);}
  }`);
 const start=e.indexOf(' function probeSweep(from,to,r){'),end=e.indexOf(' function contact(point,radius,previous)',start);
 assert(start>0&&end>start);e=e.slice(0,start)+e.slice(start,end).replaceAll('cellSize','probeCell').replace('*(z1-z0+1)>12','*(z1-z0+1)>80')+e.slice(end);

 // Frost's denser scene benefits from a lower starting pixel budget on the
 // default preset. Keep mobile, explicit presets, and the adaptive controller.
 edit('REDLINE_MOBILE?210000:r279Low?275000:2100000',
      "REDLINE_MOBILE?210000:r279Low?275000:FROST&&qualityTier==='balanced'?750000:2100000");

 // Maintain the exact same BVH bounds, centroid sorting and contact
 // traversal in Iron Tide; build each triangle bound without a temporary array.
 edit('const box=new T.Box3().setFromPoints([a,b,c]);arr.push({ia,ib,ic,box,center:box.getCenter(new T.Vector3())});',
      'const box=new T.Box3();box.min.copy(a).min(b).min(c);box.max.copy(a).max(b).max(c);arr.push({ia,ib,ic,box,center:box.getCenter(new T.Vector3())});');

 // Keep the HUD pointer smooth without updating layout coordinates on every
 // fixed tick. Text stays on its own cadence; urgency color and bearing retain
 // their original meaning. The pointer already uses transform for centering.
 edit("pointer.style.left=displayX+'px';pointer.style.top=displayY+'px';",
      "pointer.style.left='0';pointer.style.top='0';pointer.style.transform='translate3d('+displayX+'px,'+displayY+'px,0) translate(-50%,-50%)';");

 // One reusable gate echo; it fires only on a credited crossing, never on
 // gate selection, recovery, countdown, or a reset. No extra render pass.
 const ring=`
const r294GateMaterial=new THREE.MeshBasicMaterial({color:0xffbd79,toneMapped:false,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
const r294GateEcho=new THREE.Mesh(new THREE.TorusGeometry(1,.017,6,56),r294GateMaterial);
r294GateEcho.visible=false;r294GateEcho.name='Checkpoint echo';S.add(r294GateEcho);
const r294GateOrigin=new THREE.Vector3(),r294GateDirection=new THREE.Vector3();
let r294GateStart=-Infinity,r294GateRadius=1,r294GateIndex=-1;
function r294Crossed(i){
 if(!GM[i]||r291MotionQuery?.matches||redlineUI.config.reducedMotion||!(redlineUI.config.effectIntensity??70))return;
 r294GateRadius=GATES[i][2];r294GateOrigin.copy(GM[i].position);r294GateEcho.quaternion.copy(GM[i].quaternion);
 r294GateDirection.copy(GT[i]).normalize();
 if(FL.vx*r294GateDirection.x+FL.vy*r294GateDirection.y+FL.vz*r294GateDirection.z<0)r294GateDirection.negate();
 r294GateMaterial.color.setHex(0xffbd79);r294GateStart=performance.now();r294GateIndex=i;
}
function r294DrawGate(now){
 const t=(now-r294GateStart)/520;
 const energy=Math.max(0,Math.min(1,(redlineUI.config.effectIntensity??70)/100));
 r294GateEcho.visible=mode==='run'&&t>=0&&t<1&&energy>0&&!redlineUI.config.reducedMotion&&!r291MotionQuery?.matches;
 if(!r294GateEcho.visible)return;
 const f=1-Math.pow(1-t,3);
 // Carry the echo ahead of the gate rather than letting it vanish behind the chase camera.
 r294GateEcho.position.copy(r294GateOrigin).addScaledVector(r294GateDirection,12+34*f);
 r294GateEcho.scale.setScalar(r294GateRadius*(.96+.29*f));
 r294GateMaterial.opacity=.85*energy*Math.sin(Math.PI*Math.min(1,t*2.5+.12)*.5)*Math.pow(1-t,1.65);
}
if(new URLSearchParams(location.search).has('redlineTest'))window.REDLINE_GATE_ECHO294=()=>({gate:r294GateIndex,visible:r294GateEcho.visible,scale:r294GateEcho.scale.x,opacity:r294GateMaterial.opacity});
`;
 edit('function gateCols(){',ring+'\nfunction gateCols(){');
 edit("if(!C153.pass(sector153,gate,stamp))return false;REDLINE_AUDIO_ENGINE.play('checkpoint');",
      "if(!C153.pass(sector153,gate,stamp))return false;r294Crossed(gate);REDLINE_AUDIO_ENGINE.play('checkpoint');");
 const crossing="REDLINE_AUDIO_ENGINE.play('checkpoint');clashGateReward(gate+1,prevPlayerPosition,p);";
 assert.equal(e.split(crossing).length,3);
 e=e.replaceAll(crossing,"r294Crossed(gate);"+crossing);
 edit('keepLaserMuzzlesAttached(); // runs after interpolated craft pose is applied',
      'r294DrawGate(performance.now());\n keepLaserMuzzlesAttached(); // runs after interpolated craft pose is applied');
 edit('function reset(){window.REDLINE_PERF_RESET222?.();','function reset(){r294GateStart=-Infinity;r294GateIndex=-1;r294GateEcho.visible=false;window.REDLINE_PERF_RESET222?.();');
 // Iron Tide used the exact camera quaternion as the idle reflection cache
 // key. Dampened camera motion at the grid invalidated it almost every frame
 // and could draw both planar layers + the main scene. Keep the last coherent
 // projection/texture pair while the main camera, sea, and input stay full-rate.
 const pack=path.join(out,'iron-tide.pack');
 let iron=zlib.gunzipSync(fs.readFileSync(pack)).toString('utf8');
 const ironFrom=iron.indexOf('function updatePortReflection(cam){'),ironTo=iron.indexOf('// Approximate baked footprint occlusion',ironFrom);
 assert(ironFrom>0&&ironTo>ironFrom,'V294 Iron Tide reflection anchors');
 const priorIron=iron.slice(ironFrom,ironTo);
 assert(priorIron.includes('cachedDual!==wantDual')&&priorIron.includes('lastReflectionPlane===plane'));
 iron=iron.slice(0,ironFrom)+`
let secondaryAt=-Infinity,secondaryPlane=NaN;
function updatePortReflection(cam){
 reflUniforms.uRoadReflect.value=0;reflUniforms.uSeaReflect.value=0;roadFilm.visible=seaFilm.visible=false;dualReflection=false;
 if(!reflectionsEnabled||!cam.isPerspectiveCamera||cam.position.y<6||cam.position.y>190){
  lastReflectionKey='';lastReflectionPlane=NaN;lastReflectionTime=secondaryAt=-Infinity;return;
 }
 const p=cam.position,sea=!onLand(p.x,p.z),plane=sea?-.25:5.14,other=sea?5.14:-.25,now=performance.now(),moving=flightMoving;
 const quality=window.REDLINE_QUALITY_BUDGET?.()?.fx;
 const period=quality==='minimal'?270:quality==='reduced'?195:125;
 const elapsed=now-lastReflectionTime,ready=elapsed>=period;
 // A shoreline transition can't reuse the wrong surface's texture. Let the
 // material's own lighting cover the short gap instead of bursting extra passes.
 if(ready){
  const key=moving?'moving':cameraKey(cam);
  const refresh=moving||key!==lastReflectionKey||lastReflectionMode!==mode||lastReflectionPlane!==plane;
  if(refresh&&(!renderer.shadowMap.needsUpdate||elapsed>=period*2||!Number.isFinite(lastReflectionPlane))){
   reflectionCalls=reflectionTriangles=0;renderPortReflection(cam,plane);
   lastReflectionTime=now;lastReflectionMode=mode;lastReflectionPlane=plane;lastReflectionKey=key;
  }else if(!refresh&&!moving&&p.y<85&&quality==='full'&&(secondaryPlane!==other||now-secondaryAt>650)&&!renderer.shadowMap.needsUpdate){
   renderPortReflection(cam,other);secondaryAt=now;secondaryPlane=other;lastReflectionTime=now;
  }
 }
 dualReflection=!moving&&quality==='full'&&secondaryPlane===other&&now-secondaryAt<700;
 reflUniforms.uRoadReflect.value=((!sea&&lastReflectionPlane===plane)||(sea&&dualReflection))?1:0;
 reflUniforms.uSeaReflect.value=((sea&&lastReflectionPlane===plane)||(!sea&&dualReflection))?1:0;
 roadFilm.visible=!!reflUniforms.uRoadReflect.value;seaFilm.visible=false;
}
`+iron.slice(ironTo);
 fs.writeFileSync(pack,zlib.gzipSync(Buffer.from(iron)));
 const ironRev=crypto.createHash('sha256').update(iron).digest('hex').slice(0,12);
 const packRef=e.match(/'\.\/iron-tide\.pack(?:\?v=[0-9a-f]+)?'/)?.[0];
 assert(packRef,'V294 Iron pack cache key');
 edit(packRef,`'./iron-tide.pack?v=${ironRev}'`);
 new vm.Script(e);
 const name='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 write(name,e);write('game.html',html.replace(old,name));fs.unlinkSync(path.join(out,old));
};
