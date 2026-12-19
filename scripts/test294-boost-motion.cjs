'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const file=path.join(__dirname,'upgrade294-boost-motion.cjs');
const program=fs.readFileSync(file,'utf8');
const fx=program.split('const effect=String.raw`')[1].split('`;\n')[0];
class Point {
 constructor(...a){this.a=a;}
 copy(p){this.a=p.a.slice();return this;}
 toArray(){return this.a.slice();}
}
class Geometry {
 constructor(){this.attributes={};}
 setAttribute(k,v){this.attributes[k]=v;}
}
class Shader {
 constructor(p){Object.assign(this,p);}
}
class ModernShader extends Shader {
 constructor(p){super(p);this.forceSinglePass=false;}
}
for(const ShaderMaterial of [Shader,ModernShader]){
 const pose=()=>({position:new Point(11,12,13),quaternion:new Point(0,0,0,1),scale:new Point(1,1,1)});
 const config={reducedMotion:false,effectIntensity:70,view:0};
 const pref={matches:false},scene=[];
 const sandbox={THREE:{BufferGeometry:Geometry,Float32BufferAttribute:class{constructor(array,count){this.array=array;this.count=array.length/count;}},
  Sphere:class{},Vector3:Point,Color:class{},ShaderMaterial,Mesh:class{constructor(g,m){Object.assign(this,pose(),{geometry:g,material:m});}}},
  S:{add(m){scene.push(m);}},window:{},redlineUI:{config,current:'race'},mode:'run',airframe:'kestrel',
  matchMedia:()=>pref,REDLINE_SHARED_WORLD:{racing:false},cl:(x,a,b)=>Math.max(a,Math.min(x,b)),dr:pose(),FL:{}};
 sandbox.redlineActiveAirframe=()=>sandbox.airframe;
 vm.createContext(sandbox);
 vm.runInContext(fx+';this.step=(dt,boost)=>{boostPreviously=boost;r294BoostDraw(dt);return window.REDLINE_BOOST_MOTION294()};',sandbox);
 assert.equal(scene.length,1);
 const [mesh]=scene;
 assert.equal(mesh.geometry.attributes.position.count,624);
 assert.equal(mesh.geometry.attributes.position.count,mesh.geometry.attributes.uv.count);
 assert.equal(mesh.geometry.attributes.position.count,mesh.geometry.attributes.r294Info.count);
 assert.equal(mesh.material.forceSinglePass,ShaderMaterial===ModernShader?true:undefined);
 assert.equal(sandbox.step(1/60,false).visible,false);
 let s=sandbox.step(1/60,true);
 assert(s.visible&&s.amount>.05&&s.ignition>0&&s.lit);
 assert.equal(Array.from(s.position).join(),'11,12,13');
 for(let i=0;i<60;i++)s=sandbox.step(1/60,true);
 assert(s.visible&&s.amount>.69&&s.ignition===0);
 s=sandbox.step(1/60,false);
 assert(s.visible&&s.amount>.5&&!s.lit);
 for(let i=0;i<60;i++)s=sandbox.step(1/60,false);
 assert(!s.visible&&s.amount===0);
 pref.matches=true;
 s=sandbox.step(1/60,true);
 assert(s.visible&&s.ignition===0&&s.amount<.2);
 pref.matches=false;config.reducedMotion=true;
 s=sandbox.step(1/60,true);
 assert(s.visible&&s.ignition===0);
 config.view=1;
 assert.equal(sandbox.step(1/60,true).visible,false);
 config.view=0;sandbox.airframe='spirit';
 assert.equal(sandbox.step(1/60,true).visible,false);
 sandbox.airframe='kestrel';config.effectIntensity=0;
 assert.equal(sandbox.step(1/60,true).visible,false);
 config.effectIntensity=70;sandbox.mode='count';
 assert.equal(sandbox.step(1/60,true).visible,false);
}
if(process.argv[2]){
 const source=process.argv[2],temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'redline-boost-test-'));
 try{
  const html=fs.readFileSync(path.join(source,'game.html'),'utf8'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0];
  fs.writeFileSync(path.join(temp,'game.html'),html);
  fs.mkdirSync(path.join(temp,path.dirname(engine)),{recursive:true});
  fs.copyFileSync(path.join(source,engine),path.join(temp,engine));
  require(file)(temp);
  const next=fs.readFileSync(path.join(temp,'game.html'),'utf8').match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0];
  assert.notEqual(next,engine);
  const js=fs.readFileSync(path.join(temp,next),'utf8');
  assert(js.includes('r294BoostDraw(dt);drawRedlineScene(dt)'));
  assert(js.includes("if(bo&&!boostPreviously)REDLINE_AUDIO_ENGINE.play('boost');"));
  assert(!js.includes('const BOOST_TRAILS'));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
console.log('V294_BOOST_MOTION_PASS');
