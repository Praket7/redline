'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 function rep(s,a,b,n=1){assert.equal(s.split(a).length-1,n,'v162 anchor '+a.slice(0,100));return s.split(a).join(b)}
 let h=read('game.html');const edit=(a,b,n=1)=>h=rep(h,a,b,n);
 // Extract exact already-authored Blade binary for the independent hangar.
 const decStart=h.indexOf('/* V124: lossless binary transport'),decEnd=h.indexOf('})(globalThis);',decStart);assert(decStart>=0&&decEnd>decStart);
 const decoder=h.slice(decStart,decEnd+'})(globalThis);'.length);const ctx={};vm.runInNewContext(decoder,ctx);write('asset162.js',decoder);
 const blade=h.match(/const REDLINE_BLADE_B64=("[^"]+");/);assert(blade);
 let bytes=Buffer.from(ctx.REDLINE_V124_ASSETS.decode(JSON.parse(blade[1])));if(bytes.readUInt16LE(0)===0x8b1f)bytes=require('node:zlib').gunzipSync(bytes);
 assert.equal(bytes.readUInt32LE(0),0x46546c67);assert.equal(bytes.readUInt32LE(8),bytes.length);fs.writeFileSync(path.join(out,'assets/vehicles/blade162.glb'),bytes);
 // Avoid expensive whole-scene warmup on the software path; the first race frames still use the real renderer.
 edit("if(typeof Rn.compileAsync==='function'&&Rn.extensions?.has('KHR_parallel_shader_compile'))","if(!window.REDLINE_SOFTWARE161&&!FROST&&typeof Rn.compileAsync==='function'&&Rn.extensions?.has('KHR_parallel_shader_compile'))");
 // Countdown is wall-clock presentation, not a 60 Hz physics integrator. Reset on each new count.
 edit("cd=onlineCountdown!==null?Math.max(0,onlineCountdown):cd-dt;","cd=onlineCountdown!==null?Math.max(0,onlineCountdown):Math.max(0,(window.REDLINE_COUNT162.until-performance.now())/1000);");
 edit("let v115MenuScreen=null;","window.REDLINE_COUNT162={until:0,active:false};let v115MenuScreen=null;");
 edit("const stepResult=redlineSimulateFrame(rawDt);","if(mode==='count'&&!window.REDLINE_COUNT162.active){window.REDLINE_COUNT162.active=true;window.REDLINE_COUNT162.until=performance.now()+Math.max(0,cd)*1000;}else if(mode!=='count'){window.REDLINE_COUNT162.active=false;}const stepResult=redlineSimulateFrame(rawDt);");
 // Explicitly distinguish map-ready from first visible gameplay; no duplicated boot curtain.
 edit("window.REDLINE_BOOT_PHASE='game-ready';document.getElementById('rlBootCurtain')?.classList.add('rl-boot-done');","window.REDLINE_BOOT_PHASE='game-ready';document.getElementById('rlBootCurtain')?.classList.add('rl-boot-done');document.body.dataset.rl162Boot='ready';");
 edit("current=screen;window.REDLINE_METRICS159","current=screen;document.body.dataset.rl162Screen=screen;window.REDLINE_METRICS159");
 // Canonical actual FPV transitions, including initial persisted camera mode.
 edit("const id=live?redlineActiveAirframe():null;","const id=live?redlineActiveAirframe():null;document.body.classList.toggle('rl-cockpit',!!live);document.body.dataset.rl162Fpv=id||'';");
 edit("deloreanGameRig.updateInstruments(Math.abs(st.spd),redlineRiverAltitude(st.p.y),performance.now());","deloreanGameRig.updateInstruments(Math.abs(st.spd),redlineRiverAltitude(st.p.y),performance.now(),st.boost);");
 edit("resolution:192,hz:15,maxFeedsPerFrame:1,far:350","resolution:window.REDLINE_SOFTWARE161?96:192,hz:10,maxFeedsPerFrame:1,far:FROST?10000:1800");
 edit("deloreanMirrors.update({now:lastMirror152,firstPerson:true})","deloreanMirrors.update({now:lastMirror152,firstPerson:true})");
 edit("window.REDLINE_DELOREAN_STATUS=()=>","window.REDLINE_FPVDIAGNOSTICS162=()=>({model:redlineActiveAirframe(),view:redlineUI.config.view,screen:redlineUI.current,classes:[...document.body.classList],generic:REDLINE_COCKPIT3D.group.visible,telemetry:window.REDLINE_SIM_STATE?.()?.craft||null});window.REDLINE_DELOREAN_STATUS=()=>");
 // Root flight-deck hangar handles the full selection without a world boot.
 edit("function go(target){if(current==='race'","function go(target){if(target==='solo'&&!REDLINE_ONLINE.isRacing&&current!=='race'){sessionStorage.setItem('redline159.internal','1');location.assign('./?tab=hangar');return;}if(current==='race'");
 // Keep the existing engine hangar for legacy direct targets and race transition compatibility.
 edit("window.REDLINE_RELEASE='v161-hangar-streaming-candidate';","window.REDLINE_RELEASE='v162-streamlined-candidate';",2);
 edit('window.REDLINE_UI_RELEASE="v161-hangar-streaming-candidate";','window.REDLINE_UI_RELEASE="v162-streamlined-candidate";');
 // Lossless extraction of original packed cockpit art, route thumbnails and materials.
 const crypto=require('node:crypto'),initialSize=Buffer.byteLength(h);let extracted=0;
 fs.mkdirSync(path.join(out,'assets/ui162'),{recursive:true});
 h=h.replace(/REDLINE_V124_ASSETS\.image\(("(?:image\/webp|image\/jpeg)"),("[^"\n]+")\)/g,(_all,mime,encoded)=>{
  const b=Buffer.from(ctx.REDLINE_V124_ASSETS.decode(JSON.parse(encoded))),type=JSON.parse(mime);
  assert(type==='image/webp'?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP':b[0]===255&&b[1]===216,'Invalid original packed image');
  const file=crypto.createHash('sha256').update(b).digest('hex').slice(0,24)+(type==='image/webp'?'.webp':'.jpg');
  fs.writeFileSync(path.join(out,'assets/ui162',file),b);extracted++;return JSON.stringify('./assets/ui162/'+file);
 });
 assert.equal(extracted,18,'Packed cockpit/menu/terrain image coverage');
 // Use the very same binary GLBs in both the standalone hangar and race engine.
 h=h.replace(/const GLB_B64="[^"]+";/,'');assert(!h.includes('const GLB_B64='));
 edit("let GLB_AB=null;function v124KestrelBuffer(){return GLB_AB||(GLB_AB=REDLINE_V124_ASSETS.decode(GLB_B64).buffer);}","let GLB_AB=null;function v124KestrelBuffer(){if(!GLB_AB)GLB_AB=fetch('./assets/vehicles/kestrel159.glb').then(r=>{if(!r.ok)throw Error('Kestrel GLB HTTP '+r.status);return r.arrayBuffer();}).catch(e=>{GLB_AB=null;throw e;});return GLB_AB;}");
 h=h.replace(/const REDLINE_BLADE_B64="[^"]+";/,'');assert(!h.includes('const REDLINE_BLADE_B64='));
 edit(" REDLINE_BLADE_AB=REDLINE_V124_ASSETS.decode(REDLINE_BLADE_B64).buffer;return REDLINE_BLADE_AB;"," REDLINE_BLADE_AB=fetch('./assets/vehicles/blade162.glb').then(r=>{if(!r.ok)throw Error('Blade GLB HTTP '+r.status);return r.arrayBuffer();}).catch(e=>{REDLINE_BLADE_AB=null;throw e;});return REDLINE_BLADE_AB;");
 edit("let buffer = url;","let buffer = await url;");
 edit(" parseGLB(THREE,v124KestrelBuffer()).then(KM=>"," window.REDLINE_KESTREL_PROMISE162=parseGLB(THREE,v124KestrelBuffer()).then(KM=>");
 edit("const model=config.model;\n   if(model==='blade'","const model=config.model;\n   if(model==='kestrel'){await window.REDLINE_KESTREL_PROMISE162;if(!kestrelGameArt)throw Error('Kestrel model unavailable');}\n   if(model==='blade'");
 // Iron and Frost do not use the canyon PBR textures.
 edit("for(const k of Object.keys(REDLINE_PBR_DATA)){","for(const k of (IRON?[]:Object.keys(REDLINE_PBR_DATA))){");
 // Single blocking loading surface, including manual race preparation.
 edit("current=screen;document.body.dataset.rl162Screen=screen;","current=screen;document.body.dataset.rl162Screen=screen;if(screen==='loading'){const progress=document.getElementById('rl161BootProgress');if(progress)progress.textContent='Preparing selected race and aircraft…';}");
 const after=Buffer.byteLength(h);assert(after<initialSize*.5,'Expected major reduction in HTML parse payload');console.log('V162_ASSET_SPLIT_PASS',JSON.stringify({extracted,originalHTML:initialSize,newHTML:after,bytesRemoved:initialSize-after}));
 write('game.html',h);
 // Mirrors: only publish a live texture after its first completed render; update each feed round-robin.
 let m=read('delorean_mirrors.js');
 m=rep(m,"const f={key,camera,target,material,last:-Infinity,frames:0};feeds.push(f);bind(f);","const f={key,camera,target,material,last:-Infinity,frames:0,bound:false};feeds.push(f);");
 m=rep(m,"const hide=new Map([...hiddenMeshes,...exclude].map(o=>[o,o.visible]));","const hide=new Map([vehicle,...hiddenMeshes,...exclude].map(o=>[o,o.visible]));");
 m=rep(m,"renderer.render(scene,f.camera);f.last=now;f.frames++;","renderer.render(scene,f.camera);if(!f.bound){bind(f);f.bound=true;}f.last=now;f.frames++;");
 m=rep(m,"renderer.setViewport(prev.viewport);renderer.setScissor(prev.scissor);renderer.setScissorTest(prev.scissorTest);renderer.setRenderTarget(prev.target,prev.face,prev.mip);","renderer.setRenderTarget(prev.target,prev.face,prev.mip);renderer.setViewport(prev.viewport);renderer.setScissor(prev.scissor);renderer.setScissorTest(prev.scissorTest);");
 m=rep(m,"else for(const f of feeds){bind(f);f.last=-Infinity;}","else for(const f of feeds){f.bound=false;f.last=-Infinity;}");
 m=rep(m,"height:f.target.height,frames:f.frames","height:f.target.height,frames:f.frames,bound:f.bound,worldDirection:f.camera.getWorldDirection(new THREE.Vector3()).toArray()");
 write('delorean_mirrors.js',m);
 // Preserve the model-native dashboard and add the missing boost data.
 let d=read('delorean_runtime.js');
 d=rep(d,"function updateInstruments(speed,altitude,now=performance.now())","function updateInstruments(speed,altitude,now=performance.now(),boost=100)");
 d=rep(d,"key=sp+'/'+al","bp=Math.round(clamp(boost,0,100)),key=sp+'/'+al+'/'+bp");
 d=rep(d,"g.moveTo(385,16);g.lineTo(385,204);","g.moveTo(256,16);g.lineTo(256,204);g.moveTo(512,16);g.lineTo(512,204);");
 d=rep(d,"g.fillText('SPEED U/S',192,45);g.fillText('ALT M',576,45);","g.fillText('SPEED U/S',128,45);g.fillText('ALT M',384,45);g.fillText('BOOST %',640,45);");
 d=rep(d,"g.font='bold 102px monospace';g.fillStyle='#ff5345';g.fillText(String(sp),192,162);g.fillStyle='#ffbc61';g.fillText(String(al),576,162);","g.font='bold 74px monospace';g.fillStyle='#ff5345';g.fillText(String(sp),128,150);g.fillStyle='#ffbc61';g.fillText(String(al),384,150);g.fillStyle='#8ee6ff';g.fillText(String(bp),640,150);g.fillRect(530,178,220*bp/100,10);");
 write('delorean_runtime.js',d);
 // A distinct lightweight shader compiles only for software rendering, not a huge branch within the original program.
 let f=read('assets/frost/runtime.js');
 const fastFS='precision highp float;precision highp int;in vec3 P;in vec3 N;in vec3 C;flat in int M;uniform vec3 eye;uniform sampler2D foliageTex;out vec4 outColor;void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 base=max(C,vec3(.025));if(M==21){vec4 leaf=texture(foliageTex,C.xy);if(leaf.a<.38)discard;base=pow(leaf.rgb,vec3(2.2))*C.z;}else if(M==0){base=mix(vec3(.08,.12,.15),vec3(.78,.86,.94),smoothstep(.30,.78,abs(n.y)));}else if(M==1||M==22||M==24||M==25){float layer=.5+.5*sin(P.y*.72+P.x*.12-P.z*.08);base=mix(vec3(.025,.075,.13),vec3(.20,.43,.58),layer*.55+.20);}float lit=.48+.52*max(dot(n,normalize(vec3(.82,.23,-.53))),0.);float fog=1.-exp(-length(P-eye)*.00036);vec3 color=mix(base*lit,vec3(.38,.48,.60),fog);outColor=vec4(pow(max(color,vec3(0.)),vec3(.4545)),M==34?.28:M==23?.48:1.);}';
 const fastSky='precision highp float;in vec2 uv;out vec4 outColor;void main(){float y=clamp(uv.y*.5+.5,0.,1.);outColor=vec4(mix(vec3(.77,.84,.92),vec3(.23,.40,.66),y),1.);}';
 f=rep(f,"fragmentShader:strip(source.fs),side:T.DoubleSide","fragmentShader:window.REDLINE_SOFTWARE161?"+JSON.stringify(fastFS)+":strip(source.fs),side:T.DoubleSide");
 f=rep(f,"fragmentShader:strip(source.skyFS).replace('uniform float aspect;','uniform float aspect;uniform float tanHalfFov;').replaceAll('*.65','*tanHalfFov')","fragmentShader:window.REDLINE_SOFTWARE161?"+JSON.stringify(fastSky)+":strip(source.skyFS).replace('uniform float aspect;','uniform float aspect;uniform float tanHalfFov;').replaceAll('*.65','*tanHalfFov')");
 f=rep(f,"if((pad||lake)&&local.y>plane+.1&&budget.reflections)","if(!window.REDLINE_SOFTWARE161&&(pad||lake)&&local.y>plane+.1&&budget.reflections)");
 // Use precise geometry for all physics; render culling only on the software fallback.
 f=rep(f,"root.add(mesh);let shadow=null;","mesh.userData.frostCenter=geom.boundingSphere.center.clone();mesh.userData.frostRadius=geom.boundingSphere.radius;root.add(mesh);let shadow=null;");
 f=rep(f,"let time=0,lastShadow=","let lastCull=-Infinity;let time=0,lastShadow=");
 f=rep(f,"function update(cam,dt){time+=","function update(cam,dt){if(window.REDLINE_SOFTWARE161&&performance.now()-lastCull>180){lastCull=performance.now();const eye=cam.position.clone().divideScalar(SCALE);let visible=0;for(const mesh of root.children){const c=mesh.userData.frostCenter,r=mesh.userData.frostRadius;if(!c)continue;mesh.visible=eye.distanceTo(c.clone().add(mesh.position))<Math.max(380,r+480)||mesh.name==='horizon';if(mesh.visible)visible++;}stats.visibleMeshes=visible;}time+=");
 write('assets/frost/runtime.js',f);
 // Source-specific native cockpit instruments must win over the external analog chase gauge.
 let css=read('flight158.css');css+="\nhtml body.rl-play.rl-cockpit[data-rl162-fpv]:not([data-rl162-fpv=\"\"]) #rlSpeedBox#rlSpeedBox#rlSpeedBox#rlSpeedBox,html body.rl-play.rl-cockpit[data-rl162-fpv]:not([data-rl162-fpv=\"\"]) :is(#rl68Telemetry,#rl61CockpitReadout,#rlFpTelemetry){display:none!important}body[data-rl162-boot=ready] #rlBootCurtain{display:none!important}body:not([data-rl162-screen=loading]) .v111-load-mark{display:none!important}html body[data-rl162-screen=loading] #rlBootCurtain{display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;z-index:2147483000!important}html body[data-rl162-screen=loading] #rlScreens{visibility:hidden!important}html body.rl-play #rl153HUD#rl153HUD{background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;text-shadow:0 2px 4px #000,0 0 8px #000!important;top:20%!important}html body.rl-play #rl153HUD#rl153HUD::before,html body.rl-play #rl153HUD#rl153HUD::after{display:none!important;content:none!important}\n";write('flight158.css',css);
 for(const [i,m] of [...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries())if(!m[1].includes('src=')&&!m[1].includes('application/json')&&!m[1].includes('type="module"')&&m[2].trim())new vm.Script(m[2],{filename:'v162-inline-'+i});
 for(const p of ['delorean_runtime.js','delorean_mirrors.js','assets/frost/runtime.js','asset162.js'])new vm.Script(read(p),{filename:p});
 console.log('V162_RUNTIME_BUILD_PASS');
};