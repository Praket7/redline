'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(out){
const read=n=>fs.readFileSync(path.join(out,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(out,n),s);
let html=read('game.html'),engine=html.match(/assets\/engine163\/[a-f0-9]{24}\.js/)[0],s=read(engine);
const rep=(a,b)=>{assert.equal(s.split(a).length-1,1,a.slice(0,100));s=s.replace(a,()=>b);};
rep("const boundedR=screen==='solo'&&stage172?fit172:r;","const boundedR=screen==='solo'&&stage172?46:r;");
rep("if(screen==='solo'&&center172){camera.far=Math.max(250,boundedR+150);camera.position.copy(center172).addScaledVector(new THREE.Vector3(Math.cos(fixedAngle),.32,Math.sin(fixedAngle)).normalize(),boundedR);}else camera.position.set(5+Math.cos(fixedAngle)*boundedR,11.9,4+Math.sin(fixedAngle)*boundedR);",[
"if(screen==='solo'&&center172&&solid194){",
" camera.far=250;camera.position.copy(center172).addScaledVector(new THREE.Vector3(Math.cos(fixedAngle),.26,Math.sin(fixedAngle)).normalize(),boundedR);",
" camera.lookAt(center172);camera.updateMatrixWorld(true);",
" const v=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0),base=new THREE.Vector3(5,showroomHomeY(model),4);let tanFit=.20;",
" // Fit the entire solid body at all orbit angles while keeping the camera inside the arched hangar.",
" for(let j=0;j<24;j++)for(const x of [solid194.min.x,solid194.max.x])for(const y of [solid194.min.y,solid194.max.y])for(const z of [solid194.min.z,solid194.max.z]){",
"  v.set(x,y,z).multiplyScalar(model.scale.x).applyAxisAngle(axis,j*Math.PI/12).add(base).applyMatrix4(camera.matrixWorldInverse);",
"  const d=Math.max(1,-v.z);tanFit=Math.max(tanFit,Math.abs(v.x)*h/(d*Math.max(50,available*.85)),(Math.abs(v.y)+.30)*h/(d*Math.max(50,stage172.height*.78)));",
" }",
" camera.fov=Math.max(38,Math.min(110,2*Math.atan(tanFit*1.045)*180/Math.PI));",
"}else camera.position.set(5+Math.cos(fixedAngle)*boundedR,11.9,4+Math.sin(fixedAngle)*boundedR);"
].join('\n'));
rep("source:'v194 rotation-safe solid bounds camera'","source:'v195 fixed interior viewpoint, full-orbit projection fit'");
s=s.replaceAll("window.REDLINE_RELEASE='v194-fleet-release'","window.REDLINE_RELEASE='v195-fleet-release'");new vm.Script(s);const next='assets/engine163/'+crypto.createHash('sha256').update(s).digest('hex').slice(0,24)+'.js';write(next,s);fs.unlinkSync(path.join(out,engine));write('game.html',html.replace(engine,next));console.log('V195_INTERIOR_CAMERA_PASS');
};