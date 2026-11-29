'use strict';
/* v161: independently versioned presentation, boot and Frost transport changes. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function upgrade161(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 function rep(s,a,b,n=1){assert.equal(s.split(a).length-1,n,'v161 anchor '+a.slice(0,95));return s.split(a).join(b);}
 let h=read('game.html');
 const edit=(a,b,n=1)=>h=rep(h,a,b,n);
 // No unverified/expired session may start the expensive world build.
 edit("window.REDLINE_BOOT_PHASE='world-building';await v115Paint();if(IRON)", "window.REDLINE_BOOT_PHASE='session-check';const verified=await window.REDLINE_SESSION159.ready;if(!verified.authenticated&&!verified.guest){location.replace('./'+location.search);return;}window.REDLINE_BOOT_PHASE='world-building';await v115Paint();if(IRON)");
 edit("if(s.status==='signedout'&&window.rl159ReadyPending)","if(s.status==='signedout'&&window.redlineUI?.ready)");
 // Keep the boot curtain in exclusive control until mandatory world geometry and collision are ready.
 edit("if(window.REDLINE_SHOWROOM_READY || window.REDLINE_UI_STATUS?.().ready){","if(window.REDLINE_BOOT_PHASE==='world-building'||window.REDLINE_BOOT_PHASE==='session-check')return;if(window.REDLINE_SHOWROOM_READY || window.REDLINE_UI_STATUS?.().ready){");
 edit('aria-label="Loading the REDLINE 3D hangar"','aria-label="Preparing selected world and flight systems"');
 edit('<div class="rl-boot-sub">Preparing flight systems</div>','<div class="rl-boot-sub">Preparing flight systems</div><p id="rl161BootProgress" aria-live="polite">Checking account and selected world…</p><a class="rl161Cancel" href="./" onclick="sessionStorage.removeItem(\'redline_v27_launch_after_world_swap\');sessionStorage.removeItem(\'redline_s4_pending\');sessionStorage.setItem(\'redline159.internal\',\'1\')">Cancel and return</a>');
 edit("window.REDLINE_BOOT_PHASE='game-ready';","window.REDLINE_BOOT_PHASE='game-ready';document.getElementById('rlBootCurtain')?.classList.add('rl-boot-done');");
 edit("console.error('REDLINE canyon initialization failed',err);reportRedlineError(err);return;","console.error('REDLINE canyon initialization failed',err);const p=document.getElementById('rl161BootProgress');if(p){p.textContent='Unable to prepare circuit: '+String(err.message||err);const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>location.reload();p.after(retry);}else reportRedlineError(err);return;");
 // The selector and the actual showroom mesh share the same current ID. Never show old craft under a new label.
 const a=h.indexOf('  function selectShowroomAirframe(){'),b=h.indexOf('  function showroomSelectionArrival(',a);
 assert(a>=0&&b>a);
 h=h.slice(0,a)+
 "  function selectShowroomAirframe(){const desired=window.redlineUI?.config.model||'kestrel',choices=rl46ModelChoices(),chosen=choices[desired];const stage=document.querySelector('.v111-live-stage');let status=stage?.querySelector('#rl161HangarStatus');if(stage&&!status){status=document.createElement('div');status.id='rl161HangarStatus';status.setAttribute('role','status');stage.append(status);}if(!chosen){showroomSelectionInitialized=false;showroomOnly(null);if(status){status.hidden=false;status.textContent='Loading selected aircraft…';}return;}if(status)status.hidden=true;if(showroomExit)return;if(desired===visibleAirframe&&showroomSelectionInitialized&&!showroomSwitch)return;if(showroomSwitch){showroomSwitch.from.scale.copy(showroomSwitch.fromScale);if(showroomSwitch.incoming)showroomSwitch.incoming.scale.copy(showroomSwitch.inScale);showroomSwitch=null;}model=chosen;visibleAirframe=desired;showroomSelectionInitialized=true;model.position.set(5,showroomHomeY(model),4);model.rotation.set(0,displayYaw,0);showroomOnly(model);elapsed=8;window.REDLINE_HANGAR_QA.currentAirframe=desired;window.REDLINE_HANGAR_QA.modelLocalBounds=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()).toArray();}\n"+h.slice(b);
 edit("if(!showroomSelectionInitialized)showroomOnly(null);","if(!showroomSelectionInitialized)showroomOnly(null);");
 edit("const order=['spirit','copper','kestrel','blade','delorean'];","const order=[config.model,...['kestrel','blade','copper','spirit','delorean'].filter(x=>x!==config.model)];");
 edit("if(moving&&idle++<120){schedule();return;}idle=0;","if(moving&&idle++<3){schedule();return;}idle=0;");
 edit("if(Number.isFinite(v115LastRender)){const delta=now-v115LastRender;if(delta>0&&delta<250)","if(Number.isFinite(v115LastRender)){const delta=now-v115LastRender;if(delta>0)");
 edit("if(REDLINE_MOBILE||v114MirrorError||now-v114MirrorFrame<1000/(v115FrameAverage>27?4:6))return;","if(REDLINE_MOBILE||window.REDLINE_SOFTWARE161||v115MirrorError||now-v114MirrorFrame<1000/(v115FrameAverage>27?2:4))return;");
 edit("renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;","renderer.shadowMap.enabled=!window.REDLINE_SOFTWARE161;renderer.shadowMap.autoUpdate=false;");
 edit("if((menuScreen==='solo'||!window.r157HomePainted)&&n-lastMenuFrame152>=32)","if((menuScreen==='solo'||!window.r157HomePainted)&&n-lastMenuFrame152>=(window.REDLINE_SOFTWARE161?100:48))");
 edit("window.addEventListener('redline-spirit-loaded',()=>REDLINE_SHOWROOM.update(.016));","window.addEventListener('redline-spirit-loaded',()=>REDLINE_SHOWROOM.update(.016));window.addEventListener('redline-delorean-loaded',()=>REDLINE_SHOWROOM.update(.016));");
 // Identify actual software GPU; don't pretend its performance reflects hardware.
 edit("const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera","window.REDLINE_SOFTWARE161=(()=>{try{const g=Rn.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info');return !!ext&&/swiftshader|llvmpipe|software rasterizer/i.test(g.getParameter(ext.UNMASKED_RENDERER_WEBGL));}catch{return false;}})();\nconst S=new THREE.Scene(),cam=new THREE.PerspectiveCamera");
 edit("quality.value=qualityTier;\nRn.setPixelRatio","if(window.REDLINE_SOFTWARE161){qualityTier='performance';maxRenderDpr=.50;}quality.value=qualityTier;\nRn.setPixelRatio");
 edit("const cap=Math.min(devicePixelRatio,qualityTier==='ultra'?1.15:qualityTier==='performance'?.68:.88);","const cap=Math.min(devicePixelRatio,window.REDLINE_SOFTWARE161?.50:qualityTier==='ultra'?1.15:qualityTier==='performance'?.68:.88);");
 // Only update a costly river refraction target on its own cadence. Keep previous texture and disable on budget downgrade.
 edit("let reuseUltraShadows=false;","let reuseUltraShadows=false;");
 edit("const scale=Rn.getPixelRatio();\n  const w=Math.max(16,Math.round(innerWidth*scale*.62)),","const scale=Rn.getPixelRatio();\n  const w=Math.max(16,Math.round(innerWidth*scale*.50)),");
 edit("h=Math.max(16,Math.round(innerHeight*scale*.62));","h=Math.max(16,Math.round(innerHeight*scale*.50));");
 edit("window.REDLINE_RELEASE='v160-speed-performance-candidate';","window.REDLINE_RELEASE='v161-hangar-streaming-candidate';",2);
 edit('window.REDLINE_UI_RELEASE="v160-speed-performance-candidate";','window.REDLINE_UI_RELEASE="v161-hangar-streaming-candidate";');
 write('game.html',h);
 // Frost: decode exact source packs off-thread and bound prefetch to one next pack.
 let f=read('assets/frost/runtime.js');
 const workerCode="const worker=new Worker(BASE+'mesh161-worker.js');let seq=0,pending=null;worker.onmessage=({data})=>{if(!pending||pending.id!==data.id)return;const p=pending;pending=null;data.ok?p.resolve(data):p.reject(Error(data.error));};worker.onerror=e=>{if(pending){const p=pending;pending=null;p.reject(Error(e.message||'Frost worker failed'));}};const work=(message,transfer=[])=>new Promise((resolve,reject)=>{const id=++seq;pending={id,resolve,reject};worker.postMessage({...message,id},transfer);});const close=()=>{worker.terminate();};window.addEventListener('pagehide',close,{once:true});";
 f=rep(f,"const cabins=[];let rendered=0;","const cabins=[];let rendered=0;"+workerCode+"stats.worker=true;stats.total=manifest.meshes.length;stats.packs=manifest.packs.length;stats.phase='mesh decoding';");
 const start=f.indexOf("for(let p=0;p<manifest.packs.length;p++){"),end=f.indexOf("if(partitioned){stats.partitionedTriangles",start);
 assert(start>=0&&end>start);
 f=f.slice(0,start)+"let nextPack=binary(manifest.packs[0]);try{for(let p=0;p<manifest.packs.length;p++){const pack=await nextPack;if(p+1<manifest.packs.length)nextPack=binary(manifest.packs[p+1]);await work({kind:'pack',bytes:pack},[pack]);for(const item of manifest.meshes.filter(m=>m.pack===p)){const cabin=exported.liftCabins.find(x=>x.name===item.name.split('~')[0]);const decoded=await work({kind:'mesh',item,partition:!cabin&&!!window.REDLINE_SPATIAL156?.eligible(item)}),partitioned=decoded.partitioned,pieces=decoded.pieces;"+f.slice(end);
 f=rep(f,"notify();await new Promise(r=>setTimeout(r,0));}\nconst c=makeCollider(T)","notify();await new Promise(r=>setTimeout(r,0));}}finally{close();window.removeEventListener('pagehide',close);}\nconst c=makeCollider(T)");
 f=rep(f,"if(el)el.setAttribute('aria-label',\u0060Loading Frost Vein \u0024{stats.loaded}/\u0024{manifest.meshes.length}\u0060);","if(el)el.setAttribute('aria-label','Loading Frost Vein '+stats.loaded+'/'+manifest.meshes.length);const p=document.getElementById('rl161BootProgress');if(p)p.textContent='Frost Vein · '+stats.loaded+' / '+manifest.meshes.length+' meshes decoded';");
 f=rep(f,"const size=Math.min(2048,renderer.capabilities.maxTextureSize);","const size=Math.min(window.REDLINE_SOFTWARE161?512:1536,renderer.capabilities.maxTextureSize);");
 f=rep(f,"uniforms={eye:","uniforms={qualityLevel:{value:window.REDLINE_SOFTWARE161?2:0},eye:");
 f=rep(f,"const budget=window.REDLINE_QUALITY_BUDGET?.()||{shadowMs:50,reflections:true};if(lastShadowTime","const budget=window.REDLINE_QUALITY_BUDGET?.()||{shadowMs:50,reflections:true};uniforms.qualityLevel.value=window.REDLINE_SOFTWARE161||budget.fx==='minimal'?2:budget.fx==='reduced'?1:0;if(uniforms.qualityLevel.value<2&&(lastShadowTime");
 f=rep(f,"Math.max(.22,budget.shadowMs/1000))){","Math.max(.32,budget.shadowMs/1000)))){");
 f=rep(f,"stats.ready=true;window.REDLINE_FROST_METRICS","stats.ready=true;stats.phase='ready';window.REDLINE_FROST_METRICS");
 write('assets/frost/runtime.js',f);
 fs.copyFileSync(path.join(__dirname,'frost161-worker.js'),path.join(out,'assets/frost/mesh161-worker.js'));
 let shaders=read('assets/frost/shaders.js');
 shaders=rep(shaders,"uniform vec3 eye;uniform mat4 lightVP;","uniform int qualityLevel;uniform vec3 eye;uniform mat4 lightVP;");
 const fast="if(qualityLevel==2){vec3 normal=normalize(N);if(!gl_FrontFacing)normal=-normal;vec3 base=max(C,vec3(.025));if(M==21){vec4 leaf=texture(foliageTex,C.xy);if(leaf.a<.38)discard;base=pow(leaf.rgb,vec3(2.2))*C.z;}else if(M==0){base=mix(vec3(.075,.09,.11),vec3(.78,.86,.94),smoothstep(.30,.78,abs(normal.y)));}else if(M==1||M==22||M==24||M==25){float layer=.5+.5*sin(P.y*.72+P.x*.12-P.z*.08);base=mix(vec3(.025,.075,.13),vec3(.20,.43,.58),layer*.55+.20);}float lit=.45+.55*max(dot(normal,sun),0.);float fog=1.-exp(-length(P-eye)*.00036);vec3 color=mix(base*lit,vec3(.38,.48,.60),fog);outColor=vec4(ton(color),M==34?.28:M==23?.48:1.);return;}";
 shaders=rep(shaders,"void main(){if(mirrorMode==1&&P.y<mirrorY+.025)discard;","void main(){if(mirrorMode==1&&P.y<mirrorY+.025)discard;"+fast);
 write('assets/frost/shaders.js',shaders);
 let css=read('shell159.css');css+="\n.hero{background:#111821}.hero canvas{inset:0;width:100%;height:100%;mask-image:none}.hero:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#101216 0%,#101216dc 9%,transparent 43%),linear-gradient(90deg,#080b1040,transparent 50%)}.hero .copy,.hero .brand{z-index:3}.copy{bottom:36px}.copy h1{font-size:clamp(38px,4.7vw,72px)}.career-progress{padding:18px 0;border-block:1px solid #363c44}.career-kicker{font-size:12px;color:#ff7881;letter-spacing:.08em}.career-progress h3{font-size:22px;margin:8px 0}.career-progress progress{width:100%;height:9px;accent-color:#e8303e}.career-progress p{margin:8px 0}.career-progress summary{cursor:pointer;color:#eee}.milestones{padding-left:24px;color:#aeb4bd;font-size:13px}.milestones [aria-current]{color:#fff;font-weight:bold}@media(max-width:700px){.hero{min-height:350px}.hero canvas{top:0;height:100%}.copy{bottom:14px}.copy h1{font-size:32px}}\n";
 write('shell159.css',css);
 let race=read('flight158.css');race+="\n#rl161BootProgress{font:500 13px/1.5 system-ui;color:#b6bdc8;margin:16px 0}.rl161Cancel{font:600 13px system-ui;color:#fff;text-decoration:underline;display:inline-block;margin:12px}#rl161HangarStatus{position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);padding:8px;color:#fff;text-shadow:0 2px 8px black;z-index:10;text-align:center}#rl45ModelTrack img:not([src]){visibility:hidden}html body.rl-play.rl-play #navPointer{background:none!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important;text-shadow:0 2px 5px #000,0 0 8px #000!important}\n";
 write('flight158.css',race);
 for(const p of ['assets/frost/runtime.js','assets/frost/shaders.js','assets/frost/mesh161-worker.js','intro159.js','kestrel159.js','shell159.js','session159.js'])new vm.Script(read(p),{filename:p});
 for(const [i,m] of [...h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries())if(!m[1].includes('src=')&&!m[1].includes('application/json')&&!m[1].includes('type="module"')&&m[2].trim())new vm.Script(m[2],{filename:'v161-inline-'+i});
 console.log('V161_PRESENTATION_AND_WORKER_BUILD_PASS');
};