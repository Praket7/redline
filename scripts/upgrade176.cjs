'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
module.exports=function upgrade177(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 const rep=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v177 anchor '+a.slice(0,120));return s.replace(a,()=>b);};
 // Keep the original authored texture and material pipeline at every adaptive level.
 // Only rendering passes, resolution and distant foliage density may be reduced.
 let f=read('assets/frost/runtime.js');
 const field=fs.readFileSync(path.join(out,'assets/frost/glacier14-field.i8'));
 const compressed=zlib.gzipSync(field,{level:6});assert(zlib.gunzipSync(compressed).equals(field));
 fs.writeFileSync(path.join(out,'assets/frost/glacier14-field.i8.gz'),compressed);
 f=rep(f,"binary('glacier14-field.i8')","binary('glacier14-field.i8.gz').then(inflate)");
 f=rep(f,'const source=window.FROST_SHADER_SOURCE;','const source=window.FROST_SHADER_SOURCE;stats.materialMode="full";stats.texturesLoaded=tx.length;stats.textureDimensions=tx.map(t=>[t.image.width,t.image.height]);stats.textureNames=names.slice();');
 const a=f.indexOf('fragmentShader:window.REDLINE_SOFTWARE161?'),b=f.indexOf(':strip(source.fs)',a);assert(a>=0&&b>a);
 f=f.slice(0,a)+'fragmentShader:strip(source.fs)'+f.slice(b+':strip(source.fs)'.length);
 f=rep(f,'if(window.REDLINE_SOFTWARE161&&performance.now()-lastCull>180)','if(performance.now()-lastCull>150)');
 f=rep(f,"mesh.visible=eye.distanceTo(c.clone().add(mesh.position))<Math.max(380,r+480)||mesh.name==='horizon';","const dist=Math.max(0,eye.distanceTo(c.clone().add(mesh.position))-r);const detail=mesh.name.startsWith('spruce-detail:'),mid=mesh.name.startsWith('spruce-mid:');const cap=window.REDLINE_SOFTWARE161?250:370;mesh.visible=(!detail&&!mid)||dist<(detail?cap:950)+(mesh.visible?45:0);");
 f=rep(f,"uniforms.qualityLevel.value=window.REDLINE_SOFTWARE161||budget.fx==='minimal'?2:budget.fx==='reduced'?1:0;","uniforms.qualityLevel.value=window.REDLINE_SOFTWARE161||budget.fx==='minimal'?2:budget.fx==='reduced'?1:0;stats.adaptiveLevel=uniforms.qualityLevel.value;");
 new vm.Script(f);write('assets/frost/runtime.js',f);
 let s=read('assets/frost/shaders.js');
 const start=s.indexOf('if(qualityLevel==2){vec3 normal='),end=s.indexOf('worldDX=dFdx(P);',start);assert(start>=0&&end>start);
 s=s.slice(0,start)+s.slice(end);
 // Skip the shadow pass when the runtime does not produce a valid depth map.
 s=rep(s,'float shadow(vec3 p,vec3 n){','float shadow(vec3 p,vec3 n){if(qualityLevel==2)return 1.;');
 // Keep material inputs and authored color/normal/roughness processing; use
 // the existing prefiltered photographic environment for cheaper indirect light.
 s=rep(s,'vec3 R=reflect(-view,n);vec3 reflected=sky(R);','vec3 R=reflect(-view,n);vec3 reflected=qualityLevel==0?sky(R):vec3(.0);');
 s=rep(s,'reflected=mix(reflected,pre,smoothstep(.07,.70,rough)*.92);','reflected=qualityLevel==0?mix(reflected,pre,smoothstep(.07,.70,rough)*.92):pre;');
 // Do not fade the diffuse photograph to a flat base as the pixel footprint grows.
 // Normal and roughness variation still fade to prevent distant aliasing.
 s=rep(s,'base=mix(base,al*(.92+.16*rht.g),amount*colorStrength*fade);','base=mix(base,al*(.92+.16*rht.g),amount*colorStrength);');
 new vm.Script(s);write('assets/frost/shaders.js',s);
 let perf=read('performance.js');perf=rep(perf,'good>=240&&now-lastChange>=5000','good>=100&&now-lastChange>=2300');perf=rep(perf,'ratio+.06','ratio+.08');write('performance.js',perf);
 // Iron's mesh-only shader hooks must not be used by Three.SpriteMaterial:
 // the sprite vertex shader does not declare transformed or objectNormal.
 // Guard specifically the incompatible hook, not all shader compilation errors.
 let html=read('game.html');const match=html.match(/<script src="\.\/(assets\/engine163\/[a-f0-9]+\.js)"><\/script>/);assert(match);
 let engine=read(match[1]);
 const anchor='ironRuntime=await window.RL133_BUILD_IRON(THREE,S,Rn,cam,ironCollisions.add);';
 const guard="ironRuntime=await window.RL133_BUILD_IRON(THREE,S,Rn,cam,ironCollisions.add);const seen177=new Set();window.REDLINE_IRON_SHADER177={checked:0,corrected:0};S.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m?.isSpriteMaterial||seen177.has(m))continue;seen177.add(m);window.REDLINE_IRON_SHADER177.checked++;const previous=m.onBeforeCompile,cache=m.customProgramCacheKey.bind(m);m.onBeforeCompile=function(shader,renderer){const v=shader.vertexShader,f=shader.fragmentShader,u={...shader.uniforms};previous.call(this,shader,renderer);if(!v.includes('#include <begin_vertex>')&&!/\\\\bvec3\\\\s+transformed\\\\b/.test(v)&&/\\\\btransformed\\\\b/.test(shader.vertexShader)&&!shader.vertexShader.includes('#include <begin_vertex>')&&!/\\\\bvec3\\\\s+transformed\\\\b/.test(shader.vertexShader)){shader.vertexShader=v;shader.fragmentShader=f;shader.uniforms=u;window.REDLINE_IRON_SHADER177.corrected++;}};m.customProgramCacheKey=()=>cache()+'|sprite-safe177';m.needsUpdate=true;}});";
 // Use regular expressions as emitted JS rather than double-escaped string patterns.
 engine=rep(engine,anchor,guard.replaceAll('\\\\b','\\b').replaceAll('\\\\s','\\s'));
 new vm.Script(engine);
 const name='assets/engine163/'+crypto.createHash('sha256').update(engine).digest('hex').slice(0,24)+'.js';write(name,engine);if(name!==match[1])fs.unlinkSync(path.join(out,match[1]));write('game.html',html.replace(match[1],name));
 // Keep race CSS byte-for-byte from v175 (no v176 HUD overrides).
 console.log('V177_FULL_MATERIAL_AND_NATIVE_HUD_PASS');
};