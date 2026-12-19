'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const botFx=`
const r290Ribbon={axis:new THREE.Vector3(),side:new THREE.Vector3(),normal:new THREE.Vector3(),center:new THREE.Vector3(),basis:new THREE.Matrix4(),muzzle:new THREE.Vector3(),geometry:null,activeFor:.34};
let r290IncomingAt=-Infinity,r290IncomingEl=null;
function r290DrawIncoming(active){
 const el=r290IncomingEl||(r290IncomingEl=document.getElementById('r290-laser-warning'));
 const show=active&&raceT>=r290IncomingAt&&raceT-r290IncomingAt<.82;
 if(!active)r290IncomingAt=-Infinity;
 if(el.hidden===show)el.hidden=!show;
}
function r290MakeRibbon(){
 if(!r290Ribbon.geometry)r290Ribbon.geometry=new THREE.PlaneGeometry(1,1,1,1);
 const a=new THREE.Mesh(r290Ribbon.geometry,new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
  uniforms:{fade:{value:0}},
  vertexShader:"varying vec2 beamUV;void main(){beamUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:`+JSON.stringify(`
    varying vec2 beamUV;
    uniform float fade;
    void main(){
     float u=beamUV.y;
     float taper=mix(.32,1.,smoothstep(0.,.48,u)) * mix(1.,.74,smoothstep(.78,1.,u));
     float x=abs(2.*beamUV.x-1.)/taper;
     float halo=(1.-smoothstep(.04,1.,x));
     float sheath=(1.-smoothstep(.10,.49,x));
     float core=(1.-smoothstep(.045,.19,x));
     float envelope=smoothstep(0.,.19,u)*(1.-.86*smoothstep(.978,1.,u));
     vec3 hot=mix(vec3(.94,.075,.035),vec3(1.,.91,.73),core);
     float energy=(.18*halo+.30*sheath+.48*core)*envelope*fade;
     gl_FragColor=vec4(hot,energy);
    }
  `)+`
 }));
 const flare=color=>new THREE.Sprite(new THREE.SpriteMaterial({map:laserFlare,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
 const muzzle=flare(0xff7951),impact=flare(0xff523f);
 for(const o of [a,muzzle,impact]){o.visible=false;o.renderOrder=12;if(o.isMesh)o.frustumCulled=false;S.add(o);}
 return {r290:true,a,muzzle,impact,origin:new THREE.Vector3(),end:new THREE.Vector3(),age:1,duration:r290Ribbon.activeFor,hit:false};
}
function r290DrawRibbon(fx){
 if(fx.age>=fx.duration){if(fx.a.visible||fx.muzzle.visible||fx.impact.visible)fx.a.visible=fx.muzzle.visible=fx.impact.visible=false;return;}
 const r=r290Ribbon,d=r.axis.copy(fx.end).sub(fx.origin),distance=d.length();
 if(distance<.02){fx.a.visible=fx.muzzle.visible=fx.impact.visible=false;return;}
 d.multiplyScalar(1/distance);
 const age=fx.age,tail=Math.max(0,1-age/fx.duration);
 // Full initial trace, then an illuminated afterimage collapses toward the resolved endpoint.
 const length=age<=.048?distance:Math.min(distance,Math.max(2,distance*(1-Math.min(1,(age-.048)/.18))**2));
 r.center.copy(fx.end).addScaledVector(d,-length*.5);
 r.normal.copy(cam.position).sub(r.center);
 r.side.crossVectors(d,r.normal);
 if(r.side.lengthSq()<1e-8)r.side.set(Math.abs(d.x)>.8?0:1,Math.abs(d.x)>.8?1:0,0).cross(d);
 r.side.normalize();r.normal.crossVectors(r.side,d);
 r.basis.makeBasis(r.side,d,r.normal);fx.a.quaternion.setFromRotationMatrix(r.basis);
 fx.a.visible=age<.25;fx.a.position.copy(r.center);fx.a.scale.set(3.5*tail+.5,length,1);
 fx.a.material.uniforms.fade.value=Math.exp(-age*9.6);
 fx.muzzle.visible=age<.085;fx.muzzle.position.copy(fx.origin);fx.muzzle.scale.setScalar(4+4*tail);
 fx.muzzle.material.opacity=.85*Math.max(0,1-age/.085);
 fx.impact.visible=fx.hit&&age<.22;fx.impact.position.copy(fx.end);fx.impact.scale.setScalar(5+7*(1-tail));
 fx.impact.material.opacity=.65*Math.max(0,1-age/.22);
}
function r290EmitBotRibbons(b,end,impact){
 if(!b.redShots)b.redShots=[r290MakeRibbon(),r290MakeRibbon()];
 b.mesh.updateWorldMatrix(true,false);
 for(let i=0;i<2;i++){
  const fx=b.redShots[i];
  fx.origin.copy(b.mesh.localToWorld(r290Ribbon.muzzle.set((i?1:-1)*2,.25,-2.9)));
  fx.end.copy(end);fx.age=0;fx.hit=impact;r290DrawRibbon(fx);
 }
 b.raceShots=(b.raceShots||0)+1;
 const dx=b.mesh.position.x-st.p.x,dz=b.mesh.position.z-st.p.z;
 if(Math.hypot(dx,dz)<390)REDLINE_AUDIO_ENGINE.play('rival',cl((dx*Math.cos(st.yaw)-dz*Math.sin(st.yaw))/120,-1,1));
}
`;
module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 let html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];assert(old,'V290 missing engine');
 let js=read(old);
 const edit=(s,from,to)=>{assert.equal(s.split(from).length,2,'V290 laser anchor: '+from.slice(0,120));return s.replace(from,()=>to);};
 const fire='clashBotEmitRedLasers(b,effectEnd,intercepted||!!wall);';
 js=edit(js,fire,'r290EmitBotRibbons(b,effectEnd,intercepted||!!wall);if(intendedPlayer||(intercepted&&player))r290IncomingAt=raceT;');
 js=edit(js,'r229ThreatDraw(active);const v=PRESENT157','r229ThreatDraw(active);r290DrawIncoming(active);const v=PRESENT157');
 js=edit(js,'let r188BeamGeo=null;',botFx+'\nlet r188BeamGeo=null;');
 js=edit(js,'fx.age+=dt;if(fx.age>=fx.duration){for(const o of [fx.a,fx.b,fx.glow,fx.muzzle,fx.impact])',
            'fx.age+=dt;if(fx.r290){r290DrawRibbon(fx);continue;}if(fx.age>=fx.duration){for(const o of [fx.a,fx.b,fx.glow,fx.muzzle,fx.impact])');
 // Place the alert outside the persistent desktop-only HUD. CSS and live state
 // both gate it during countdown, navigation, pauses, and the loading curtain.
 html=edit(html,'<div id="rlShell">','<div id="r290-laser-warning" role="alert" hidden>LASER INCOMING!!!</div><div id="rlShell">');
 const css=fs.readFileSync(path.join(__dirname,'ui290-lasers.css'),'utf8');
 html=edit(html,'</head>','<link rel="stylesheet" href="./ui290-lasers.css?v='+hash(css).slice(0,12)+'"></head>');
 new vm.Script(js,{filename:'redline-lasers-290.js'});
 const next='assets/engine163/'+hash(js).slice(0,24)+'.js';
 write('ui290-lasers.css',css);write(next,js);write('game.html',edit(html,old,next));if(next!==old)fs.unlinkSync(path.join(out,old));
 console.log('V290_LASERS_BUILD_PASS');
};
