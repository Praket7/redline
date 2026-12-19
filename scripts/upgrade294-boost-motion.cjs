'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');

// A single preallocated additive mesh for both exhaust ribbons and ignition.
const effect=String.raw`const r294BoostGeometry=new THREE.BufferGeometry();
const r294BoostPositions=[],r294BoostUV=[],r294BoostData=[];
function r294Vertex(x,y,z,u,v,kind,id){
 r294BoostPositions.push(x,y,z);r294BoostUV.push(u,v);r294BoostData.push(kind,id);
}
for(let j=0;j<8;j++){
 const a=j*Math.PI*.25+.17,r=5.3+(j%3)*.62,x=Math.cos(a)*r,y=Math.sin(a)*r*.59;
 const z=10+(j%3)*1.55,length=15+(j%4)*4,width=.23+(j%3)*.05;
 // Crossed ribbons stay readable from a chase camera in a bank or orbit.
 for(let side=0;side<2;side++){
  const c=Math.cos(a+side*Math.PI*.5)*width,s=Math.sin(a+side*Math.PI*.5)*width;
  const vertex=(along,w)=>r294Vertex(x+c*w,y+s*w,z+length*along,along,w,0,j);
  // Extra samples let the tail fan out and curve as thrust builds.
  for(let k=0;k<4;k++){
   const l=k/4,h=(k+1)/4;
   vertex(l,-1);vertex(l,1);vertex(h,1);vertex(l,-1);vertex(h,1);vertex(h,-1);
  }
 }
}
for(let j=0;j<40;j++){
 const vertex=(i,w)=>{const a=i*Math.PI/20;return r294Vertex(Math.cos(a)*(6+w*.55),Math.sin(a)*(3.7+w*.34),10,i/40,w,1,0)};
 vertex(j,-1);vertex(j,1);vertex(j+1,1);vertex(j,-1);vertex(j+1,1);vertex(j+1,-1);
}
r294BoostGeometry.setAttribute('position',new THREE.Float32BufferAttribute(r294BoostPositions,3));
r294BoostGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(r294BoostUV,2));
r294BoostGeometry.setAttribute('r294Info',new THREE.Float32BufferAttribute(r294BoostData,2));
// Animate into an authored bound, so a lost trail cannot disable culling.
r294BoostGeometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,0,22),34);
const r294BoostUniforms={amount:{value:0},spark:{value:0},age:{value:1},clock:{value:0},reduced:{value:0},tint:{value:new THREE.Color(0x93eaff)}};
const r294BoostMaterial=new THREE.ShaderMaterial({
 uniforms:r294BoostUniforms,transparent:true,toneMapped:false,depthTest:true,depthWrite:false,
 side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
 vertexShader:[
  'attribute vec2 r294Info;',
  'uniform float amount,age,clock,reduced;',
  'varying vec2 vTrail;',
  'varying vec2 vInfo;',
  'void main(){',
  '  vTrail=uv;vInfo=r294Info;vec3 p=position;',
  '  if(r294Info.x>.5){p.xy*=.78+.84*age;p.z+=13.*age;}',
  '  else {',
  '   float tail=uv.x*uv.x;',
  '   p.xy*=1.+tail*.32*amount;',
  '   p.x+=tail*sin(clock*13.+r294Info.y*2.4)*.36*(1.-reduced);',
  '   p.z=10.+(p.z-10.)*(.55+.45*amount);',
  '  }',
  '  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);',
  '}'
 ].join('\n'),
 fragmentShader:[
  'uniform float amount,spark,clock,reduced;',
  'uniform vec3 tint;',
  'varying vec2 vTrail;',
  'varying vec2 vInfo;',
  'void main(){',
  ' float core=1.-smoothstep(0.,1.,abs(vTrail.y));',
  ' float a;',
  ' if(vInfo.x>.5){a=core*spark*(.67+.33*pow(abs(sin(vTrail.x*6.283)),4.));}',
  ' else {',
  '  float u=vTrail.x;',
  '  float shoulder=smoothstep(0.,.18,u)*(1.-smoothstep(.30,1.,u));',
  '  float energy=.74+.26*cos(clock*16.-u*10.+vInfo.y*1.8)*(1.-reduced);',
  '  a=shoulder*pow(core,1.4)*energy*amount*(.27+.09*mod(vInfo.y,3.));',
  ' }',
  ' gl_FragColor=vec4(mix(sqrt(max(tint,vec3(0.))),vec3(.92,.98,1.),core*.36),a);',
  '}'
 ].join('\n')
});
// Newer Three otherwise draws transparent DoubleSide twice. r128 already draws once.
if('forceSinglePass' in r294BoostMaterial)r294BoostMaterial.forceSinglePass=true;
r294BoostMaterial.color=r294BoostUniforms.tint.value;
const r294BoostMesh=new THREE.Mesh(r294BoostGeometry,r294BoostMaterial);
r294BoostMesh.name='Redline afterburner';r294BoostMesh.visible=false;S.add(r294BoostMesh);
const r294MotionPref=matchMedia('(prefers-reduced-motion: reduce)');
let r294BoostClock=0,r294BoostAge=1,r294BoostStrength=0,r294BoostLit=false;
function r294BoostDraw(dt){
 const cfg=redlineUI.config,reduce=!!cfg.reducedMotion||r294MotionPref.matches;
 const active=redlineUI.current==='race'&&mode==='run'&&cfg.view!==1&&redlineActiveAirframe()!=='spirit';
 const gain=cl((cfg.effectIntensity??70)/100,0,1),on=active&&gain>0&&(REDLINE_SHARED_WORLD.racing?!!FL.boosting:boostPreviously);
 if(!active||gain<=0){r294BoostMesh.visible=false;r294BoostLit=false;r294BoostAge=1;r294BoostStrength=0;return;}
 if(!on&&!r294BoostMesh.visible)return;
 if(on&&!r294BoostLit)r294BoostAge=0;
 r294BoostLit=on;r294BoostClock+=dt;
 r294BoostAge=Math.min(1,r294BoostAge+dt/.30);
 r294BoostStrength+=(Number(on)-r294BoostStrength)*(-Math.expm1(-dt*(on?24:12)));
 const spark=(1-r294BoostAge)*(1-r294BoostAge)*(reduce?0:.36)*gain;
 const amount=r294BoostStrength*gain*(reduce?.48:1);
 r294BoostMesh.visible=amount>.014||spark>.012;
 if(!r294BoostMesh.visible){r294BoostStrength=0;return;}
 r294BoostUniforms.amount.value=amount;r294BoostUniforms.spark.value=spark;
 r294BoostUniforms.age.value=r294BoostAge;r294BoostUniforms.clock.value=r294BoostClock;r294BoostUniforms.reduced.value=+reduce;
 r294BoostMesh.position.copy(dr.position);r294BoostMesh.quaternion.copy(dr.quaternion);r294BoostMesh.scale.copy(dr.scale);
}
window.REDLINE_BOOST_MOTION294=()=>({visible:r294BoostMesh.visible,amount:r294BoostMesh.visible?r294BoostUniforms.amount.value:0,ignition:r294BoostMesh.visible?r294BoostUniforms.spark.value:0,lit:r294BoostLit,position:r294BoostMesh.position.toArray()});
let boostPreviously=false,engineAudio=null,soundMuted=false;`;

