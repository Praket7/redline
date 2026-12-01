'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function(out){
const f=path.join(out,'assets/frost'),runtime=path.join(f,'runtime.js'),shader=path.join(f,'shaders.js');let s=fs.readFileSync(runtime,'utf8');
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v182 '+a.slice(0,100));s=s.replace(a,()=>b);};
rep("['atlas-diff','atlas-nor_gl','atlas-rough'][i]","['atlas-diff','atlas-nor_gl','atlas-rough-etc1s'][i]");
rep("const mod=await import('./ktx181/jsm/loaders/KTX2Loader.js');","globalThis.REDLINE_KTX_THREE=T;const mod=await import('./ktx181/jsm/loaders/KTX2Loader.js');");
rep("const level=uniforms.qualityLevel.value,near=level===2?105:level===1?155:215,prefetch=near+190,retain=near+350,maxResident=level===2?6:9;","const level=force?2:uniforms.qualityLevel.value,near=level===2?75:level===1?125:175,prefetch=near+65,retain=near+310,maxResident=navigator.maxTouchPoints>0&&innerWidth<960?4:6;");
rep("if(st.high&&!st.high.visible&&(d>retain||resident>maxResident))","if(st.high&&!st.high.visible&&d>retain)");
rep("for(const {st,d} of states){if(activeLoads>=2||resident+activeLoads>=maxResident)break;if(d>prefetch)break;if(!st.high&&!st.loading&&now>=st.retryAt)streamTile(st);}","for(const {st,d} of states){if(activeLoads>=(level===2?1:2))break;if(d>prefetch)break;if(st.high||st.loading||now<st.retryAt)continue;if(resident+activeLoads>=maxResident){const victim=states.slice().reverse().find(x=>x.st.high&&!x.st.high.visible&&x.d>d+125);if(!victim)break;root.remove(victim.st.high);victim.st.high.geometry.dispose();victim.st.high=null;victim.st.retryAt=now+4000;resident--;stats.streamEvictions++;}streamTile(st);}");
rep("stats.streamResident=resident;stats.streamActive=active;","stats.streamResident=resident;stats.streamActive=active;");
rep("const old=renderer.getRenderTarget();try{renderer.setRenderTarget(reflectTarget);renderer.clear();renderer.render(reflectionScene,mirrorCam);}finally{renderer.setRenderTarget(old);uniforms.mirrorMode.value=0;}uniforms.mirrorTex.value=reflectTarget.texture;","const old=renderer.getRenderTarget();uniforms.mirrorTex.value=tx[3];mat.uniformsNeedUpdate=true;try{renderer.setRenderTarget(reflectTarget);renderer.clear();renderer.render(reflectionScene,mirrorCam);}finally{renderer.setRenderTarget(old);uniforms.mirrorMode.value=0;uniforms.mirrorTex.value=reflectTarget.texture;mat.uniformsNeedUpdate=true;}");
new vm.Script(s);fs.writeFileSync(runtime,s);
const k=path.join(f,'ktx181');const rough=fs.readFileSync(path.join(k,'atlas-rough-etc1s.ktx2'));assert.equal(rough.subarray(0,12).toString('hex'),'ab4b5458203230bb0d0a1a0a');assert(rough.readUInt32LE(20)===4096&&rough.readUInt32LE(24)===4096&&rough.readUInt32LE(40)===13);fs.rmSync(path.join(k,'atlas-rough.ktx2'));
const loader=path.join(k,'jsm/loaders/KTX2Loader.js'),colors=path.join(k,'jsm/math/ColorSpaces.js');const names=new Set();
for(const p of [loader,colors]){let t=fs.readFileSync(p,'utf8');const m=t.match(/import\s*\{([^}]+)\}\s*from\s*'\.\.\/\.\.\/build\/three\.module\.js'/);assert(m);for(const n of m[1].split(',').map(x=>x.trim()).filter(Boolean)){assert(/^[A-Za-z0-9_]+$/.test(n));names.add(n);} }
fs.writeFileSync(path.join(k,'build/three.module.js'),"const T=globalThis.REDLINE_KTX_THREE;if(!T)throw Error('REDLINE renderer not initialized');\n"+[...names].map(n=>'export const '+n+'=T.'+n+';').join('\n'));fs.rmSync(path.join(k,'build/three.core.js'));
// Keep photo material sampling active at every tier. Only distant procedural noise and irrelevant road masks are reduced.
s=fs.readFileSync(shader,'utf8');
rep("uniform int useScans;float hash","uniform int useScans;uniform int qualityLevel;int proceduralTier=0;float hash");
rep("flat in int M;uniform int qualityLevel;","flat in int M;");
rep("float fb(vec3 p){return no(p)*.52+no(p*2.03)*.26+no(p*4.13)*.13+no(p*8.19)*.065;}","float fb(vec3 p){float a=no(p)*.52+no(p*2.03)*.26;if(proceduralTier==2)return a+.0975;a+=no(p*4.13)*.13;if(proceduralTier==1)return a+.0325;return a+no(p*8.19)*.065;}");
rep("float d=length(P-eye),detail=fb(P*.11),micro=no(P*4.2),coarse=fb(P*.018);","float d=length(P-eye);proceduralTier=qualityLevel==2&&d>100.?2:qualityLevel>=1&&d>240.?1:0;float detail=M==21?.5:fb(P*.11),micro=M==21?.5:no(P*4.2),coarse=M==21?.5:fb(P*.018);");
rep("float roadDistance(vec2 p){float r=10000.;","float roadDistance(vec2 p){if(p.x< -1125.||p.x> -1008.||p.y<1100.||p.y>1189.)return 10000.;float r=10000.;");
rep("void main(){vec3 d=normalize(forward+right*uv.x*aspect*.65+up*uv.y*.65);","void main(){proceduralTier=qualityLevel;vec3 d=normalize(forward+right*uv.x*aspect*.65+up*uv.y*.65);");
new vm.Script(s);fs.writeFileSync(shader,s);
console.log('V182_STREAM_RESIDENCY_AND_SHADER_BUDGET_PASS');
};