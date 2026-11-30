'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),zlib=require('node:zlib');
module.exports=function upgrade176(out){
 const read=p=>fs.readFileSync(path.join(out,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(out,p),s);
 const rep=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v176 anchor '+a.slice(0,90));return s.replace(a,()=>b);};
 // A bounded-cost, texture-preserving material for all non-ultra presets.
 const fast=String.raw`
precision highp float;precision highp int;
in vec3 P;in vec3 N;in vec3 C;flat in int M;
uniform vec3 eye;uniform sampler2D photoDiff;uniform sampler2D foliageTex;
out vec4 outColor;
vec3 tile(vec2 uv,int id){vec2 off=vec2(float(id%4),float(id/4));vec2 dx=dFdx(uv)*.2421875,dy=dFdy(uv)*.2421875;float lod=clamp(log2(max(1.,max(length(dx),length(dy))*float(textureSize(photoDiff,0).x))),0.,5.);return pow(max(textureLod(photoDiff,(off+fract(uv)*.96875+.015625)*.25,lod).rgb,vec3(.001)),vec3(2.2));}
vec3 tri(vec3 p,vec3 n,int id,float s){vec3 w=pow(abs(n),vec3(4.));w/=max(.0001,w.x+w.y+w.z);return tile(p.zy*s,id)*w.x+tile(p.xz*s,id)*w.y+tile(p.xy*s,id)*w.z;}
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float d=length(P-eye);vec3 base=max(C,vec3(.025));float slope=abs(n.y);float wave=.5+.5*sin(P.x*.035+P.z*.026+sin(P.y*.07)*2.);float scale=mix(.38,.06,smoothstep(80.,900.,d));float emissive=0.;
if(M==21){vec4 f=texture(foliageTex,C.xy);if(f.a<.38)discard;base=pow(max(f.rgb,vec3(.001)),vec3(2.2))*C.z;}
else if(M==0){float rock=smoothstep(.32,.78,1.-slope+(wave-.5)*.35);vec3 snow=tri(P,n,8,scale);vec3 stone=tri(P,n,11,scale*.8);snow=mix(vec3(.58,.67,.75),snow,.80);stone=mix(vec3(.065,.075,.09),stone,.75);base=mix(snow,stone,rock)*(.86+.24*wave);}
else if(M==1||M==2||M==22||M==24||M==25){float band=.5+.5*sin(P.y*.73+P.x*.13-P.z*.085+sin(P.x*.087+P.z*.04)*3.);vec3 scan=tri(P,n,8,scale*1.5);base=mix(vec3(.025,.095,.15),vec3(.19,.38,.46),band)*(.72+.45*wave);base=mix(base,scan*.58,smoothstep(.35,.85,n.y)*.45);if(M==22)base*=.72;}
else if(M==19){base=tile(C.xy,12);base=mix(base,vec3(.65,.73,.81),smoothstep(.62,.95,n.y)*.55);}
else if(M==10){base=mix(vec3(.65,.73,.8),tri(P,n,8,scale),.75);}
else if(M==3||M==11||M==13||M==16||M==17){int id=M==3?13:M==11?0:M==13||M==16?1:10;base=mix(base,tri(P,n,id,.32),.50);}
else if(M==14){base=max(base,vec3(.45,.19,.045));emissive=.5;}
else if(M==20){base=mix(vec3(.045,.026,.013),vec3(.17,.12,.08),wave);}
vec3 sun=normalize(vec3(.82,.23,-.53));float nd=M==21?abs(dot(n,sun))*.65:max(0.,dot(n,sun));vec3 lit=base*(vec3(.38,.47,.58)+vec3(.85,.74,.60)*nd+emissive);float fog=1.-exp(-d*.00027);vec3 color=mix(lit,vec3(.38,.48,.60),fog);color=max(color,vec3(0.));color=(color*(2.51*color+.03))/(color*(2.43*color+.59)+.14);outColor=vec4(pow(clamp(color,0.,1.),vec3(.4545)),M==34?.28:M==23?.48:1.);}
`;
 let f=read('assets/frost/runtime.js');
 const field=fs.readFileSync(path.join(out,'assets/frost/glacier14-field.i8'));fs.writeFileSync(path.join(out,'assets/frost/glacier14-field.i8.gz'),zlib.gzipSync(field,{level:6}));
 f=rep(f,"binary('glacier14-field.i8')","binary('glacier14-field.i8.gz').then(inflate)");
 f=rep(f,"let tx=await Promise.all(names.map(n=>loader.loadAsync(BASE+n)));","const fast176=window.REDLINE_SOFTWARE161||localStorage.getItem('redline_graphics_preset')!=='ultra';const actual176=fast176?[0,3,4,5]:[0,1,2,3,4,5,6];let tx=await Promise.all(names.map((n,i)=>actual176.includes(i)?loader.loadAsync(BASE+n):Promise.resolve(null)));const fallback176=tx[0];tx=tx.map(t=>t||fallback176);");
 f=rep(f,'const source=window.FROST_SHADER_SOURCE;','const source=window.FROST_SHADER_SOURCE;const fastShader176='+JSON.stringify(fast)+';stats.materialMode=fast176?"textured-performance":"full";stats.texturesLoaded=actual176.length;stats.textureDimensions=actual176.map(i=>[tx[i].image.width,tx[i].image.height]);');
 f=rep(f,'tx.forEach((t,i)=>{t.flipY=false;','tx.forEach((t,i)=>{if(!actual176.includes(i))return;t.flipY=false;');
 const a=f.indexOf('fragmentShader:window.REDLINE_SOFTWARE161?'),b=f.indexOf(':strip(source.fs)',a);assert(a>=0&&b>a);
 f=f.slice(0,a)+'fragmentShader:fast176?fastShader176'+f.slice(b);
 f=rep(f,'if(window.REDLINE_SOFTWARE161&&performance.now()-lastCull>180)','if(fast176&&performance.now()-lastCull>150)');
 f=rep(f,"mesh.visible=eye.distanceTo(c.clone().add(mesh.position))<Math.max(380,r+480)||mesh.name==='horizon';","const dist=Math.max(0,eye.distanceTo(c.clone().add(mesh.position))-r);const detail=mesh.name.startsWith('spruce-detail:'),mid=mesh.name.startsWith('spruce-mid:');mesh.visible=mesh.name==='horizon'||(!detail&&!mid)||dist<(detail?370:950);");
 f=rep(f,'if(uniforms.qualityLevel.value<2&&(lastShadowTime','if(!fast176&&uniforms.qualityLevel.value<2&&(lastShadowTime');
 f=rep(f,'if(!window.REDLINE_SOFTWARE161&&(pad||lake)','if(!fast176&&!window.REDLINE_SOFTWARE161&&(pad||lake)');
 f=rep(f,"if(!isGlass&&item.name!=='horizon'&&item.name!=='frozen-tarn')","if(!fast176&&!isGlass&&item.name!=='horizon'&&item.name!=='frozen-tarn')");
 f=rep(f,"if(!isGlass&&!['frozen-tarn','helipad-surface','helipad-markings'].includes(item.name))","if(!fast176&&!isGlass&&!['frozen-tarn','helipad-surface','helipad-markings'].includes(item.name))");
 new vm.Script(f);write('assets/frost/runtime.js',f);
 let shaders=read('assets/frost/shaders.js');const entry=shaders.indexOf('void main(){if(mirrorMode==1&&P.y<mirrorY+.025)discard;'),end=shaders.indexOf('worldDX=dFdx(P);',entry);assert(entry>=0&&end>entry);const body=fast.slice(fast.indexOf('vec3 tile(')).replace('void main()','void fast176Shade()');shaders=shaders.slice(0,entry)+body+'\nvoid main(){if(mirrorMode==1&&P.y<mirrorY+.025)discard;if(qualityLevel>=1){fast176Shade();return;}'+shaders.slice(end);new vm.Script(shaders);write('assets/frost/shaders.js',shaders);
 let perf=read('performance.js');perf=rep(perf,'good>=240&&now-lastChange>=5000','good>=100&&now-lastChange>=2300');perf=rep(perf,'ratio+.06','ratio+.08');write('performance.js',perf);
 // Keep the existing instrumentation DOM and update logic; use a glanceable digital speed readout.
 const css=String.raw`
html body.rl-play:not(.rl-cockpit) #rlSpeedBox#rlSpeedBox#rlSpeedBox{width:clamp(140px,16vw,216px)!important;left:clamp(16px,2vw,32px)!important;bottom:clamp(18px,3vh,30px)!important;gap:7px!important}
html body.rl-play:not(.rl-cockpit) #rlGaugeFrame#rlGaugeFrame{aspect-ratio:auto!important;height:auto!important;min-height:0!important}
html body.rl-play:not(.rl-cockpit) #rlSpeedDial{display:none!important}
html body.rl-play:not(.rl-cockpit) #rlGaugeFrame .rl-gauge-center{position:relative!important;inset:auto!important;display:flex!important;flex-direction:row!important;align-items:baseline!important;justify-content:flex-start!important;gap:8px!important}
html body.rl-play:not(.rl-cockpit) #rlSpeedValue{font-size:clamp(38px,5vw,62px)!important;font-weight:750!important;font-variant-numeric:tabular-nums;line-height:1!important;letter-spacing:-.055em!important;text-shadow:0 2px 4px #000,0 0 10px #0009}
html body.rl-play:not(.rl-cockpit) .rl-gauge-caption,html body.rl-play:not(.rl-cockpit) .rl-gauge-mode{display:none!important}
html body.rl-play:not(.rl-cockpit) #r157SpeedTrack#r157SpeedTrack{display:block!important;height:5px!important;width:100%!important;background:#ffffff55!important;border-radius:1px!important;overflow:hidden!important;box-shadow:0 1px 3px #0009}
html body.rl-play:not(.rl-cockpit) #r157SpeedTrack i{display:block!important;height:100%!important;width:calc(var(--speed157,0)*100%)!important;background:linear-gradient(90deg,#fff 0%,#ff344f 100%)!important;transform:none!important}
html body.rl-play:not(.rl-cockpit) #rlSpeedFooter#rlSpeedFooter{display:flex!important;justify-content:space-between!important;gap:8px!important;padding:0!important;font-size:11px!important;font-variant-numeric:tabular-nums}
html body.rl-play:not(.rl-cockpit) #rlBoostLinear .rl-linear-label{font-size:10px!important;letter-spacing:.11em!important}
html body.rl-play #s4LiveObjective#s4LiveObjective{top:clamp(52px,8vh,80px)!important;max-width:min(58vw,520px)!important;font-size:13px!important}
html body.rl-play #s4LiveObjective small{font-size:10px!important;letter-spacing:.12em!important;color:#ff6374!important}
html body.rl-play #s4LiveObjective b{font-size:clamp(12px,1.25vw,17px)!important;font-weight:600!important}
html body.rl-play #maphud#maphud#maphud{max-width:clamp(104px,13vw,190px)!important}
@media(max-height:550px){html body.rl-play:not(.rl-cockpit) #rlSpeedBox#rlSpeedBox#rlSpeedBox{width:126px!important;bottom:10px!important;gap:4px!important}html body.rl-play:not(.rl-cockpit) #rlSpeedValue{font-size:34px!important}}
`;
 write('flight158.css',read('flight158.css')+'\n'+css);
 console.log('V176_TEXTURED_FROST_HUD_BUILD_PASS');
};