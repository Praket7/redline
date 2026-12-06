'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
const edit=(s,a,b)=>{assert.equal(s.split(a).length-1,1,'v249 anchor '+a.slice(0,90));return s.replace(a,()=>b)};
let h=read('game.html'),old=h.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(old);
// Art-directed, fixed course palettes. No change to simulation, collider or gate geometry.
s=edit(s,"TOD[1]=['NOON',46,138,0xffe5c6,3.0,'#c7d4df','#386fb8',0xb5bdc8,'#ffffff'];hemi.intensity=.69;fill.intensity=.25;amb.intensity=.082;","TOD[1]=['NOON',46,138,0xffe9cf,2.82,'#bdcbd6','#4676aa',0xbdcbd6,'#f7f5ef'];hemi.intensity=.75;hemi.groundColor.setHex(0x927967);fill.intensity=.27;amb.intensity=.082;S.fog.near=340;S.fog.far=2700;");
s=edit(s,"TOD[1]=['STORMLINE',48,151,0xe3eaf6,2.45,'#a5b4c1','#537391',0x778e9d,'#e6eef4'];\n hemi.intensity=.87;fill.intensity=.37;amb.intensity=.10;","TOD[1]=['STORMLINE',48,151,0xeaf1fc,2.56,'#aabfca','#587f9e',0xaabfca,'#e8edf2'];\n hemi.intensity=.88;hemi.groundColor.setHex(0x737f75);fill.intensity=.34;amb.intensity=.10;S.fog.near=300;S.fog.far=2400;");
s=edit(s,"vec3 c=mix(hz,zn,pow(y,.47));c=mix(c,hz*1.045,.14*exp(-y*12.));float s=max(dot(d,sd),0.);c+=vec3(1.,.55,.25)*pow(s,6.)*.5*(1.-y);","vec3 c=mix(hz,zn,pow(y,.60));c=mix(c,hz*1.025,.20*exp(-y*10.));float s=max(dot(d,sd),0.);c+=mix(vec3(.64,.75,.88),cc,.56)*pow(s,8.)*.23*(1.-y);");
s=edit(s,"vec3 c2=mix(cc*.35,cc*1.5+vec3(.5,.2,.05)*pow(s,2.),lit);c=mix(c,c2,k*.92);c+=vec3(1.,.8,.55)*(pow(s,900.)*14.+pow(s,60.)*1.2+pow(s,12.)*.35);","vec3 c2=mix(cc*.53,cc*1.20+vec3(.20,.13,.075)*pow(s,2.),lit);c=mix(c,c2,k*.82);c+=mix(vec3(1.,.83,.66),cc,.35)*(pow(s,1300.)*9.+pow(s,85.)*.70+pow(s,14.)*.15);");
// Preserve the original low-cost fog architecture and reflection pass budgets.
s=edit(s,"hemi.color.set(zn);SU.cc.value.set(cc);","hemi.color.set(zn).lerp(new THREE.Color(hz),.38);SU.cc.value.set(cc);");
s=edit(s,"window.REDLINE_PERF248=()=>","window.REDLINE_LIGHTING249=()=>({course:REDLINE_WORLD,pipeline:FROST?'frost-scattering':IRON?'marine-height-fog':'canyon-daylight',fog:{color:S.fog?.color?.getHexString(),near:S.fog?.near,far:S.fog?.far,density:S.fog?.density},sun:{color:sun.color.getHexString(),intensity:sun.intensity},sky:SU.hz.value.getHexString(),exposure:Rn.toneMappingExposure,renderPassesAdded:0});window.REDLINE_PERF248=()=>");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,old));write('game.html',h.replace(old,next));
// Iron's existing world-space aerosol integral: gentler, less orange key light;
// marine haze remains thin at racing height and distant silhouettes fade naturally.
const pack=path.join(out,'iron-tide.pack');let iron=zlib.gunzipSync(fs.readFileSync(pack)).toString('utf8');
iron=edit(iron,'scene.background=new T.Color(0xb1a9a2);scene.fog=new T.FogExp2(0x777f8c,.00012);','scene.background=new T.Color(0xa6b4c0);scene.fog=new T.FogExp2(0x9caab7,.000135);');
iron=edit(iron,'const sun=new T.DirectionalLight(0xffa65c,2.45);','const sun=new T.DirectionalLight(0xffc38d,2.38);');
iron=edit(iron,'new T.HemisphereLight(0xb5c7de,0x77695b,1.22)','new T.HemisphereLight(0xc0d1e5,0x77766e,1.26)');
iron=edit(iron,'(0.62+3.85*hfIntegral)','(0.70+2.95*hfIntegral)');
new vm.Script(iron);fs.writeFileSync(pack,zlib.gzipSync(iron,{level:6}));
// Frost's shader already integrates height-dependent scattering. Keep its cave protection.
let frost=read('assets/frost/shaders.js');
frost=edit(frost,'float fog=1.-exp(-d*(.000065+.00047*avg));','float fog=1.-exp(-d*(.000080+.00040*avg));');
frost=edit(frost,'vec3 haze=mix(vec3(.24,.34,.47),vec3(.40,.46,.55),.29)+vec3(.38,.17,.058)*forwardScatter;','vec3 haze=mix(vec3(.30,.40,.52),vec3(.44,.53,.63),.38)+vec3(.21,.13,.075)*forwardScatter;');
new vm.Script(frost);write('assets/frost/shaders.js',frost);
console.log('V249_COURSE_LIGHTING_BUILD_PASS');
};
