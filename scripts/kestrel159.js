(()=>{'use strict';
const canvas=document.getElementById('aircraft');if(!canvas)return;
let renderer,scene,craft,frame,dead=false,observer,settled=false,start=0,last=0,resizeDraw;
const load=src=>new Promise((ok,bad)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>bad(Error('Preview asset unavailable'));document.head.append(s)});
function dispose(){dead=true;cancelAnimationFrame(frame);observer?.disconnect();if(scene)scene.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){for(const x of Object.values(m))if(x?.isTexture)x.dispose();m.dispose();}});renderer?.dispose();}
addEventListener('pagehide',dispose,{once:true});
(async()=>{try{
 if(document.getElementById('rl159Intro')){for(const src of ['./three159.js','./glb159.js']){const link=document.createElement('link');link.rel='preload';link.as='script';link.href=src;document.head.append(link);}await new Promise(resolve=>addEventListener('redline:intro-finished',resolve,{once:true}));}await load('./three159.js');await load('./glb159.js');if(dead)return;
 const T=window.THREE;if(!T)throw Error('Renderer unavailable');
 renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;
 scene=new T.Scene();scene.background=new T.Color(0x111821);scene.fog=new T.FogExp2(0x101720,.028);
 const camera=new T.PerspectiveCamera(39,1,.1,110);camera.position.set(0,3.4,15.5);camera.lookAt(0,1.2,-1.5);
 const mat=(color,metalness=.25,roughness=.7)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const steel=mat(0x414c5a,.65,.46),dark=mat(0x232b34,.5,.55),floorMat=mat(0x29323a,.42,.38),panel=mat(0x131c25,.45,.7),warning=mat(0x9c4933,.25,.65),white=new T.MeshBasicMaterial({color:0xd5e9ff}),red=new T.MeshBasicMaterial({color:0xdb303b});
 function box(name,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);scene.add(o);return o}
 box('Concrete hangar floor',0,-.25,-8,24,.5,54,floorMat);
 box('Rear bulkhead',0,5,-25,24,12,.6,steel);box('Ceiling',0,10,-8,24,.5,50,dark);
 for(const side of [-1,1]){box('Hangar wall',side*11,5,-8,.6,10,50,panel);for(let i=0;i<8;i++){const z=10-i*5;box('Structural column',side*10.45,4.8,z,.85,9.6,.9,steel);box('Structural crossbeam',0,9.3,z,21,.56,.72,steel);box('Ceiling light',0,8.94,z,12,.07,.26,white);box('Wall light rail',side*10.08,3.4,z,.09,.14,3.5,white);box('Service bay',side*10.36,1.35,z-2,1.0,2.7,3,dark);box('Safety strip',side*8.1,.014,z,.18,.025,2.9,warning);}}
 for(let i=0;i<7;i++){box('Rear service door',-9+i*3,3,-24.5,2.74,6,.2,dark);box('Rear door strip',-9+i*3,5.8,-24.35,2.3,.08,.08,red);}
 const pad=new T.Mesh(new T.CylinderGeometry(4.2,4.42,.28,64),steel);pad.position.y=.14;pad.name='Kestrel landing platform';scene.add(pad);
 const top=new T.Mesh(new T.CylinderGeometry(4.02,4.02,.035,64),dark);top.position.y=.29;scene.add(top);
 const ring=new T.Mesh(new T.TorusGeometry(3.89,.035,8,96),red);ring.rotation.x=-Math.PI/2;ring.position.y=.32;scene.add(ring);
 for(let i=0;i<12;i++){let a=i*Math.PI/6;const l=box('Pad guide light',Math.cos(a)*3.9,.34,Math.sin(a)*3.9,.35,.035,.11,white);l.rotation.y=-a+Math.PI/2;}
 const shadow=document.createElement('canvas');shadow.width=shadow.height=128;const cx=shadow.getContext('2d'),g=cx.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,'rgba(0,0,0,.72)');g.addColorStop(.45,'rgba(0,0,0,.38)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,0,128,128);const sh=new T.Mesh(new T.PlaneGeometry(7.8,7.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.325;scene.add(sh);
 scene.add(new T.HemisphereLight(0xc7d9f1,0x232126,2.2));for(const [x,y,z,c,i] of [[-5,8,8,0xffffff,3.8],[6,5,-5,0xa5ceff,3.2],[-4,2,-3,0xff4242,1.35]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);}
 const r=await fetch('./assets/vehicles/kestrel159.glb');if(!r.ok)throw Error('Kestrel unavailable');const {scene:asset}=await window.parseGLB159(T,await r.arrayBuffer());if(dead)return;
 const bounds=new T.Box3().setFromObject(asset),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());const scale=6.8/Math.max(size.x,size.y,size.z);craft=new T.Group();asset.position.sub(center);craft.add(asset);craft.scale.setScalar(scale);craft.name='Exact Kestrel flight mesh';scene.add(craft);
 const baseY=.48+size.y*scale/2+.45;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function render(v){const ease=1-Math.pow(1-v,3);craft.position.set(-9*(1-ease),baseY+1.2*(1-ease),-11*(1-ease));craft.rotation.set(.10*(1-ease),.80+1.9*(1-ease),-.18*(1-ease));renderer.render(scene,camera);canvas.dataset.ready='true';canvas.dataset.environment='hangar-161';canvas.dataset.motion=v===1?'settled':'approach';}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.95?49:39;camera.updateProjectionMatrix();if(settled)render(1);}}
 observer=new ResizeObserver(resize);observer.observe(canvas);resize();const begin=()=>{if(dead)return;start=performance.now();function draw(t){if(dead)return;const v=reduced?1:Math.min(1,(t-start)/1700);if(t-last>=32||v===1){render(v);last=t;}if(v<1)frame=requestAnimationFrame(draw);else settled=true;}frame=requestAnimationFrame(draw);};
 if(document.getElementById('rl159Intro'))addEventListener('redline:intro-finished',begin,{once:true});else begin();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.dataset.failed='true';cancelAnimationFrame(frame);});
 window.REDLINE_AUTH_HANGAR161=()=>({ready:canvas.dataset.ready==='true',environment:canvas.dataset.environment,motion:canvas.dataset.motion,mesh:craft.name,geometryCount:renderer.info.memory.geometries,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,settled});
 }catch(e){canvas.dataset.failed='true';console.warn('Kestrel preview:',e.message);}})();})();