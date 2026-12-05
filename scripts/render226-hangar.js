/* Offline asset render only. Actual production model and physical room geometry; no layered thumbnail. */
function r226HangarRender(id){
 const source=REDLINE_SHOWROOM.model;if(!source||REDLINE_SHOWROOM.airframe!==id)throw Error('Selected model not ready: '+id);
 const W=1280,H=720,scene=new THREE.Scene(),root=source.clone(true);scene.background=new THREE.Color(0x171c21);scene.environment=REDLINE_SHOWROOM.scene.environment;
 root.visible=true;root.position.set(0,0,0);root.rotation.set(0,id==='spirit'?-.20:id==='kestrel'?Math.PI:0,0);root.scale.setScalar(1);
 const materialCopies=new Map(),bounds=new THREE.Box3();scene.add(root);root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;if((o.material?.transparent&&(/flame|plume/i.test(o.material?.name||'')||(!o.name&&!o.material?.name&&/CylinderGeometry|TorusGeometry|CircleGeometry/.test(o.geometry?.type||''))))){o.visible=false;return;}if(/exhaust_(core|shell|ion_ring)|plume|jet[_ -]?flame|particle|trail|heat[_ -]?distort|glow cone|thrust_r202|flame|thrusterfx|jetfx|jetcore|jetouter|ionfx|afterburner/i.test(o.name||'')||(/jet|flame|exhaust|plume|particle/i.test(o.material?.name||'')&&o.material?.transparent)){o.visible=false;return;}
  let v=o;while(v&&v!==root){if(!v.visible)return;v=v.parent;}if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));o.castShadow=true;o.receiveShadow=true;
  const fix=m=>{if(materialCopies.has(m))return materialCopies.get(m);const c=m.clone();if(c.isMeshStandardMaterial){c.envMapIntensity=Math.min(1.5,Math.max(.75,c.envMapIntensity||1));if(id==='spirit'&&c.color&&/^SPIRIT\/SKIN/.test(c.name)){c.color.setHex(0x667681);c.metalness=.72;c.roughness=.34;c.envMapIntensity=.9;}else if(id==='spirit'&&c.color&&c.color.r<.025&&c.color.g<.025)c.color.multiplyScalar(2.0);}materialCopies.set(m,c);return c;};o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material);
 });
 if(bounds.isEmpty())throw Error('empty craft');const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),scale=8.0/Math.max(size.x,size.y,size.z);root.scale.setScalar(scale);root.position.set(-center.x*scale,.78-bounds.min.y*scale,-center.z*scale);root.updateMatrixWorld(true);
 let seed=2261;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function concrete(base,wall=false){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),im=g.createImageData(512,512);for(let i=0;i<im.data.length;i+=4){const z=(rnd()-.5)*22+(rnd()-.5)*9;im.data[i]=base[0]+z;im.data[i+1]=base[1]+z;im.data[i+2]=base[2]+z;im.data[i+3]=255;}g.putImageData(im,0,0);for(let i=0;i<1450;i++){const x=rnd()*512,y=rnd()*512,w=2+rnd()*22;g.fillStyle=rnd()<.5?'#090b0c19':'#d5d8da10';g.fillRect(x,y,w,1+rnd()*3);}for(let i=0;i<35;i++){const x=rnd()*512,y=rnd()*512,r=15+rnd()*75,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,wall?'#111a2030':'#10100d45');gr.addColorStop(1,'#00000000');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}g.strokeStyle='#080b0e66';g.lineWidth=2;g.strokeRect(0,0,512,512);if(wall){g.fillStyle='#10131633';g.fillRect(0,0,512,9);for(const x of [12,500])for(const y of [12,500]){g.fillStyle='#30363a';g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill();}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(wall?2:5,wall?2:5);t.anisotropy=8;return t;}
 const ft=concrete([65,69,70]),wt=concrete([77,82,84],true);
 const floor=new THREE.MeshStandardMaterial({map:ft,roughness:.50,metalness:.16,bumpMap:ft,bumpScale:.07});
 const wall=new THREE.MeshStandardMaterial({map:wt,roughness:.74,metalness:.16,bumpMap:wt,bumpScale:.06}),steel=new THREE.MeshStandardMaterial({color:0x303c45,metalness:.78,roughness:.35}),dark=new THREE.MeshStandardMaterial({color:0x1b232a,metalness:.6,roughness:.48}),yellow=new THREE.MeshStandardMaterial({color:0xc3a448,roughness:.7}),white=new THREE.MeshStandardMaterial({color:0xc9d2d2,roughness:.64}),lightMat=new THREE.MeshBasicMaterial({color:0xe9f7ff,toneMapped:false});
 const geos=[],mats=[floor,wall,steel,dark,yellow,white,lightMat];
 function box(x,y,z,a,b,c,m){const g=new THREE.BoxGeometry(a,b,c);geos.push(g);const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);return mesh;}
 box(0,-.23,0,36,.45,40,floor);box(0,5.3,13.5,36,10.6,.5,wall);box(-17.5,5.3,0,.5,10.6,40,wall);box(17.5,5.3,0,.5,10.6,40,wall);box(0,10.5,0,36,.4,40,dark);
 // Recessed ribbed service doors, structural steel, conduits, lit ceiling trusses.
 for(let x=-15;x<=15;x+=6){box(x,4.8,13.06,.36,9.5,.7,steel);box(x,4.8,12.65,.1,9.2,.12,dark);}
 for(const x of [-10,0,10]){box(x,3.5,13.05,5.5,7.0,.33,dark);for(let y=.4;y<7;y+=.32)box(x,y,12.82,5.2,.065,.15,steel);box(x,7.1,12.75,5.8,.24,.5,steel);for(const dx of [-2.7,2.7])box(x+dx,3.55,12.75,.18,7.1,.5,steel);box(x,7.65,12.52,2.2,.11,.15,lightMat);}
 for(let z=-12;z<=12;z+=6){box(0,9.75,z,35,.36,.65,steel);for(const x of [-14,-7,0,7,14]){box(x,9.3,z,3.2,.14,.36,lightMat);box(x,9.52,z,3.4,.17,.6,dark);}for(const x of [-17,17])box(x,4.7,z,.55,9.4,.6,steel);}
 for(const x of [-5.2,5.2]){box(x,.012,0,.14,.018,13,yellow);for(let z=-6;z<7;z+=1.1)box(x+Math.sign(x)*.4,.02,z,.5,.022,.35,yellow);}
 for(const z of [-5.8,5.8])box(0,.01,z,10.4,.022,.13,white);
 // Service equipment integrated into the actual room, not a UI backdrop.
 for(const x of [-12,12]){box(x,.76,10,2.4,1.52,1.6,dark);for(let y=.25;y<1.5;y+=.35)box(x,y,9.17,2.15,.035,.12,steel);box(x,1.62,10,2.6,.18,1.8,steel);box(x+1.7,.9,10.6,.6,1.8,.7,yellow);}
 const ambient=new THREE.HemisphereLight(0xb8d0e2,0x534c42,.47);scene.add(ambient);
 const key=new THREE.DirectionalLight(0xffe2ba,2.5);key.position.set(-6,8,-4);key.target.position.set(0,1,0);scene.add(key,key.target);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-9;key.shadow.camera.right=9;key.shadow.camera.top=9;key.shadow.camera.bottom=-9;key.shadow.camera.near=.1;key.shadow.camera.far=35;key.shadow.bias=-.0005;key.shadow.normalBias=.025;key.shadow.radius=4;
 for(const [col,power,xyz] of [[0xafd6ff,1.15,[7,5,-2]],[0xe4edff,2.3,[0,5,8]],[0xf9e6cd,.5,[-3,1,-9]]]){const l=new THREE.DirectionalLight(col,power);l.position.set(...xyz);scene.add(l);}
 // Actual workshop clutter, restrained, off the marked aircraft bay.
 const rubber=new THREE.MeshStandardMaterial({color:0x151719,roughness:.93}),red=new THREE.MeshStandardMaterial({color:0x7c2828,metalness:.45,roughness:.55}),al=new THREE.MeshStandardMaterial({color:0x79858b,metalness:.84,roughness:.39});mats.push(rubber,red,al);
 for(const [x,z] of [[-10,8],[10,8],[-12,-3]]){box(x,.75,z,2.4,1.5,1.1,red);box(x,1.56,z,2.55,.12,1.3,al);for(let y=.35;y<1.5;y+=.28)box(x,y,z-.57,2.15,.055,.14,al);for(const dx of [-.9,.9])box(x+dx,.12,z,.28,.24,.8,rubber);}
 for(const x of [-7.5,7.5])for(let z=-7;z<9;z+=2.5){box(x,.035,z,.38,.065,1.8,dark);for(let i=0;i<9;i++)box(x,.072,z-.8+i*.20,.34,.025,.045,al);}
 for(const x of [-12,12])for(let y=1.4;y<6.8;y+=1.1)box(x,y,12.2,1.4,.045,.35,al);
 for(let x=-14;x<=14;x+=7){const L=new THREE.PointLight(0xc7e0ff,32,17,2);L.position.set(x,7.8,7);scene.add(L);}
 const sign=document.createElement('canvas');sign.width=256;sign.height=128;const sg=sign.getContext('2d');sg.fillStyle='#192126';sg.fillRect(0,0,256,128);sg.strokeStyle='#a2adb2';sg.lineWidth=3;sg.strokeRect(6,6,244,116);sg.fillStyle='#cbd4d6';sg.font='bold 54px sans-serif';sg.fillText('BAY 07',20,66);sg.font='17px sans-serif';sg.fillText('FLIGHT SERVICE',34,97);
 const signTex=new THREE.CanvasTexture(sign);signTex.colorSpace=THREE.SRGBColorSpace;const sm=new THREE.MeshStandardMaterial({map:signTex,roughness:.7});mats.push(sm);box(-4.2,4.1,12.6,2.2,1.1,.04,sm);
 const b=new THREE.Box3().setFromObject(root),h=size.y*scale;
 const cam=new THREE.PerspectiveCamera(37,W/H,.1,90),aim=new THREE.Vector3(0,Math.max(1.45,h*.55+.35),0);
 const dir=new THREE.Vector3(id==='copper'?.58:id==='spirit'?.63:.65,id==='spirit'?.66:id==='copper'?.20:.25,-1).normalize();
 const distance=Math.max(id==='spirit'?9.5:10.4,h*1.75+3.8);cam.position.copy(aim).addScaledVector(dir,distance);cam.lookAt(aim);
 const target=new THREE.WebGLRenderTarget(W,H,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:true});target.texture.colorSpace=THREE.SRGBColorSpace;
 const prev=Rn.getRenderTarget(),clear=Rn.getClearColor(new THREE.Color()).clone(),alpha=Rn.getClearAlpha(),auto=Rn.autoClear,shadow=Rn.shadowMap.enabled,vp=Rn.getViewport(new THREE.Vector4()),sc=Rn.getScissor(new THREE.Vector4()),scTest=Rn.getScissorTest(),pix=new Uint8Array(W*H*4);
 try{Rn.shadowMap.enabled=true;Rn.shadowMap.needsUpdate=true;Rn.autoClear=true;Rn.setRenderTarget(target);Rn.setScissorTest(false);Rn.setClearColor(0x171c21,1);Rn.clear();Rn.render(scene,cam);Rn.readRenderTargetPixels(target,0,0,W,H,pix);}
 finally{Rn.setRenderTarget(prev);Rn.setClearColor(clear,alpha);Rn.autoClear=auto;Rn.shadowMap.enabled=shadow;Rn.setViewport(vp);Rn.setScissor(sc);Rn.setScissorTest(scTest);target.dispose();key.shadow.dispose();ft.dispose();wt.dispose();signTex.dispose();for(const m of mats)m.dispose();for(const g of geos)g.dispose();for(const m of materialCopies.values())m.dispose();}
 const out=document.createElement('canvas');out.width=W;out.height=H;const ctx=out.getContext('2d'),im=ctx.createImageData(W,H);
 for(let y=0;y<H;y++)im.data.set(pix.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);ctx.putImageData(im,0,0);
 return {data:out.toDataURL('image/webp',.88),size:size.toArray(),model:source.name,dimensions:[W,H]};
}
if(new URLSearchParams(location.search).get('redlineTest')==='1')window.REDLINE_HANGAR_RENDER226=r226HangarRender;
