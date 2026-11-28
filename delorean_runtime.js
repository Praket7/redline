/* REDLINE DMC-12 hover conversion, V08 geometry and independent rear camera feeds.
 * No physics authority: the visual rig only reads the flight state. */
(function(){
 'use strict';
 const SCALE=1.65, IDS=['wheel_LF','wheel_RF','wheel_LR','wheel_RR'];
 const SOURCE='assets/vehicles/';
 const cache=new Map();
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,Number.isFinite(x)?x:0));
 async function load(T,detail='full',bytes=null){
  if(!cache.has(detail)){
   const p=(async()=>{
    const url=SOURCE+(detail==='lod'?'delorean_lod1.glb':'delorean.glb');
    const data=bytes||await fetch(url).then(r=>{if(!r.ok)throw Error('DeLorean asset HTTP '+r.status);return r.arrayBuffer();});
    let gltf;
    // Grand uses the bundled native GLTFLoader; Iron may use the legacy renderer.
    // The game's own GLB parser handles the same PBR data and we restore the
    // camera nodes explicitly if the legacy renderer does not ship GLTFLoader.
    if(T.GLTFLoader){gltf=await new Promise((resolve,reject)=>new T.GLTFLoader().parse(data,'',resolve,reject));}
    else {
      if(typeof parseGLB!=='function')throw Error('REDLINE GLB reader unavailable');
      gltf=await parseGLB(T,data);const doc=gltf.document;
      const nodes=[];gltf.scene.traverse(o=>{if(o.userData.gltfName){const match=/^gltf_node_(\d+)$/.exec(o.name);if(match)nodes[+match[1]]=o; o.name=o.userData.gltfName;}});
      for(const [i,n] of doc.nodes.entries())if(n.camera!==undefined){const group=nodes[i],def=doc.cameras[n.camera],spec=def.perspective;if(!group||!spec)throw Error('Invalid V08 perspective camera');const camera=new T.PerspectiveCamera(spec.yfov*180/Math.PI,spec.aspectRatio||1,spec.znear,spec.zfar||500);camera.name=n.name;group.name=n.name+'_mount';group.add(camera);}
      if(T.sRGBEncoding!==undefined)gltf.scene.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k of ['map','emissiveMap'])if(m?.[k])m[k].encoding=T.sRGBEncoding;});
    }
    const scene=gltf.scene;scene.name='DMC12_V08_Stock';
    for(const name of IDS){const w=scene.getObjectByName(name);if(!w)throw Error('Missing '+name);w.rotation.set(0,0,name.includes('_L')?Math.PI/2:-Math.PI/2);}
    for(const name of ['door_L','door_R']){const door=scene.getObjectByName(name);if(!door)throw Error('Missing '+name);door.rotation.z=0;}
    scene.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];o.castShadow=!mats.some(m=>m?.transparent);o.receiveShadow=true;});
    const root=new T.Group();root.name='DMC12_Factory_Stainless';scene.position.y=-.8;root.add(scene);root.scale.setScalar(SCALE);root.updateMatrixWorld(true);
    return root;
   })();cache.set(detail,p);p.catch(()=>cache.delete(detail));
  }
  return cache.get(detail);
 }
 const vertex=`uniform float t;uniform float power;varying float q;varying float facing;varying float wave;void main(){vec3 p=position;q=clamp(-p.y,0.,1.);wave=sin(q*49.-t*36.+atan(p.z,p.x)*2.)*.5+sin(q*17.-t*23.)*.5;p.xz*=1.+q*(.16+.13*wave);p.x+=q*q*.028*sin(t*18.+q*22.);p.z+=q*q*.03*cos(t*17.+q*15.);vec4 m=modelViewMatrix*vec4(p,1.);facing=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`;
 const fragment=`uniform float power;uniform float core;uniform float t;varying float q;varying float facing;varying float wave;void main(){vec3 c=mix(vec3(.89,.99,1.),vec3(.14,.77,1.),smoothstep(.04,.38,q));c=mix(c,vec3(.07,.20,1.),smoothstep(.35,.95,q));float shock=.73+.27*pow(.5+.5*cos(q*57.-t*32.),2.);float a=smoothstep(0.,.035,q)*(1.-smoothstep(.42,1.,q))*shock*(.8+.16*wave)*(.40+.60*power);a*=core>.5?1.10:(.18+.60*pow(1.-facing,.7));gl_FragColor=vec4(c,clamp(a,0.,.86));}`;
 let geometries, spark;
 function create(T,template,{fx=true,remote=false}={}){
  const root=template.clone(true);root.name='REDLINE_DMC12';root.updateMatrixWorld(true);
  // Compute wheel lower surfaces in the actual car coordinate frame. No guessed offsets.
  const inv=root.matrixWorld.clone().invert(),wheels=[];
  for(const name of IDS){const wheel=root.getObjectByName(name);const box=new T.Box3();wheel.traverse(o=>{if(o.isMesh){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)));}});if(box.isEmpty())throw Error('Empty wheel '+name);const c=box.getCenter(new T.Vector3());wheels.push({name,point:[c.x,box.min.y-.012,c.z],rear:name.endsWith('R'),left:name.includes('_L'),radius:(box.max.x-box.min.x)*.5});}
  // V08 model-native driver eye, same location used by its standalone interior viewer.
  const body=root.getObjectByName('DMC12_V08_Stock');if(!body)throw Error('DeLorean stock scene missing');
  const anchor=new T.Object3D();anchor.name='DMC12_DRIVER_EYE';anchor.position.set(-.43,1.34,.32);anchor.rotation.x=-.085;body.add(anchor);
  let instrument=null,lastPaint=-Infinity,lastValues='';
  function updateInstruments(speed,altitude,now=performance.now()){
   if(now-lastPaint<90)return;lastPaint=now;
   const sp=Math.round(Math.abs(Number(speed)||0)),al=Math.round(Number(altitude)||0),key=sp+'/'+al;if(key===lastValues&&instrument)return;lastValues=key;
   if(!instrument){const c=document.createElement('canvas');c.width=768;c.height=220;const tex=new T.CanvasTexture(c);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;if(T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;else if(T.sRGBEncoding)tex.encoding=T.sRGBEncoding;
    const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false,depthWrite:true});const mesh=new T.Mesh(new T.PlaneGeometry(.150,.042),mat);mesh.name='DMC12_LIVE_DASH_DISPLAY';mesh.position.set(-.43,1.265,-.367);body.add(mesh);instrument={c,tex,mesh};}
   const g=instrument.c.getContext('2d');g.fillStyle='#080706';g.fillRect(0,0,768,220);g.strokeStyle='#49382e';g.lineWidth=4;g.strokeRect(4,4,760,212);g.beginPath();g.moveTo(385,16);g.lineTo(385,204);g.stroke();g.textAlign='center';g.font='bold 30px monospace';g.fillStyle='#f0b68a';g.fillText('SPEED U/S',192,45);g.fillText('ALT M',576,45);g.font='bold 102px monospace';g.fillStyle='#ff5345';g.fillText(String(sp),192,162);g.fillStyle='#ffbc61';g.fillText(String(al),576,162);instrument.tex.needsUpdate=true;
  }
  const emitters=[];
  if(fx){
   if(!geometries){const make=(r,b)=>{const g=new T.CylinderGeometry(r,b,1,24,18,true);g.translate(0,-.5,0);return g;};geometries={core:make(.14,.014),shell:make(.30,.032),rim:new T.TorusGeometry(.26,.023,8,32),halo:new T.TorusGeometry(.31,.011,6,32)};}
   if(!spark){const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.28,'rgba(170,235,255,.9)');g.addColorStop(.6,'rgba(38,113,255,.25)');g.addColorStop(1,'rgba(20,65,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,32,32);spark=new T.CanvasTexture(c);}
   for(const w of wheels){const origin=new T.Group();origin.name='DMC12_WHEEL_THRUSTER_'+w.name;origin.position.set(...w.point);root.add(origin);const gimbal=new T.Group();origin.add(gimbal);
    const mat=core=>new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{t:{value:0},power:{value:.5},core:{value:core?1:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
    const core=new T.Mesh(geometries.core,mat(true)),shell=new T.Mesh(geometries.shell,mat(false));core.name='DMC12_exhaust_core';shell.name='DMC12_exhaust_shell';core.renderOrder=8;shell.renderOrder=7;core.frustumCulled=shell.frustumCulled=false;gimbal.add(core,shell);
    const rim=new T.Mesh(geometries.rim,new T.MeshBasicMaterial({color:0x9de8ff,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));rim.name='DMC12_exhaust_ion_ring';rim.rotation.x=Math.PI/2;rim.position.y=-.018;gimbal.add(rim);
    const halo=new T.Mesh(geometries.halo,new T.MeshBasicMaterial({color:0x3c75ff,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));halo.name='DMC12_exhaust_outer_ring';halo.rotation.x=Math.PI/2;halo.position.y=-.04;gimbal.add(halo);
    const n=remote?8:20,data=new Float32Array(n*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(data,3));const pts=new T.Points(geo,new T.PointsMaterial({map:spark,color:0x9ddfff,size:.10,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));pts.name='DMC12_exhaust_particle';pts.frustumCulled=false;gimbal.add(pts);
    const light=remote||!w.rear?null:new T.PointLight(0x438cff,0,2.8,2);if(light){light.position.y=-.18;gimbal.add(light);}
    emitters.push({...w,origin,gimbal,core,shell,rim,halo,pts,data,n,light,level:.5});
   }
  }
  function update(t,dt,input={}){
   const a=1-Math.exp(-clamp(dt,0,.1)*14),drive=clamp(input.drive??0,-1,1),steer=clamp(input.steer??0,-1,1),strafe=clamp(input.strafe??0,-1,1),lift=clamp(input.lift??0,-1,1),boost=input.boost?1:0;
   for(const [i,e] of emitters.entries()){
    // The rear pair carries more hover load. Differential thrust represents yaw demand.
    const target=clamp((e.rear?.70:.44)+.32*Math.abs(drive)+.30*lift+.40*boost+(e.left?1:-1)*steer*(e.rear?-.14:.14),.18,1.65);
    e.level+=(target-e.level)*a;const p=e.level;
    e.gimbal.rotation.x+=(clamp(-drive*.38-(e.rear?boost*.17:0),-.55,.42)-e.gimbal.rotation.x)*a;
    e.gimbal.rotation.z+=(clamp(strafe*.30+(e.rear?-.10:.10)*steer,-.42,.42)-e.gimbal.rotation.z)*a;
    const length=(.60+1.22*p)*(1+.035*Math.sin(t*43+i*2.2));const radius=e.radius/.315;
    e.core.scale.set(radius*.90,length*.88,radius*.90);e.shell.scale.set(radius,length*1.18,radius);e.rim.scale.setScalar(radius);e.halo.scale.setScalar(radius*(1+.05*Math.sin(t*11+i)));
    for(const m of [e.core,e.shell]){m.material.uniforms.t.value=t+i*.137;m.material.uniforms.power.value=p;}
    e.rim.material.opacity=.35+.4*clamp(p,0,1);e.halo.material.opacity=.23+.3*clamp(p,0,1);
    for(let j=0;j<e.n;j++){const age=(t*(1.15+p*.4)+j/e.n+i*.17)%1,angle=j*2.39996+i,rad=radius*(.08+age*.20);e.data[j*3]=Math.cos(angle)*rad;e.data[j*3+1]=-.08-age*length;e.data[j*3+2]=Math.sin(angle)*rad;}e.pts.geometry.attributes.position.needsUpdate=true;if(e.light)e.light.intensity=.12+p*.33;
   }
  }
  return {root,wheels,emitters,anchor,update,updateInstruments};
 }
 function dispose(rig){for(const e of rig.emitters){for(const o of [e.core,e.shell,e.rim,e.halo,e.pts])o.material.dispose();e.pts.geometry.dispose();}}
 window.REDLINE_DMC12=Object.freeze({load,create,dispose,SCALE});
})();