module.exports=out=>{
 const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
 const html=read('game.html'),old=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)?.[0];
 assert(old,'V294 boost: generated engine missing');
 let e=read(old);
 const edit=(a,b)=>{assert.equal(e.split(a).length,2,'V294 boost anchor: '+a.slice(0,100));e=e.replace(a,()=>b);};
 const section=(a,b,replacement)=>{const start=e.indexOf(a),end=e.indexOf(b,start);assert(start>=0&&end>start,a);edit(e.slice(start,end),replacement);};
 section('const BOOSTFX=new THREE.Group();','\nconst REDLINE_AUDIO_ENGINE=',effect);
 section('function boostFrame(bo,dt,p){','\n\n// REDLINE PHOTONIC LANCES',`function boostFrame(bo){
 if(bo&&!boostPreviously)REDLINE_AUDIO_ENGINE.play('boost');
 boostPreviously=bo;
}`);
 // Use the interpolated render pose, not the pose from the most recent tick.
 edit('    drawRedlineScene(dt); return;', '    r294BoostDraw(dt);drawRedlineScene(dt); return;');
 edit('  try { drawRedlineScene(dt); }', '  try { r294BoostDraw(dt);drawRedlineScene(dt); }');
 edit('for(const mesh of BOOST_TRAILS){mesh.material.color.setHex(trail);}BOOST_PULSE.material.color.setHex(trail);', 'r294BoostMaterial.color.setHex(trail);');
 new vm.Script(e);
 const file='assets/engine163/'+crypto.createHash('sha256').update(e).digest('hex').slice(0,24)+'.js';
 write(file,e);write('game.html',html.replace(old,file));fs.unlinkSync(path.join(out,old));
};
