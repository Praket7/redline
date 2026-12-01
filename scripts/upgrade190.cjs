'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,'v190 '+a.slice(0,100));s=s.replace(a,()=>b);};
// Break repetitive grid pattern into continuous, staggered geological strata.
rep("vec2 face=unit*vec2(.027,.044);","vec2 face=vec2(unit.x*.022+1.7*landNoise(P.xz*.003+P.y*.001),P.y*.039+.9*landNoise(P.xz*.011));");
rep("float verticalJoint=pow(1.-abs(2.*fract(face.x+.17*landNoise(face*.7))-1.),24.);","float verticalJoint=pow(1.-abs(2.*fract(face.x+.65*landHash(vec2(floor(face.y),4.))+.22*landNoise(face*.7))-1.),24.)*smoothstep(.29,.73,landNoise(face*.45));");
rep("albedo*=mix(.79,1.17,blockTone)*(1.-.16*max(verticalJoint,horizontalJoint));","albedo*=mix(.91,1.09,blockTone)*(1.-.09*max(verticalJoint,horizontalJoint));");
rep("vec2 jointP=unit*vec2(.094,.071);","vec2 jointP=vec2(unit.x*.081+.65*landNoise(P.xz*.016+P.y*.003),P.y*.073+.26*landNoise(P.xz*.023));");
rep("float crack=1.-smoothstep(.013,.065,min(jx,jy));","float crack=max((1.-smoothstep(.013,.055,jx))*smoothstep(.42,.78,landNoise(jointP*.21)),(1.-smoothstep(.009,.045,jy))*.46);");
rep("float rockRelief=(micro-.5)*.19+(chip-.5)*.62-crack*.46;","float rockRelief=(micro-.5)*.19+(chip-.5)*.48-crack*.20;");
rep("float faceLight=mix(.90,1.18,landHash(vec2(floor(jointX),jointRow)));","float faceLight=mix(.96,1.06,landHash(vec2(floor(jointX),jointRow)));");
rep("albedo*=faceLight*(1.-.24*crack)*(.90+.22*micro);","albedo*=faceLight*(1.-.13*crack)*(.90+.22*micro);");
// Increase readable ripples at close range with no extra samplers or render passes.
rep("float height=(f.x-.5)*.23+(f.y-.5)*.10;","float height=(f.x-.5)*.31+(f.y-.5)*.14;");
rep("color+=sunTint*(pow(spec,60.)*.40+pow(spec,210.)*.65)*(.35+.65*f.y);","color+=sunTint*(pow(spec,42.)*.48+pow(spec,170.)*.73)*(.35+.65*f.y);");
// Keep settled locked targets valid only if they still exist; prevent phantom hits after elimination.
rep("if(!b.lockCommitted&&!r188Eligible(b,target)){r188Cancel(b);}","if((target!==st&&(!target.mesh.visible||target.respawnT>0||target.s4Eliminated||Number.isFinite(target.finishSec)))||(target===st&&REDLINE_PLAYER_CRASH.active)){r188Cancel(b,'invalid');}else if(!b.lockCommitted&&!r188Eligible(b,target)){r188Cancel(b);}");
s=s.replaceAll("window.REDLINE_RELEASE='v189-stage2-candidate'","window.REDLINE_RELEASE='v190-stage2-candidate'");
new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));write('game.html',html.replace(engine,next));
// Preserve marine sunset while raising indirect light to make the industrial geometry readable.
const pack=path.join(out,'iron-tide.pack');s=zlib.gunzipSync(fs.readFileSync(pack)).toString('utf8');
rep("renderer.toneMappingExposure=.87;","renderer.toneMappingExposure=1.02;");
rep("new T.HemisphereLight(0x9cb4d4,0x665345,.78)","new T.HemisphereLight(0xb5c7de,0x77695b,1.08)");
rep("uniforms:{uSteamHeight:{value:720}}","uniforms:{uSteamHeight:{value:720},uSteamTime:{value:0}}");
rep("attribute vec3 aSteam;uniform float uSteamHeight;varying vec2 vSteam;","attribute vec3 aSteam;uniform float uSteamHeight,uSteamTime;varying vec2 vSteam;");
rep("void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;\n gl_PointSize=clamp(aSteam.x*uSteamHeight","void main(){vec3 adv=position+vec3(sin(uSteamTime*.7+aSteam.z)*aSteam.x*.35,sin(uSteamTime*.53+aSteam.z)*aSteam.x*.15,cos(uSteamTime*.6+aSteam.z)*aSteam.x*.28);vec4 p=modelViewMatrix*vec4(adv,1.);gl_Position=projectionMatrix*p;\n gl_PointSize=clamp(aSteam.x*uSteamHeight");
rep("fixtureHalos.visible=camera.position.y<260;steamPlumes.visible=camera.position.y<310;","fixtureHalos.visible=camera.position.y<260;steamPlumes.visible=camera.position.y<310;");
rep("updatePortReflection(camera);previousCamera.copy(camera.position);","steamMat.uniforms.uSteamTime.value=now/1000;updatePortReflection(camera);previousCamera.copy(camera.position);");
new vm.Script(s);fs.writeFileSync(pack,zlib.gzipSync(s,{level:6}));console.log('V190_GEOLOGY_PORT_LIGHTING_AND_COMBAT_PASS');
};