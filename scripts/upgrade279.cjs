'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 function rep(s,a,b){assert.equal(s.split(a).length-1,1,'V279 anchor: '+a.slice(0,115));return s.replace(a,()=>b);}
 let h=read('game.html'),old=h.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];assert(old);let e=read(old);
 const edit=(a,b)=>{e=rep(e,a,b)};
 // Route intent needs to be available before the blocking Three.js tag:
 // Quickplay / challenges override the saved course used by the normal menu.
 // Keep the matchers inline, once, rather than adding blocking requests.
 const routePieces=['quick-race277.js','mastery278.js'];
 const gamePieces=['race-start277.js','race-hud277.js','ready278.js','cadet278.js'];
 const pieces=[...routePieces,...gamePieces];
 const bundle=gamePieces.map(n=>read(n)).join('\n;\n');
 new vm.Script(bundle,{filename:'race-dependencies279.js'});
 const selectRenderer=routePieces.map(n=>read(n)).join('\n;\n')+`
 ;(()=>{
  const search=location.search,route=window.REDLINE_MASTERY278.match(search),quick=window.REDLINE_QUICK277;
  if(route||quick.requested(search))window.RL133_IRON=(route?.course||quick.preset.course)==='iron';
 })();`;
 new vm.Script(selectRenderer,{filename:'race-renderer-selection279.js'});
 const threeTag='<script data-redline-three="r187" src="./three159.js"></script>';
 h=rep(h,threeTag,'<script>'+selectRenderer+'</script>'+threeTag);
 for(const n of pieces){
  const m=h.match(new RegExp('<script src="./'+n.replace('.','\\.')+'\\?v=[a-f0-9]+"></script>'));
  assert(m,'Race pack missing '+n);h=rep(h,m[0],'');
 }

 edit("window.REDLINE_RELEASE='v278-mastery';","window.REDLINE_RELEASE='v279-mastery-performance';");
 // Quickplay's checked launch resets after art, course, and settings are ready.
 // The general menu, regular solo race and online boot keep their old sequence.
 edit("redlineStartGate();mode='ready';reset();if(FROST", "redlineStartGate();mode='ready';if(!r277BootQuick)reset();if(FROST");
 edit("if(!REDLINE_MOBILE&&!window.REDLINE_SOFTWARE161&&!FROST&&typeof Rn.compileAsync", "if(!r277SoloQuick&&!REDLINE_MOBILE&&!window.REDLINE_SOFTWARE161&&!FROST&&typeof Rn.compileAsync");
 // Yield to the paint queue regularly, but do not spend an entire refresh
 // interval after each small CPU slice of the Quickplay course generator.
 edit("const jobs=build();let done=false;\n  while(!done){const start=performance.now();do{done=jobs.next().done;}while(!done&&performance.now()-start<7);REDLINE_SHOWROOM.noteBootSlice(performance.now()-start);if(!done)await v115Paint();}",
 "const jobs=build();let done=false,lastPaint=performance.now();\n  while(!done){const start=performance.now();do{done=jobs.next().done;}while(!done&&performance.now()-start<7);REDLINE_SHOWROOM.noteBootSlice(performance.now()-start);if(!done){if(!r277BootQuick||performance.now()-lastPaint>=55){await v115Paint();lastPaint=performance.now();}else await r279Yield();}}");
 edit("async function v115Boot(){","\nlet r279Channel;\nfunction r279Yield(){if(typeof MessageChannel!=='function')return new Promise(r=>setTimeout(r,0));return new Promise(r=>{if(!r279Channel)r279Channel=new MessageChannel();r279Channel.port1.onmessage=r;r279Channel.port2.postMessage(0);});}\nasync function v115Boot(){");
 // Defer work that depends only on camera detail under measured sustained load.
 // The engine still runs its normal fixed-clock simulation and collision logic.
 edit("let consecutiveLoopErrors=0;", "let r279Load=0,r279Low=false,r279DetailAt=-Infinity,r279SlowRAF=0,r279Recovery=0,r279DrawAt=-Infinity,r279Draws=0,r279CullAt=-Infinity,r279Culled=false;\nlet consecutiveLoopErrors=0;");
 edit("const tUpdate=performance.now();","const tUpdate=performance.now();\n    const canReduce279=r277SoloQuick&&REDLINE_WORLD==='raven'&&!REDLINE_ONLINE.isRacing&&!REDLINE_SHARED_WORLD.racing&&!captureNextFrame;\n    if(canReduce279&&(mode==='run'||mode==='count')&&rawDt>0&&rawDt<.18){r279Load=r279Load*.86+rawDt*.14;r279SlowRAF=r279Load>.024?r279SlowRAF+1:0;r279Recovery=r279Load<.020?r279Recovery+1:0;if(r279SlowRAF>=8)r279Low=true;else if(r279Recovery>=70)r279Low=false;}else if(!canReduce279){r279Load=0;r279Low=false;r279SlowRAF=0;r279Recovery=0;}");
 edit("const pixelBudget=REDLINE_MOBILE?210000:2100000,cap=Math.max(.5,Math.min(devicePixelRatio,","const pixelBudget=REDLINE_MOBILE?210000:r279Low?275000:2100000,cap=Math.max(.5,Math.min(devicePixelRatio,");
 edit("function drawRedlineScene(dt=1/60){r198FixHUD();","function drawRedlineScene(dt=1/60){const d279=performance.now();if((r279Low&&d279-r279CullAt>=180)||r279Culled!==r279Low){r279CullAt=d279;r279Culled=r279Low;for(const m of r279SmallCells){const s=m.boundingSphere;m.visible=!r279Low||cam.position.distanceToSquared(s.center)<(s.radius+365)**2;}}r198FixHUD();");
 edit("now-r248GroundAt>=Math.min(50,budget.radarMs)","now-r248GroundAt>=(r279Low?148:Math.min(50,budget.radarMs))");
 edit("REDLINE_V103_FX.update(mode==='pause'?0:dt,dr.position,WATER_HEIGHT,st.spd,budget.fx==='full'?qualityTier:'performance',mode==='run',innerHeight*Rn.getPixelRatio());","if(!r279Low||now-r279DetailAt>=30){r279DetailAt=now;REDLINE_V103_FX.update(mode==='pause'?0:r279Low?Math.min(.075,dt*2):dt,dr.position,WATER_HEIGHT,st.spd,!r279Low&&budget.fx==='full'?qualityTier:'performance',mode==='run',innerHeight*Rn.getPixelRatio());}");
 edit("now-r248PolishAt>=500","now-r248PolishAt>=(r279Low?1200:500)");
 edit("if(!document.hidden&&needsRender248){redlineRenderInterpolated(dt,stepResult.alpha);r248PauseRenderAt=n;",
 "if(!document.hidden&&needsRender248){redlineRenderInterpolated(r279Low?Math.min(.1,Math.max(dt,(n-r279DrawAt)/1000)):dt,stepResult.alpha);r279DrawAt=n;r279Draws++;r248PauseRenderAt=n;");
 edit("renderCPUms:renderMs,updateCPUms:updateMs,quality:qualityTier","renderCPUms:renderMs,updateCPUms:updateMs,quality:qualityTier,lowCostPresentation:r279Low,drawTime:r279DrawAt,frame:r279Draws");
 // Restore the exact procedural buffers captured at the end of the Raven
 // heightfield generator. If the optional pack is late or unavailable the
 // original generator runs unchanged.
 const baked=fs.readFileSync(path.join(__dirname,'../assets/raven-terrain279.pack'));
 const bakeName='assets/raven-terrain279-'+hash(baked).slice(0,12)+'.pack';
 fs.writeFileSync(path.join(out,bakeName),baked);
 for(const n of ['raven-terrain279.pack','raven-terrain279.json'])fs.rmSync(path.join(out,'assets',n),{force:true});
 const r279BakeLoader=function r279FetchRaven(url){
  const net=navigator.connection;
  if(net?.saveData||/(^|-)2g$/.test(net?.effectiveType||'')||typeof DecompressionStream!=='function')return Promise.resolve(null);
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),2100);
  return fetch(url,{signal:ac.signal}).then(async r=>{
   if(!r.ok||!r.body)return null;
   const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   if(bytes.byteLength!==(421*421*5+4)*4)return null;
   const a=new Float32Array(bytes);if(a[0]!==421||!a.every(Number.isFinite))return null;
   return a;
  }).catch(()=>null).finally(()=>clearTimeout(timer));
 };
 const worldAnchor='window.REDLINE_WORLD=REDLINE_WORLD;';
 edit(worldAnchor,worldAnchor+'\n'+r279BakeLoader.toString()+'\nlet r279Baked=null;const r279BakedPending=r277BootQuick&&REDLINE_WORLD==="raven"?r279FetchRaven("./'+bakeName+'"):null;');
 const bootAnchor='const jobs=build();let done=false,lastPaint=performance.now();';
 edit(bootAnchor,'if(r279BakedPending)r279Baked=await r279BakedPending;'+bootAnchor);
 const start=e.indexOf("for(let j=0;j<NV;j++){if(j%8===0&&j>0)yield;",e.indexOf("function* build(){"));
 const end=e.indexOf(" geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();",start);
 assert(start>0&&end>start,'terrain generator bounds');
 const base=e.slice(start,end);
 const stamp=hash(base);
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/raven-terrain279.json'),'utf8'));
 assert.equal(stamp,provenance.generator,'regenerate baked terrain after geometry changes');
 const bakedRestore="if(r279Baked){const n=H.length,b=r279Baked;H.set(b.subarray(4,4+n));col.set(b.subarray(4+n,4+n*4));bankWeights.set(b.subarray(4+n*4));for(let k=0;k<n;k++)pos.setY(k,H[k]);window.REDLINE_V119_BEACH={modifiedVertices:b[3],targetHalfWidthScale:.577,originalHalfWidthScale:.56,nominalBeachWidth:30};window.REDLINE_TERRAIN_REPAIR_QA={repairedTerrainVertices:b[1],maximumRepairedDelta:b[2],passCount:4,region:[.145,.662],grid:NV,collider:'same terrain heightfield H'};}else{\n";
 e=e.slice(0,start)+bakedRestore+base+'\n}\n'+e.slice(end);
 const clusterCode=function r279Cluster(mesh,size,small=false){
  if(!r277BootQuick||REDLINE_WORLD!=='raven'){S.add(mesh);return 1;}
  const cells=new Map(),m=new THREE.Matrix4(),tone=new THREE.Color();
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);const e=m.elements;
   const key=Math.floor(e[12]/size)+':'+Math.floor(e[14]/size);
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(i);
  }
  for(const [key,ids] of cells){
   const part=new THREE.InstancedMesh(mesh.geometry,mesh.material,ids.length);
   part.name=(mesh.name||'Raven static scenery')+' / cell '+key;
   part.castShadow=mesh.castShadow;part.receiveShadow=mesh.receiveShadow;
   ids.forEach((id,j)=>{mesh.getMatrixAt(id,m);part.setMatrixAt(j,m);if(mesh.instanceColor){mesh.getColorAt(id,tone);part.setColorAt(j,tone);}});
   part.computeBoundingSphere();if(small)r279SmallCells.push(part);S.add(part);
  }
  window.REDLINE_SCENERY279??={batches:0,instances:0};
  window.REDLINE_SCENERY279.batches+=cells.size;window.REDLINE_SCENERY279.instances+=mesh.count;
  return cells.size;
 };
 edit("function buildGrandGorgePillars(){","const r279SmallCells=[];\n"+clusterCode.toString()+"\nfunction buildGrandGorgePillars(){");
 edit("S.add(mesh);\n REDLINE_DAM.stats.pillarCount=count;","const pillarBatches279=r279Cluster(mesh,475);\n REDLINE_DAM.stats.pillarCount=count;");
 edit("REDLINE_DAM.stats.pillarDrawCalls=1;","REDLINE_DAM.stats.pillarDrawCalls=pillarBatches279;");
 edit("S.add(pebbles);","r279Cluster(pebbles,330,true);");
 edit("im.count=cn;im.castShadow=im.receiveShadow=true;S.add(im)","im.count=cn;im.castShadow=im.receiveShadow=true;r279Cluster(im,330,true)");
 // Keep original triangle ordering per cell, positions, normals, material and
 // heightfield. Indexed render tiles share the vertex buffers; only their
 // smaller bounding volumes change what's submitted outside the view.
 const tileCode=function r279TerrainTiles(geo,material){
  const size=84,edges=NS,source=geo.index.array,pos=geo.attributes.position;
  const block=new THREE.Vector3(),box=new THREE.Box3();
  let count=0;
  for(let z=0;z<edges;z+=size)for(let x=0;x<edges;x+=size){
   const zEnd=Math.min(edges,z+size),xEnd=Math.min(edges,x+size);
   const ix=new Uint32Array((zEnd-z)*(xEnd-x)*6);let at=0;
   for(let j=z;j<zEnd;j++){
    const start=(j*edges+x)*6;
    const row=source.subarray(start,start+(xEnd-x)*6);
    ix.set(row,at);at+=row.length;
   }
   const g=new THREE.BufferGeometry();
   for(const key of Object.keys(geo.attributes))g.setAttribute(key,geo.attributes[key]);
   g.setIndex(new THREE.BufferAttribute(ix,1));
   box.makeEmpty();for(let j=z;j<=zEnd;j++)for(let i=x;i<=xEnd;i++)box.expandByPoint(block.fromBufferAttribute(pos,j*(edges+1)+i));
   g.boundingBox=box.clone();g.boundingSphere=box.getBoundingSphere(new THREE.Sphere());
   const mesh=new THREE.Mesh(g,material);mesh.castShadow=false;mesh.receiveShadow=true;S.add(mesh);count+=ix.length;
  }
  window.REDLINE_TERRAIN279={indices:count,original:source.length,tiled:true};
 };
 edit('function* build(){',tileCode.toString()+'\nfunction* build(){');
 edit("const t=new THREE.Mesh(geo,pbrTerrain(true,true));t.castShadow=false;t.receiveShadow=true;S.add(t);yield;",
 "const mat279=pbrTerrain(true,true);if(r277BootQuick&&REDLINE_WORLD==='raven'){r279TerrainTiles(geo,mat279);}else{const t=new THREE.Mesh(geo,mat279);t.castShadow=false;t.receiveShadow=true;S.add(t);}yield;");
 e=bundle+'\n;\n'+e;
 new vm.Script(e);const next='assets/engine163/'+hash(e).slice(0,24)+'.js';write(next,e);fs.unlinkSync(path.join(out,old));write('game.html',rep(h,old,next));
 console.log('V279_PERFORMANCE_BUILD_PASS');
};
